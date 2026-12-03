"use client";
import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  FileText as FileTextIcon,
  ListChecks,
  MessageCircleQuestion,
  Layers3,
  Sparkles,
  Network,
  GraduationCap,
  UserRound,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileDropzone } from "@/features/pdf/components/FileDropzone";
import { runStudentAction, StudentAction } from "@/lib/api/ai";
import { uploadFile } from "@/lib/api/files";
import { cn } from "@/lib/utils";
import { MobileTabbar } from "@/components/mobile-tabbar";
import { BrandMark } from "@/components/brand-mark";
import { WorkspaceNavigation } from "@/components/workspace-navigation";

const ACTIONS: { id: StudentAction; label: string; description: string; icon: typeof BookOpen }[] = [
  { id: "summary", label: "Study PDF", description: "Get a clear summary and explanations", icon: BookOpen },
  { id: "flashcards", label: "Flashcards", description: "Generate flashcards from your notes", icon: Layers3 },
  { id: "mcqs", label: "Quiz Generator", description: "Test your knowledge with questions", icon: ListChecks },
  { id: "viva-questions", label: "Explain Topic", description: "Get simple explanations for any topic", icon: MessageCircleQuestion },
  { id: "detailed-notes", label: "Mind Map", description: "Organize key ideas for revision", icon: Network },
  { id: "short-notes", label: "Notes Maker", description: "Create concise, structured notes", icon: FileTextIcon },
];

const DIFFICULTIES = ["easy", "medium", "hard"] as const;

export default function StudentModePage() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileId, setFileId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<(typeof DIFFICULTIES)[number]>("medium");
  const [results, setResults] = useState<{ title: string; content: string }[]>([]);
  const [loadingAction, setLoadingAction] = useState<StudentAction | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleUpload(list: FileList) {
    const file = list[0];
    if (!file) return;
    setUploadError(null);
    setIsUploading(true);
    try {
      const uploaded = await uploadFile(file);
      setFileName(uploaded.name);
      setFileId(uploaded.id);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  async function runAction(action: StudentAction) {
    if (!fileId) return;
    setLoadingAction(action);
    setActionError(null);
    try {
      const result = await runStudentAction(fileId, action, difficulty);
      setResults((prev) => [result, ...prev]);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Couldn't generate that. Please try again.");
    } finally {
      setLoadingAction(null);
    }
  }

  return (
    <div className="student-workspace min-h-screen bg-surfaceMuted/30">
      <header className="flex h-14 items-center gap-3 border-b border-border bg-surface px-4">
        <Link href="/" className="focus-ring flex items-center gap-2 rounded">
          <BrandMark size="sm" />
          <span className="hidden font-display text-sm font-semibold tracking-tight sm:inline">PDFForge</span>
        </Link>
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <Sparkles className="h-4 w-4 text-ember" /> Student Mode
        </span>
        <WorkspaceNavigation />
        <Link href="/login" className="student-mobile-profile" aria-label="Profile and log in"><UserRound /></Link>
      </header>

      <div className="student-content mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="student-hero">
          <div><p className="student-kicker">STUDENT MODE</p><h1>Study smarter with your PDFs.</h1><p>Turn your notes into summaries, flashcards, quizzes and more.</p></div>
          <span className="student-hero-icon"><GraduationCap /></span>
        </section>

        {!fileName ? <div className="student-upload mt-5"><h2>Start with your study PDF</h2><FileDropzone onFilesSelected={handleUpload} multiple={false} acceptLabel="One PDF file" />{isUploading && <p className="mt-3 text-center text-sm text-muted">Uploading…</p>}{uploadError && <p className="mt-3 text-center text-sm text-danger">{uploadError}</p>}</div> : <div className="student-filebar mt-5"><div><h2>{fileName}</h2><p>Choose a study tool to get started.</p></div><button onClick={() => { setFileName(null); setFileId(null); setResults([]); }}>Change PDF</button></div>}

        {fileId && <div className="student-difficulty mt-4"><span>Quiz difficulty</span><div className="inline-flex rounded-xl border border-border bg-surface p-1">{DIFFICULTIES.map((d) => <button key={d} onClick={() => setDifficulty(d)} className={cn("rounded-lg px-3 py-1.5 text-xs capitalize", difficulty === d ? "bg-signal/10 font-semibold text-signal" : "text-muted")}>{d}</button>)}</div></div>}

        <div className="student-action-list mt-5">{ACTIONS.map((action, index) => <button key={action.id} onClick={() => runAction(action.id)} disabled={loadingAction !== null || !fileId} className={`student-action-card student-accent-${index + 1}`}><span className="student-action-icon"><action.icon /></span><span className="student-action-copy"><b>{loadingAction === action.id ? "Generating…" : action.label}</b><small>{action.description}</small></span><span className="student-action-chevron">›</span></button>)}</div>

        {actionError && <p className="mt-4 text-sm text-danger">{actionError}</p>}
        <div className="mt-6 space-y-4">{results.map((result, i) => <Card key={i}><CardHeader><CardTitle className="capitalize">{result.title}</CardTitle></CardHeader><CardContent><p className="text-sm text-muted">{result.content}</p></CardContent></Card>)}</div>
      </div>
      <MobileTabbar />
    </div>
  );
}
