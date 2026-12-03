import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { errorBody } from "@/lib/server/errors";
import { verifyEmailOtp } from "@/lib/server/email-otp.service";
import { signToken } from "@/lib/server/jwt";
import { SESSION_COOKIE } from "@/lib/server/auth";

const schema = z.object({
  email: z.string().email().transform((email) => email.trim().toLowerCase()),
  purpose: z.enum(["login", "register"]),
  code: z.string().regex(/^\d{6}$/, "Enter the 6 digit code."),
});

export async function POST(req: NextRequest) {
  try {
    const input = schema.parse(await req.json());
    const result = await verifyEmailOtp(input.email, input.purpose, input.code);
    if (input.purpose === "register") return NextResponse.json({ verified: true });
    if (!("user" in result) || !result.user) throw new Error("OTP login verification did not return a user.");
    const user = result.user;
    const res = NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      plan: user.plan,
      role: user.role,
      avatarUrl: user.avatarUrl ?? undefined,
      createdAt: user.createdAt.toISOString(),
    });
    res.cookies.set(SESSION_COOKIE, signToken({ userId: user.id }), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60,
      path: "/",
    });
    return res;
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
