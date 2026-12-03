import { AIConversation, AIMessage } from "@/types";
import { apiFetch } from "./client";

export async function sendMessage(
  conversationId: string,
  content: string,
  onToken?: (partial: string) => void
): Promise<AIMessage> {
  const message = await apiFetch<AIMessage>(`/api/ai/conversations/${conversationId}/messages`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
  onToken?.(message.content);
  return message;
}

export async function createConversation(fileId: string): Promise<AIConversation> {
  return apiFetch<AIConversation>("/api/ai/conversations", {
    method: "POST",
    body: JSON.stringify({ fileId }),
  });
}

export type StudentAction =
  | "summary"
  | "short-notes"
  | "detailed-notes"
  | "mcqs"
  | "viva-questions"
  | "flashcards"
  | "revision-sheet";

export async function runStudentAction(
  fileId: string,
  action: StudentAction,
  difficulty: "easy" | "medium" | "hard"
): Promise<{ title: string; content: string }> {
  return apiFetch(`/api/ai/student/${action}`, {
    method: "POST",
    body: JSON.stringify({ fileId, difficulty }),
  });
}
