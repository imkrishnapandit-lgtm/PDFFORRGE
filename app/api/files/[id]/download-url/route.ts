import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUserId } from "@/lib/server/auth";
import { errorBody, Errors } from "@/lib/server/errors";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const userId = await getCurrentUserId();
    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) throw Errors.notFound("File not found.");
    if (file.ownerId && file.ownerId !== userId) throw Errors.forbidden();
    // Local-disk MVP: point straight at the streaming route below. Swap
    // for a signed S3 URL later without touching the frontend contract.
    return NextResponse.json({ url: `/api/files/${file.id}/raw` });
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
