import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { updateStore } from "@/lib/db";
import { getOrCreateDeviceId, readReferralCode } from "@/lib/device";
import { attachReferral, ensureReferralFields, makeReferralCode } from "@/lib/referral";
import { sendWelcomePassword } from "@/lib/mail";
import { generatePassword } from "@/lib/password";
import { googleEnabled } from "@/lib/payments";
import { createSession } from "@/lib/session";

type GoogleToken = { access_token: string };
type GoogleProfile = {
  sub: string;
  email: string;
  name: string;
  picture?: string;
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (!googleEnabled() || !code) {
    return NextResponse.redirect(new URL("/login?google=error", request.url));
  }

  const origin = url.origin;
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.AUTH_GOOGLE_ID as string,
      client_secret: process.env.AUTH_GOOGLE_SECRET as string,
      redirect_uri: `${origin}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL("/login?google=error", request.url));
  }

  const token = (await tokenRes.json()) as GoogleToken;
  const profileRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if (!profileRes.ok) {
    return NextResponse.redirect(new URL("/login?google=error", request.url));
  }

  const profile = (await profileRes.json()) as GoogleProfile;
  const email = profile.email.toLowerCase();
  let userId = "";
  let role: "admin" | "customer" = "customer";
  let name = profile.name;
  let isAdmin = false;
  let issuedPassword: string | null = null;
  let createdAccount = false;
  const deviceId = await getOrCreateDeviceId();
  const referralCode = await readReferralCode();

  await updateStore(async (store) => {
    const existing =
      store.users.find((user) => user.googleId === profile.sub) ||
      store.users.find((user) => user.email === email);

    if (existing) {
      existing.googleId = profile.sub;
      existing.image = profile.picture ?? existing.image;
      if (!existing.deviceId) existing.deviceId = deviceId;
      if (!existing.name) existing.name = profile.name;
      if (!existing.passwordHash) {
        issuedPassword = generatePassword();
        existing.passwordHash = await bcrypt.hash(issuedPassword, 10);
        existing.mustChangePassword = true;
        createdAccount = true;
      }
      userId = existing.id;
      role = existing.role;
      isAdmin = existing.role === "admin";
      name = existing.name;
      return;
    }

    issuedPassword = generatePassword();
    userId = crypto.randomUUID();
    createdAccount = true;
    const user = {
      id: userId,
      name: profile.name,
      email,
      passwordHash: await bcrypt.hash(issuedPassword, 10),
      role: "customer" as const,
      phone: "",
      address: "",
      postalCode: "",
      city: "Göteborg",
      loyaltyBalance: 0,
      image: profile.picture ?? null,
      googleId: profile.sub,
      mustChangePassword: true,
      referralCode: makeReferralCode(),
      referredBy: null,
      referralStatus: "none" as const,
      referralRejectReason: "",
      referralCredit: 0,
      deviceId,
      createdAt: new Date().toISOString(),
      loyaltyLots: [],
      addresses: [],
      allergies: [],
    };
    ensureReferralFields(store, user);
    if (referralCode) attachReferral(store, user, referralCode, deviceId);
    store.users.push(user);
  });

  await createSession({
    userId,
    role,
    email,
    name,
  });

  let mailed = false;
  if (issuedPassword) {
    const result = await sendWelcomePassword({
      to: email,
      name,
      password: issuedPassword,
    });
    mailed = result.sent;
    if (!mailed) {
      const cookieStore = await cookies();
      cookieStore.set("koyo_temp_password", issuedPassword, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 30,
      });
    }
  }

  const next = new URL(isAdmin ? "/admin" : "/account", origin);
  if (createdAccount) {
    next.searchParams.set("welcome", "1");
    next.searchParams.set("mailed", mailed ? "1" : "0");
  }
  return NextResponse.redirect(next);
}
