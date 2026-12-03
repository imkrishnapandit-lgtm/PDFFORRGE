"use client";
import { useRef } from "react";
import { Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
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

export default function MergePdfPage() {
  const { files, addFiles, removeFile, cancelUpload, retryFile, reorderFiles, clear } = useFileUpload({
    accept: ["application/pdf", ".pdf"],
  });
  const addFilesInput = useRef<HTMLInputElement>(null);
  const { phase, progress, errorMessage, process, download, preview, deleteResult, resultFileId, resultFileInfo, reset } = useToolRun("merge-pdf");

  const readyFiles = files.filter((f) => f.status === "uploaded");
  const canMerge = readyFiles.length >= 2 && files.every((file) => file.status === "uploaded");

  function handleReset() {
    clear();
    reset();
  }

  return (
    <ToolLayout>
      <ToolHeader icon={Layers} title="Merge PDF" tier="free" />
      <ToolDescription>
        Combine two or more PDFs into a single document. Upload your files below, then drag to set the order they should appear in.
      </ToolDescription>

      {phase === "processing" && <ProcessingState progress={progress} label="Merging your files…" />}

      {phase === "success" && (
        <SuccessState
          title="Your PDF is merged"
          description={`Combined ${readyFiles.length} files into one document.`}
          fileId={resultFileId}
          fileName={resultFileInfo?.name ?? "Merged_Document.pdf"}
          fileMeta={resultFileInfo ? `${formatBytes(resultFileInfo.sizeBytes)} · Combined PDF` : "Combined PDF · Ready to download"}
          onDownload={download}
          onPreview={preview}
          onDelete={deleteResult}
          onReset={handleReset}
        />
      )}

      {phase === "error" && <ErrorState message={errorMessage} onRetry={() => process(readyFiles.map((f) => f.id), { kind: "merge", order: readyFiles.map((f) => f.id) })} />}

      {(phase === "upload" || phase === "configure") && (
        <>
          {files.length === 0 ? <FileDropzone onFilesSelected={(list) => addFiles(list)} acceptLabel="PDF files" /> : <Button variant="secondary" className="add-more-files" onClick={() => addFilesInput.current?.click()}>+ Add more files</Button>}
          <input ref={addFilesInput} className="sr-only" type="file" accept="application/pdf,.pdf" multiple aria-label="Add more PDF files" onChange={(event) => { if (event.target.files?.length) addFiles(event.target.files); event.target.value = ""; }} />
          <FileList files={files} onRemove={removeFile} onCancel={cancelUpload} onRetry={retryFile} showHeader onClear={clear} onReorder={reorderFiles} />

          <div className="tool-action mt-8 flex justify-end">
            <Button
              disabled={!canMerge}
              onClick={() => process(readyFiles.map((f) => f.id), { kind: "merge", order: readyFiles.map((f) => f.id) })}
            >
              Merge PDF <span aria-hidden="true">→</span>
            </Button>
          </div>
          {!canMerge && files.length > 0 && (
            <p className="mt-2 text-right text-xs text-muted">Add at least two PDFs to continue.</p>
          )}
        </>
      )}
    </ToolLayout>
  );
}
