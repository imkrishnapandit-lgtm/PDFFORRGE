import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUserId } from "@/lib/server/auth";
import { errorBody, Errors } from "@/lib/server/errors";
import { askClaude, buildDocumentSystemPrompt } from "@/lib/server/ai.service";

const bodySchema = z.object({ content: z.string().min(1) });

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const userId = await getCurrentUserId();
    const { content } = bodySchema.parse(await req.json());

    const conversation = await prisma.aIConversation.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!conversation) throw Errors.notFound("Conversation not found.");
    if (conversation.ownerId && conversation.ownerId !== userId) throw Errors.forbidden();

    await prisma.aIMessage.create({
      data: { conversationId: conversation.id, role: "user", content },
    });

    const systemPrompt = buildDocumentSystemPrompt(conversation.documentText);
    const replyText = await askClaude(systemPrompt, content);

    const assistantMessage = await prisma.aIMessage.create({
      data: { conversationId: conversation.id, role: "assistant", content: replyText },
    });

    return NextResponse.json({
      id: assistantMessage.id,
      role: "assistant",
      content: assistantMessage.content,
      // No per-page citation grounding yet — see lib/server/ai.service.ts.
      sources: undefined,
      createdAt: assistantMessage.createdAt.toISOString(),
      status: "complete",
    });
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
