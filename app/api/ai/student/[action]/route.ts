import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUserId } from "@/lib/server/auth";
import { errorBody, Errors } from "@/lib/server/errors";
import { readBuffer } from "@/lib/server/storage.service";
import { extractPdfText, askClaude, truncateDocument } from "@/lib/server/ai.service";

const bodySchema = z.object({
  fileId: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
});

const ACTION_INSTRUCTIONS: Record<string, string> = {
  summary: "Write a clear, well-organized summary of this document.",
  "short-notes": "Write short bullet-point study notes covering the key points.",
  "detailed-notes": "Write detailed, structured study notes covering the document thoroughly, with headings.",
  mcqs: "Write 5 multiple-choice questions (with 4 options each and the correct answer marked) based on this document.",
  "viva-questions": "Write 8 oral-exam ('viva') style questions a student might be asked about this document, without answers.",
  flashcards: "Write 10 flashcards (Q: / A: pairs) covering the key concepts in this document.",
  "revision-sheet": "Write a one-page revision sheet: the most important facts, formulas, or definitions, as a scannable list.",
};

export async function POST(req: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  try {
    const { action } = await params;
    const instruction = ACTION_INSTRUCTIONS[action];
    if (!instruction) throw Errors.badRequest(`Unknown student action "${action}".`);

    const userId = await getCurrentUserId();
    const { fileId, difficulty } = bodySchema.parse(await req.json());

    const file = await prisma.file.findUnique({ where: { id: fileId } });
    if (!file) throw Errors.notFound("File not found. Upload it first.");
    if (file.ownerId && file.ownerId !== userId) throw Errors.forbidden();
    if (file.mimeType !== "application/pdf") throw Errors.badRequest("Student Mode currently only supports PDF files.");

    const buffer = await readBuffer(file.storageKey);
    const documentText = await extractPdfText(buffer);
    if (!documentText) {
      throw Errors.badRequest(
        "Couldn't extract any text from this PDF — it may be a scanned/image-only document (needs OCR, not implemented yet)."
      );
    }

    const systemPrompt = [
      "You are a study assistant helping a student learn from the document below.",
      `Target difficulty: ${difficulty}.`,
      "Use only the document's content.",
      "",
      "--- DOCUMENT START ---",
      truncateDocument(documentText),
      "--- DOCUMENT END ---",
    ].join("\n");

    const content = await askClaude(systemPrompt, instruction);

    return NextResponse.json({ title: action.replace(/-/g, " "), content });
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
