import { NextResponse } from "next/server";
import { updateStore } from "@/lib/db";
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
  let userId = "";
  let role: "admin" | "customer" = "customer";
  let name = profile.name;
  let isAdmin = false;

  await updateStore((store) => {
    const existing =
      store.users.find((user) => user.googleId === profile.sub) ||
      store.users.find((user) => user.email === profile.email.toLowerCase());

    if (existing) {
      existing.googleId = profile.sub;
      existing.image = profile.picture ?? existing.image;
      if (!existing.name) existing.name = profile.name;
      userId = existing.id;
      role = existing.role;
      isAdmin = existing.role === "admin";
      name = existing.name;
      return;
    }

    userId = crypto.randomUUID();
    store.users.push({
      id: userId,
      name: profile.name,
      email: profile.email.toLowerCase(),
      passwordHash: null,
      role: "customer",
      phone: "",
      address: "",
      postalCode: "",
      city: "Göteborg",
      loyaltyBalance: 0,
      image: profile.picture ?? null,
      googleId: profile.sub,
      createdAt: new Date().toISOString(),
    });
  });

  await createSession({
    userId,
    role,
    email: profile.email.toLowerCase(),
    name,
  });

  return NextResponse.redirect(new URL(isAdmin ? "/admin" : "/account", origin));
}
