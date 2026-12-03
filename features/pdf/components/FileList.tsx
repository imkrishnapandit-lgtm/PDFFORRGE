"use client";
import { FileText, ImageIcon, X, RotateCcw, AlertCircle, CheckCircle2, GripVertical } from "lucide-react";
import { ManagedFile } from "@/types";
import { formatBytes } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function FileList({
  files,
  onRemove,
  onCancel,
  onRetry,
  onClear,
  onReorder,
  showHeader = false,
}: {
  files: ManagedFile[];
  onRemove: (id: string) => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onClear?: () => void;
  onReorder?: (sourceId: string, targetId: string) => void;
  showHeader?: boolean;
}) {
  if (files.length === 0) return null;

  return (
    <section className="mt-4" aria-label="Selected files">
      {showHeader && <div className="mb-2 flex items-center justify-between text-sm"><h2 className="font-semibold">Selected files ({files.length})</h2>{onClear && <button type="button" className="text-sm font-medium text-signal" onClick={onClear}>Clear all</button>}</div>}
      <ul className="space-y-2">
        {files.map((file) => (
          <FileCard key={file.id} file={file} onRemove={onRemove} onCancel={onCancel} onRetry={onRetry} onReorder={onReorder} />
        ))}
      </ul>
    </section>
  );
}

function FileCard({
  file,
  onRemove,
  onCancel,
  onRetry,
  onReorder,
}: {
  file: ManagedFile;
  onRemove: (id: string) => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onReorder?: (sourceId: string, targetId: string) => void;
}) {
  const isImage = file.mimeType.startsWith("image/");
  const Icon = isImage ? ImageIcon : FileText;
  const isDone = file.status === "uploaded";
  const isFailed = file.status === "failed";
  const iconColor = isFailed ? "text-danger" : "text-rose-600";

  return (
    <li
      className="file-row"
      draggable={Boolean(onReorder && isDone)}
      onDragStart={(event) => event.dataTransfer.setData("text/plain", file.id)}
      onDragOver={(event) => onReorder && event.preventDefault()}
      onDrop={(event) => { event.preventDefault(); const sourceId = event.dataTransfer.getData("text/plain"); if (sourceId) onReorder?.(sourceId, file.id); }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="file-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
            {isFailed ? <AlertCircle className="h-4 w-4 text-danger" /> : <Icon className={cn("h-4 w-4", iconColor)} />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-foreground">{file.name}</p>
            <p className="text-[11px] text-muted">
              {isFailed ? file.errorMessage ?? "Something went wrong." : `${formatBytes(file.sizeBytes)} · ${file.mimeType.split("/")[1]?.toUpperCase() ?? "FILE"}`}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {file.status === "uploading" && <span className="text-sm font-medium text-cyan-500">{file.progress}%</span>}
          {isDone && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
          {isFailed && (
            <button
              type="button"
              aria-label={`Retry upload of ${file.name}`}
              onClick={() => onRetry(file.id)}
              className="flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-foreground"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          {onReorder && isDone && <span className="file-grip" aria-label="Drag to reorder"><GripVertical className="h-4 w-4" /></span>}
          <button
            type="button"
            aria-label={file.status === "uploading" ? `Cancel upload of ${file.name}` : `Remove ${file.name}`}
            onClick={() => (file.status === "uploading" ? onCancel(file.id) : onRemove(file.id))}
            className="flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {file.status === "uploading" && (
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-surfaceMuted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 transition-all duration-300"
            style={{ width: `${file.progress}%` }}
          >
            <div className="h-full w-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          </div>
        </div>
      )}
    </li>
  );
}
