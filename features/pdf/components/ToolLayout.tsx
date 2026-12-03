import { LucideIcon, CheckCircle2, XCircle, Loader2, Download, Eye, Trash2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ShareModal } from "@/features/pdf/components/ShareModal";

export function ToolLayout({ children }: { children: React.ReactNode }) {
  return <div className="tool-workspace mx-auto max-w-3xl px-4 py-7 sm:px-6 sm:py-12 lg:px-8">{children}</div>;
}

export function ToolHeader({
  icon: Icon,
  title,
  tier,
}: {
  icon: LucideIcon;
  title: string;
  tier: "free" | "premium";
}) {
  const normalizedTitle = title.toLowerCase();
  const tone = normalizedTitle.includes("merge") || normalizedTitle.includes("sign") || normalizedTitle.includes("redact")
    ? "rose"
    : normalizedTitle.includes("split") || normalizedTitle.includes("ai")
      ? "violet"
      : normalizedTitle.includes("compress")
        ? "emerald"
        : "blue";
  return (
    <div className="mb-4 flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:mb-6">
      <span className={`tool-header-icon ${tone}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <div className="flex items-center gap-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>
          {tier === "premium" && <Badge variant="ember">Premium</Badge>}
        </div>
      </div>
    </div>
  );
}

export function ToolDescription({ children }: { children: React.ReactNode }) {
  return <p className="mb-6 max-w-xl text-sm leading-relaxed text-muted sm:mb-8 sm:text-base">{children}</p>;
}

export function ProcessingState({ progress, label }: { progress: number; label: string }) {
  return (
    <div className="processing-card flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface p-6 text-center sm:p-10" role="status" aria-live="polite">
      <span className="processing-symbol"><Loader2 className="h-7 w-7 animate-spin text-signal" /></span>
      <div><p className="font-display text-lg font-semibold">Processing…</p><p className="mt-1 text-sm text-muted">{label}</p></div>
      <div className="w-full max-w-sm"><Progress value={progress} /><p className="mt-2 tabular text-right text-sm font-semibold text-signal">{progress}%</p></div>
      <ol className="processing-steps w-full max-w-sm text-left">
        {["Uploading files", "Processing files", "Generating result"].map((step, index) => {
          const complete = index === 0 ? progress >= 15 : index === 1 ? progress >= 55 : progress >= 100;
          const current = !complete && (index === 0 || index === 1 && progress >= 15 || index === 2 && progress >= 55);
          return <li key={step} className={`${complete ? "complete" : ""} ${current ? "current" : ""}`}><span>{complete ? "✓" : current ? <Loader2 className="h-4 w-4 animate-spin" /> : "○"}</span>{step}</li>;
        })}
      </ol>
    </div>
  );
}

export function SuccessState({
  title,
  description,
  onDownload,
  onReset,
  fileId,
  fileName = "Processed_Document.pdf",
  fileMeta = "PDF · Ready to download",
  onPreview,
  onDelete,
  downloadLabel = "Download PDF",
  showPreview = true,
}: {
  title: string;
  description: string;
  onDownload: () => void;
  onReset: () => void;
  fileId?: string | null;
  fileName?: string;
  fileMeta?: string;
  onPreview?: () => void;
  onDelete?: () => void;
  downloadLabel?: string;
  showPreview?: boolean;
}) {
  return (
    <div className="success-card flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-5 text-center sm:p-8" aria-label={title}>
      <span className="success-symbol"><CheckCircle2 className="h-8 w-8 text-ok" /></span>
      <p className="font-display text-xl font-semibold">Your PDF is ready!</p>
      <p className="max-w-sm text-sm text-muted">{description}</p>
      <div className="success-file mt-2 flex w-full max-w-md items-center gap-3 rounded-xl p-3 text-left">
        <span className="success-file-icon"><Download className="h-4 w-4" /></span>
        <span className="min-w-0 flex-1"><b className="block truncate text-sm font-semibold">{fileName}</b><small className="text-xs text-muted">{fileMeta}</small></span>
      </div>
      <div className="mt-2 grid w-full max-w-md gap-2">
        <Button onClick={onDownload} className="h-11"><Download className="h-4 w-4" /> {downloadLabel}</Button>
        {showPreview && <Button variant="secondary" onClick={onPreview} className="h-11"><Eye className="h-4 w-4" /> Preview File</Button>}
        {fileId ? <ShareModal fileId={fileId} trigger={<Button variant="secondary" className="h-11"><Share2 className="h-4 w-4" /> Share File</Button>} /> : <Button variant="secondary" className="h-11" onClick={onReset}><Share2 className="h-4 w-4" /> Share File</Button>}
        <Button variant="danger" onClick={onDelete ?? onReset} className="h-11"><Trash2 className="h-4 w-4" /> Delete File</Button>
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-danger/30 bg-danger/5 p-10 text-center" role="alert">
      <XCircle className="h-9 w-9 text-danger" />
      <p className="font-medium">Something went wrong</p>
      <p className="max-w-sm text-sm text-muted">{message}</p>
      <Button variant="secondary" onClick={onRetry} className="mt-2">
        Try again
      </Button>
    </div>
  );
}
