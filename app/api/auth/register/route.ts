import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { signToken } from "@/lib/server/jwt";
import { errorBody, Errors } from "@/lib/server/errors";
import { SESSION_COOKIE } from "@/lib/server/auth";
import { HttpError } from "@/lib/server/errors";

const registerSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().email().transform((email) => email.trim().toLowerCase()),
  password: z.string().min(8),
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
    const input = registerSchema.parse(await req.json());
    const verified = await prisma.emailOtp.findFirst({
      where: {
        email: input.email,
        purpose: "register",
        verifiedAt: { gt: new Date(Date.now() - 15 * 60_000) },
        expiresAt: { gt: new Date() },
      },
      orderBy: { verifiedAt: "desc" },
    });
    if (!verified) throw new HttpError(400, "email_not_verified", "Verify your email with the code we sent before creating the account.");

    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw Errors.conflict("An account with that email already exists. Sign in instead.");

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({ data: { name: input.name, email: input.email, passwordHash } });
      await tx.emailOtp.deleteMany({ where: { email: input.email, purpose: "register" } });
      return created;
    });

    const token = signToken({ userId: user.id });
    const res = NextResponse.json(publicUser(user), { status: 201 });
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
