import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUserId } from "@/lib/server/auth";
import { errorBody, Errors } from "@/lib/server/errors";
import { readBuffer } from "@/lib/server/storage.service";
import { extractPdfText } from "@/lib/server/ai.service";

const bodySchema = z.object({ fileId: z.string() });

export async function POST(req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    const { fileId } = bodySchema.parse(await req.json());

    const file = await prisma.file.findUnique({ where: { id: fileId } });
    if (!file) throw Errors.notFound("File not found. Upload it before starting a conversation.");
    if (file.ownerId && file.ownerId !== userId) throw Errors.forbidden();
    if (file.mimeType !== "application/pdf") {
      throw Errors.badRequest("AI PDF currently only supports PDF files.");
    }

    const buffer = await readBuffer(file.storageKey);
    const documentText = await extractPdfText(buffer);
    if (!documentText) {
      throw Errors.badRequest(
        "Couldn't extract any text from this PDF — it may be a scanned/image-only document (needs OCR, not implemented yet)."
      );
    }

    const conversation = await prisma.aIConversation.create({
      data: { ownerId: userId, fileId: file.id, documentText },
    });

    return NextResponse.json({ id: conversation.id, fileId: file.id, messages: [] }, { status: 201 });
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
