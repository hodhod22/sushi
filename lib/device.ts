import { cookies } from "next/headers";

const COOKIE = "koyo_did";

export async function getOrCreateDeviceId() {
  const cookieStore = await cookies();
  const existing = cookieStore.get(COOKIE)?.value;
  if (existing) return existing;
  const id = crypto.randomUUID();
  cookieStore.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
  });
  return id;
}

export async function rememberReferralCode(code: string) {
  const cookieStore = await cookies();
  const value = code.trim().toUpperCase();
  if (!value) return;
  cookieStore.set("koyo_ref", value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function readReferralCode() {
  const cookieStore = await cookies();
  return cookieStore.get("koyo_ref")?.value || "";
}
