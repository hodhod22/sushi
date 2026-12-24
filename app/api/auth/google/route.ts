import { NextResponse } from "next/server";
import { rememberReferralCode } from "@/lib/device";
import { googleEnabled } from "@/lib/payments";

export async function GET(request: Request) {
  if (!googleEnabled()) {
    return NextResponse.redirect(new URL("/login?google=missing", request.url));
  }

  const origin = new URL(request.url).origin;
  const ref = new URL(request.url).searchParams.get("ref") || "";
  if (ref) await rememberReferralCode(ref);
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", process.env.AUTH_GOOGLE_ID as string);
  url.searchParams.set("redirect_uri", `${origin}/api/auth/google/callback`);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("prompt", "select_account");
  return NextResponse.redirect(url);
}
