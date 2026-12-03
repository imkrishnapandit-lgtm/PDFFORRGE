"use client";
import { useState } from "react";
import { PenTool } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { FileDropzone } from "@/features/pdf/components/FileDropzone";
import { FileList } from "@/features/pdf/components/FileList";
import { SignatureCapture } from "@/features/pdf/components/SignatureCapture";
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

export default function SignPdfPage() {
  const { files, addFiles, removeFile, cancelUpload, retryFile, clear } = useFileUpload({
    accept: ["application/pdf", ".pdf"],
    multiple: false,
  });
  const { phase, progress, errorMessage, process, download, preview, deleteResult, resultFileId, resultFileInfo, reset } = useToolRun("sign-pdf");
  const [signature, setSignature] = useState<string | null>(null);

  const readyFile = files.find((f) => f.status === "uploaded");

  function handleReset() {
    clear();
    reset();
    setSignature(null);
  }

  return (
    <ToolLayout>
      <ToolHeader icon={PenTool} title="Sign PDF" tier="free" />
      <ToolDescription>Add your signature, initials, or a date field, then place them wherever you need.</ToolDescription>

      <ol className="sign-steps" aria-label="Signature steps">
        {["Upload", "Add Signature", "Save"].map((label, index) => {
          const number = (index + 1) as 1 | 2 | 3;
          const current = phase === "processing" || phase === "success" ? number === 3 : readyFile ? number === 2 : number === 1;
          const complete = readyFile && number === 1 || Boolean(signature) && number === 2 || phase === "success" && number === 3;
          return <li key={label} className={`${current ? "current" : ""} ${complete ? "complete" : ""}`}><span>{complete ? "✓" : number}</span>{label}</li>;
        })}
      </ol>

      {phase === "processing" && <ProcessingState progress={progress} label="Applying your signature…" />}

      {phase === "success" && (
        <SuccessState title="Signed" description="Your file has been processed successfully." fileId={resultFileId} fileName={resultFileInfo?.name ?? "Signed_Document.pdf"} fileMeta={resultFileInfo ? `${formatBytes(resultFileInfo.sizeBytes)} · Signed PDF` : "Signed PDF · Ready to download"} onDownload={download} onPreview={preview} onDelete={deleteResult} onReset={handleReset} />
      )}

      {phase === "error" && (
        <ErrorState message={errorMessage} onRetry={() => readyFile && signature && process([readyFile.id], { kind: "sign", signatureDataUrl: signature })} />
      )}

      {(phase === "upload" || phase === "configure") && (
        <>
          <FileDropzone onFilesSelected={(list) => addFiles(list)} multiple={false} acceptLabel="PDF file" className={readyFile ? "hidden" : undefined} />
          <FileList files={files} onRemove={removeFile} onCancel={cancelUpload} onRetry={retryFile} />

          {readyFile && (
            <div className="mt-6 rounded-md border border-border bg-surface p-5">
              <p className="text-sm font-medium">Add your signature</p>
              <p className="mt-1 text-xs text-muted">Choose how you want to sign. Your signature will be placed on the first page.</p>
              {signature ? (
                <div className="mt-3 flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={signature} alt="Your signature" className="h-14 rounded border border-border bg-white p-1" />
                  <Button variant="secondary" size="sm" onClick={() => setSignature(null)}>
                    Replace
                  </Button>
                </div>
              ) : (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" className="mt-3">
                      Draw, type or upload signature
                    </Button>
                  </DialogTrigger>
                  <DialogContent title="Add your signature">
                    <SignatureCapture onConfirm={(dataUrl) => setSignature(dataUrl)} />
                  </DialogContent>
                </Dialog>
              )}
            </div>
          )}

          <div className="tool-action mt-8 flex justify-end">
            <Button disabled={!readyFile || !signature} onClick={() => readyFile && signature && process([readyFile.id], { kind: "sign", signatureDataUrl: signature })}>
              Add Signature <span aria-hidden="true">→</span>
            </Button>
          </div>
        </>
      )}
    </ToolLayout>
  );
}
