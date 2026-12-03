import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { requireUserId } from "@/lib/server/auth";
import { errorBody } from "@/lib/server/errors";

const patchSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  avatarUrl: z.string().url().optional(),
});

function publicUser(user: {
  id: string;
  name: string;
  email: string;
  plan: string;
  role: string;
  avatarUrl: string | null;
  createdAt: Date;
}) {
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

export async function PATCH(req: NextRequest) {
  try {
    const userId = await requireUserId();
    const patch = patchSchema.parse(await req.json());

    const updated = await prisma.user.update({
      where: { id: userId },
      data: patch,
    });

    return NextResponse.json(publicUser(updated));
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
