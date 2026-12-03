"use client";
import { useState } from "react";
import { Shrink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FileDropzone } from "@/features/pdf/components/FileDropzone";
import { FileList } from "@/features/pdf/components/FileList";
import {
  ToolLayout,
  ToolHeader,
  ToolDescription,
  ProcessingState,
  SuccessState,
  ErrorState,
} from "@/features/pdf/components/ToolLayout";
import { useFileUpload } from "@/features/pdf/hooks/use-file-upload";
import { useToolRun } from "@/features/pdf/hooks/use-tool-run";
import { formatBytes } from "@/lib/utils";

const LEVELS = [
  { value: "high", label: "High Compression", body: "Smallest file size, lower quality", ratio: 0.25 },
  { value: "medium", label: "Balanced", body: "Good file size and quality", ratio: 0.5 },
  { value: "low", label: "Low Compression", body: "Better quality, larger file size", ratio: 0.75 },
] as const;

export default function CompressPdfPage() {
  const { files, addFiles, removeFile, cancelUpload, retryFile, clear } = useFileUpload({
    accept: ["application/pdf", ".pdf"],
    multiple: false,
  });
  const { phase, progress, errorMessage, process, download, preview, deleteResult, resultFileId, resultFileInfo, reset } = useToolRun("compress-pdf");
  const [level, setLevel] = useState<(typeof LEVELS)[number]["value"]>("medium");

  const readyFile = files.find((f) => f.status === "uploaded");
  const selectedLevel = LEVELS.find((item) => item.value === level)!;
  const estimatedBytes = readyFile ? Math.round(readyFile.sizeBytes * selectedLevel.ratio) : 0;

  function handleReset() {
    clear();
    reset();
  }

  return (
    <ToolLayout>
      <ToolHeader icon={Shrink} title="Compress PDF" tier="free" />
      <ToolDescription>Reduce file size for faster sharing and uploads, with a compression level you control.</ToolDescription>

      {phase === "processing" && <ProcessingState progress={progress} label="Compressing your file…" />}

      {phase === "success" && (
        <SuccessState
          title="Your PDF is compressed"
          description="Your PDF has been saved with the selected compression settings."
          fileId={resultFileId}
          fileName={resultFileInfo?.name ?? (readyFile ? `${readyFile.name.replace(/\.pdf$/i, "")}-compress-pdf.pdf` : "Compressed_Document.pdf")}
          fileMeta={resultFileInfo ? `${formatBytes(resultFileInfo.sizeBytes)} · PDF` : readyFile ? `${formatBytes(estimatedBytes)} estimated` : "Compressed PDF · Ready to download"}
          onDownload={download}
          onPreview={preview}
          onDelete={deleteResult}
          onReset={handleReset}
        />
      )}

      {phase === "error" && (
        <ErrorState message={errorMessage} onRetry={() => readyFile && process([readyFile.id], { kind: "compress", level })} />
      )}

      {(phase === "upload" || phase === "configure") && (
        <>
          <FileDropzone onFilesSelected={(list) => addFiles(list)} multiple={false} acceptLabel="PDF file" className={readyFile ? "hidden" : undefined} />
          <FileList files={files} onRemove={removeFile} onCancel={cancelUpload} onRetry={retryFile} />

          {readyFile && (
            <fieldset className="mt-6">
              <legend className="mb-3 text-sm font-medium">Compression level</legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {LEVELS.map((opt) => (
                  <label
                    key={opt.value}
                  className={cn(
                      "focus-ring flex cursor-pointer flex-row items-center gap-3 rounded-xl border p-3 text-sm sm:flex-col sm:items-start sm:p-4",
                      level === opt.value ? "border-signal bg-signal/5" : "border-border bg-surface hover:border-signal/40"
                    )}
                  >
                    <input
                      type="radio"
                      name="level"
                      value={opt.value}
                      checked={level === opt.value}
                      onChange={() => setLevel(opt.value)}
                    className="h-[18px] w-[18px] shrink-0 accent-blue-600"
                    />
                    <span className="font-medium sm:font-semibold">{opt.label}</span>
                    <span className="text-xs text-muted sm:text-sm">{opt.body}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {readyFile && <div className="estimate-card mt-4 flex items-center justify-between rounded-xl border border-border bg-surface p-3 text-sm"><span className="text-muted">Estimated output size</span><b>{formatBytes(estimatedBytes)} · {Math.round((1 - selectedLevel.ratio) * 100)}% smaller</b></div>}

          <div className="tool-action mt-8 flex justify-end">
            <Button disabled={!readyFile} onClick={() => readyFile && process([readyFile.id], { kind: "compress", level })}>
              Compress PDF <span aria-hidden="true">→</span>
            </Button>
          </div>
        </>
      )}
    </ToolLayout>
  );
}
