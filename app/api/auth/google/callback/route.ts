import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { signToken } from "@/lib/server/jwt";
import { SESSION_COOKIE } from "@/lib/server/auth";

function returnToLogin(req: NextRequest, reason: string) {
  const response = NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(reason)}`, req.url));
  response.cookies.delete("google_oauth_state");
  return response;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = req.cookies.get("google_oauth_state")?.value;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return returnToLogin(req, "google_not_configured");
  if (!code || !state || !savedState || state !== savedState) return returnToLogin(req, "google_state_invalid");

  const redirectUri = process.env.GOOGLE_REDIRECT_URI || new URL("/api/auth/google/callback", req.url).toString();
  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenResponse.ok) return returnToLogin(req, "google_exchange_failed");
    const tokenData = await tokenResponse.json();
    if (typeof tokenData.access_token !== "string") return returnToLogin(req, "google_exchange_failed");

    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!profileResponse.ok) return returnToLogin(req, "google_profile_failed");
    const profile = await profileResponse.json();
    if (typeof profile.sub !== "string" || typeof profile.email !== "string" || profile.email_verified !== true) {
      return returnToLogin(req, "google_email_unverified");
    }

    const email = profile.email.trim().toLowerCase();
    const name = typeof profile.name === "string" && profile.name.trim() ? profile.name.trim() : email.split("@")[0];
    const avatarUrl = typeof profile.picture === "string" ? profile.picture : null;
    const user = await prisma.user.upsert({
      where: { email },
      update: avatarUrl ? { avatarUrl } : {},
      create: { email, name, avatarUrl, passwordHash: null },
    });

    const response = NextResponse.redirect(new URL("/dashboard/files", req.url));
    response.cookies.delete("google_oauth_state");
    response.cookies.set(SESSION_COOKIE, signToken({ userId: user.id }), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60,
      path: "/",
    });
    return response;
  } catch {
    return returnToLogin(req, "google_sign_in_failed");
  }
}
