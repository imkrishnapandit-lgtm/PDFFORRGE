import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { signToken } from "@/lib/server/jwt";
import { errorBody, Errors } from "@/lib/server/errors";
import { SESSION_COOKIE } from "@/lib/server/auth";

const loginSchema = z.object({
  email: z.string().email().transform((email) => email.trim().toLowerCase()),
  password: z.string().min(1),
});

function publicUser(user: { id: string; name: string; email: string; plan: string; role: string; avatarUrl: string | null; createdAt: Date }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    plan: user.plan,
    role: user.role,
    avatarUrl: user.avatarUrl ?? undefined,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function POST(req: NextRequest) {
  try {
    const input = loginSchema.parse(await req.json());
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) throw Errors.invalidCredentials();

    const valid = Boolean(user.passwordHash) && await bcrypt.compare(input.password, user.passwordHash!);
    if (!valid) throw Errors.invalidCredentials();

    const token = signToken({ userId: user.id });
    const res = NextResponse.json(publicUser(user));
    res.cookies.set(SESSION_COOKIE, token, {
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
