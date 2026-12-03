"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  BookOpen,
  ListChecks,
  HelpCircle,
  Layers3,
  Languages,
  Send,
  Copy,
  RotateCcw,
  Square,
  FileText,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/features/pdf/components/FileDropzone";
import { AIMessage } from "@/types";
import { sendMessage, createConversation } from "@/lib/api/ai";
import { uploadFile } from "@/lib/api/files";
import { MobileTabbar } from "@/components/mobile-tabbar";
import { BrandMark } from "@/components/brand-mark";
import { WorkspaceNavigation } from "@/components/workspace-navigation";

const QUICK_ACTIONS = [
  { label: "Summarize PDF", icon: BookOpen, prompt: "Summarize this document.", tint: "green" },
  { label: "Chat with PDF", icon: HelpCircle, prompt: "", tint: "blue" },
  { label: "Generate Notes", icon: ListChecks, prompt: "Generate structured notes from this document.", tint: "orange" },
  { label: "Generate Questions", icon: Layers3, prompt: "Generate 5 questions from this document.", tint: "violet" },
  { label: "Translate PDF", icon: Languages, prompt: "Translate this document's summary to Spanish.", tint: "blue" },
  { label: "Explain Content", icon: Sparkles, prompt: "Explain the main ideas in this document simply.", tint: "green" },
];

export default function AiWorkspacePage() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileId, setFileId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  async function handleUpload(list: FileList) {
    const file = list[0];
    if (!file) return;
    setUploadError(null);
    setAiError(null);
    setIsUploading(true);
    try {
      // Upload the actual PDF and create a server-side conversation so the
      // model can answer from extracted document text.
      const uploaded = await uploadFile(file);
      setFileName(uploaded.name);
      setFileId(uploaded.id);
      const conv = await createConversation(uploaded.id);
      setConversationId(conv.id);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  async function send(content: string) {
    if (!content.trim() || !conversationId) return;
    setAiError(null);
    const userMsg: AIMessage = {
      id: `local_${Date.now()}`,
      role: "user",
      content,
      createdAt: new Date().toISOString(),
      status: "complete",
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);

    const assistantId = `local_${Date.now() + 1}`;
    setMessages((prev) => [...prev, { id: assistantId, role: "assistant", content: "", createdAt: new Date().toISOString(), status: "streaming" }]);

    try {
      const result = await sendMessage(conversationId, content, (partial) => {
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: partial } : m)));
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
      });
      setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...result, id: assistantId } : m)));
    } catch (err) {
      const message = err instanceof Error ? err.message : "AI could not process that request.";
      setAiError(message);
      setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: message, status: "error" } : m)));
    } finally {
      setIsStreaming(false);
    }
  }

  return (
    <div className="ai-workspace flex h-screen flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-4">
        <Link href="/" className="focus-ring flex items-center gap-2 rounded">
          <BrandMark size="sm" />
          <span className="hidden font-display text-sm font-semibold tracking-tight sm:inline">PDFForge</span>
        </Link>
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <Sparkles className="h-4 w-4 text-ember" /> AI PDF
        </span>
        <WorkspaceNavigation />
        <Link href="/login" className="ai-mobile-profile" aria-label="Profile and log in"><UserRound /></Link>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: document info + quick actions */}
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-r border-border bg-surface p-4 lg:block">
          {fileName ? (
            <div className="flex items-center gap-2 rounded border border-border bg-surfaceMuted p-3">
              <FileText className="h-4 w-4 text-muted" />
              <span className="truncate text-sm font-medium">{fileName}</span>
            </div>
          ) : (
            <p className="text-sm text-muted">Upload a document to get started.</p>
          )}
          {uploadError && <p className="mt-2 text-xs text-danger">{uploadError}</p>}

          <h3 className="mt-6 text-xs font-medium uppercase tracking-wide text-muted">Quick actions</h3>
          <div className="mt-2 space-y-1">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.label}
                disabled={!conversationId || !fileId}
                onClick={() => action.prompt ? send(action.prompt) : document.getElementById("mobile-ai-input")?.focus()}
                className="focus-ring flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-sm hover:bg-surfaceMuted disabled:opacity-40"
              >
                <action.icon className="h-4 w-4 text-muted" />
                {action.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Center: preview */}
        <div className="ai-center min-h-0 flex-1 overflow-auto bg-surfaceMuted/40 p-5 sm:p-6">
          {fileName ? (
            <div className="ai-document-preview mx-auto flex aspect-[3/4] max-w-md flex-col justify-between rounded border border-border bg-surface p-8 shadow-sm">
              <div className="h-3 w-1/2 rounded bg-surfaceMuted" />
              <div className="space-y-2.5">
                <div className="h-2 w-full rounded bg-surfaceMuted" />
                <div className="h-2 w-11/12 rounded bg-surfaceMuted" />
                <div className="h-2 w-4/5 rounded bg-surfaceMuted" />
              </div>
              <p className="self-end text-xs text-muted">Page 1</p>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl">
              <section className="ai-hero-card"><div><span>AI PDF WORKSPACE</span><h1>Unlock the power of AI with your PDFs.</h1><p>Summarize, ask questions, generate notes and more.</p></div><Sparkles /></section>
              <h2 className="ai-upload-heading">Upload a PDF to get started</h2>
              {aiError && <p className="mb-3 rounded-xl border border-danger/20 bg-danger/5 p-3 text-sm text-danger" role="alert">{aiError}</p>}
              <FileDropzone onFilesSelected={handleUpload} multiple={false} acceptLabel="One PDF file" />
              {isUploading && <p className="mt-3 text-center text-sm text-muted">Uploading…</p>}
              {uploadError && <p className="mt-3 text-center text-sm text-danger">{uploadError}</p>}
              <div className="ai-quick-grid">{QUICK_ACTIONS.map((action) => <button key={action.label} disabled={!conversationId || !fileId} onClick={() => action.prompt ? send(action.prompt) : document.getElementById("mobile-ai-input")?.focus()} className={`ai-quick-card tint-${action.tint}`}><span><action.icon /></span><b>{action.label}</b><small>Work with your PDF</small></button>)}</div>
            </div>
          )}
          {fileName && <div className="ai-mobile-actions">{QUICK_ACTIONS.map((action) => <button key={action.label} disabled={!conversationId || !fileId} onClick={() => action.prompt ? send(action.prompt) : document.getElementById("mobile-ai-input")?.focus()} className={`ai-quick-card tint-${action.tint}`}><span><action.icon /></span><b>{action.label}</b><small>Work with your PDF</small></button>)}</div>}
          {fileName && <div className="ai-mobile-messages" aria-live="polite">{messages.map((msg) => <p key={msg.id} role={msg.status === "error" ? "alert" : undefined} className={`${msg.role === "user" ? "user-message" : "assistant-message"} ${msg.status === "error" ? "text-danger" : ""}`}>{msg.content || (msg.status === "streaming" ? "Thinking…" : "")}</p>)}</div>}
          {fileName && <form className="ai-mobile-composer" onSubmit={(event) => { event.preventDefault(); send(input); }}><input id="mobile-ai-input" value={input} onChange={(event) => setInput(event.target.value)} disabled={!conversationId || isStreaming} placeholder="Ask anything about this PDF…" aria-label="Ask a question about this PDF" /><Button type="submit" size="icon" aria-label="Send message" disabled={!conversationId || !input.trim()}><Send className="h-4 w-4" /></Button></form>}
        </div>

        {/* Right: chat */}
        <aside className="hidden w-96 shrink-0 flex-col border-l border-border bg-surface xl:flex">
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 && (
              <p className="mt-8 text-center text-sm text-muted">Ask anything about your document once it's uploaded.</p>
            )}
            {messages.map((msg) => (
              <div key={msg.id} className={msg.role === "user" ? "ml-auto max-w-[85%]" : "max-w-[90%]"}>
                <div className={msg.role === "user" ? "rounded-md bg-signal px-3 py-2 text-sm text-signal-foreground" : "rounded-md bg-surfaceMuted px-3 py-2 text-sm"}>
                  {msg.content || (msg.status === "streaming" && <span className="inline-flex gap-1"><Dot /><Dot delay="150ms" /><Dot delay="300ms" /></span>)}
                </div>
                {msg.sources?.map((s, i) => (
                  <p key={i} className="mt-1 text-xs text-muted">Source: page {s.page}</p>
                ))}
                {msg.role === "assistant" && msg.status === "complete" && (
                  <div className="mt-1 flex gap-2">
                    <button className="focus-ring rounded text-muted hover:text-foreground" aria-label="Copy answer" onClick={() => navigator.clipboard.writeText(msg.content)}>
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button className="focus-ring rounded text-muted hover:text-foreground" aria-label="Regenerate answer" onClick={() => send("Regenerate that answer.")}>
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <form
            className="flex items-center gap-2 border-t border-border p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!conversationId || !fileId || isStreaming}
              placeholder="Ask anything about this PDF…"
              className="focus-ring h-10 flex-1 rounded border border-border bg-surface px-3 text-sm disabled:opacity-50"
              aria-label="Ask a question about this PDF"
            />
            {isStreaming ? (
              <Button type="button" variant="secondary" size="icon" aria-label="Stop generating" onClick={() => setIsStreaming(false)}>
                <Square className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button type="submit" size="icon" aria-label="Send message" disabled={!conversationId || !fileId || !input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            )}
          </form>
        </aside>
      </div>
      <MobileTabbar />
    </div>
  );
}

function Dot({ delay = "0ms" }: { delay?: string }) {
  return <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: delay }} />;
}
