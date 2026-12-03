import "server-only";
import { HttpError } from "./errors";

/**
 * Real AI backend: extracts actual text from the uploaded PDF and sends it
 * to Anthropic's Messages API. Requires ANTHROPIC_API_KEY to be set (see
 * .env.example) — without it, askClaude throws a clear configuration
 * error rather than silently failing or faking a response.
 *
 * Known simplifications (flagged, not hidden):
 * - No real token-by-token streaming yet — the full response comes back
 *   in one call. `lib/api/ai.ts`'s `onToken` callback is invoked once
 *   with the complete text. Real streaming would consume Anthropic's SSE
 *   stream here and forward chunks through a ReadableStream/SSE response.
 * - No per-page source citation — the whole document's text is passed as
 *   context, so answers aren't grounded to a specific page the way the
 *   old mock's fake "page 1" citation implied. `AIMessage.sources` comes
 *   back empty until real citation/retrieval logic exists.
 * - Long documents are truncated to stay within a safe context budget
 *   (see MAX_DOCUMENT_CHARS) rather than chunked/embedded — fine for
 *   typical documents, not a real long-document RAG pipeline.
 */

const MAX_DOCUMENT_CHARS = 60_000; // ~15k tokens of document context, leaves room for the reply
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

export async function extractPdfText(buffer: Buffer): Promise<string> {
  // Lazy-required: pdf-parse's package entrypoint runs a debug code path
  // on import in some versions when required at the top of a module in
  // certain bundling setups — requiring it inside the function avoids
  // that entirely and only costs a bit of load time on first call.
  const pdfParse = (await import("pdf-parse")).default;
  const result = await pdfParse(buffer);
  return result.text.trim();
}

export class AiConfigError extends HttpError {
  constructor(message: string) {
    super(503, "ai_not_configured", message);
  }
}

export async function askClaude(systemPrompt: string, userPrompt: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new AiConfigError(
      "ANTHROPIC_API_KEY isn't set. Add it to .env to enable AI PDF and Student Mode."
    );
  }
  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";

  const res = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1500,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error?.message ?? `Anthropic API error (${res.status}).`);
  }

  const data = await res.json();
  const text = data.content
    ?.filter((block: { type: string }) => block.type === "text")
    .map((block: { text: string }) => block.text)
    .join("\n");

  if (!text) throw new Error("The model returned an empty response.");
  return text;
}

export function truncateDocument(text: string): string {
  if (text.length <= MAX_DOCUMENT_CHARS) return text;
  return text.slice(0, MAX_DOCUMENT_CHARS) + "\n\n[...document truncated for length...]";
}

export function buildDocumentSystemPrompt(documentText: string): string {
  return [
    "You are an assistant helping a user understand a PDF document.",
    "Answer using only the document content below. If the answer isn't in",
    "the document, say so plainly instead of guessing.",
    "",
    "--- DOCUMENT START ---",
    truncateDocument(documentText),
    "--- DOCUMENT END ---",
  ].join("\n");
}
