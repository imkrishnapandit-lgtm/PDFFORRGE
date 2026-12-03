import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUserId } from "@/lib/server/auth";
import { errorBody, Errors } from "@/lib/server/errors";
import { deleteStored } from "@/lib/server/storage.service";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const userId = await getCurrentUserId();
    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) throw Errors.notFound("File not found.");
    if (file.ownerId && file.ownerId !== userId) throw Errors.forbidden();

    await deleteStored(file.storageKey);
    await prisma.file.delete({ where: { id: file.id } });
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
