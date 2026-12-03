import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUserId } from "@/lib/server/auth";
import { errorBody, Errors } from "@/lib/server/errors";
import { readBuffer } from "@/lib/server/storage.service";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const userId = await getCurrentUserId();
    const file = await prisma.file.findUnique({ where: { id } });
    if (!file) throw Errors.notFound("File not found.");
    if (file.ownerId && file.ownerId !== userId) throw Errors.forbidden();

    const buffer = await readBuffer(file.storageKey);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": `attachment; filename="${file.name}"`,
      },
    });
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
