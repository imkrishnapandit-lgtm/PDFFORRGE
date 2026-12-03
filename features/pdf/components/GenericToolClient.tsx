"use client";
import { useState } from "react";
import Link from "next/link";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Tool, ToolSettings } from "@/types";
import { formatBytes } from "@/lib/utils";

const CONVERT_TARGETS: Record<string, string> = {
  "png-to-pdf": "pdf",
  "jpg-to-pdf": "pdf",
  "word-to-pdf": "pdf",
  "excel-to-pdf": "pdf",
  "ppt-to-pdf": "pdf",
  "pdf-to-jpg": "jpg",
  "pdf-to-png": "png",
  "pdf-to-word": "docx",
  "pdf-to-excel": "xlsx",
  "pdf-to-ppt": "pptx",
};

function acceptFor(slug: string): string {
  if (slug.startsWith("jpg-to") || slug.startsWith("png-to")) return "image/jpeg,.jpg,.jpeg,image/png,.png";
  if (slug === "word-to-pdf") return ".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (slug === "excel-to-pdf") return ".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  if (slug === "ppt-to-pdf") return ".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation";
  return "application/pdf,.pdf";
}

function acceptLabelFor(slug: string): string {
  if (slug.startsWith("jpg-to") || slug.startsWith("png-to")) return "JPG or PNG images";
  if (slug === "word-to-pdf") return "Word documents (.doc, .docx)";
  if (slug === "excel-to-pdf") return "Excel spreadsheets (.xls, .xlsx)";
  if (slug === "ppt-to-pdf") return "PowerPoint files (.ppt, .pptx)";
  return "PDF files";
}

function acceptedTypesFor(slug: string): string[] {
  if (slug.startsWith("jpg-to") || slug.startsWith("png-to")) return ["image/jpeg", "image/png", ".jpg", ".jpeg", ".png"];
  if (slug === "word-to-pdf") return ["application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".doc", ".docx"];
  if (slug === "excel-to-pdf") return ["application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xls", ".xlsx"];
  if (slug === "ppt-to-pdf") return ["application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation", ".ppt", ".pptx"];
  return ["application/pdf", ".pdf"];
}

function isValidPageRange(value: string, pageCount?: number): boolean {
  const parts = value.split(",").map((part) => part.trim()).filter(Boolean);
  if (!parts.length) return false;
  return parts.every((part) => {
    const match = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!match) return false;
    const first = Number(match[1]);
    const last = match[2] ? Number(match[2]) : first;
    return first >= 1 && last >= first && (!pageCount || last <= pageCount);
  });
}

function pageRangesCoverAll(value: string, pageCount: number): boolean {
  const ranges = value.split(",").map((part) => {
    const match = part.trim().match(/^(\d+)(?:-(\d+))?$/);
    return match ? [Number(match[1]), Number(match[2] ?? match[1])] as const : null;
  });
  if (ranges.some((range) => !range)) return false;
  const sorted = (ranges as Array<readonly [number, number]>).sort((a, b) => a[0] - b[0]);
  let nextPage = 1;
  for (const [first, last] of sorted) {
    if (first > nextPage) return false;
    nextPage = Math.max(nextPage, last + 1);
    if (nextPage > pageCount) return true;
  }
  return nextPage > pageCount;
}

export function GenericToolClient({ tool }: { tool: Tool }) {
  const Icon = (Icons as unknown as Record<string, LucideIcon>)[tool.icon] ?? Icons.FileText;
  const { files, addFiles, removeFile, cancelUpload, retryFile, clear } = useFileUpload({
    accept: acceptedTypesFor(tool.slug),
    multiple: ["merge-pdf", "jpg-to-pdf", "png-to-pdf"].includes(tool.slug),
  });
  const { phase, progress, errorMessage, process, download, preview, deleteResult, resultFileId, resultFileInfo, reset } = useToolRun(tool.slug);
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [password, setPassword] = useState("");
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);
  const [pageRange, setPageRange] = useState("");
  const [splitMethod, setSplitMethod] = useState<"range" | "every-n" | "extract">("range");
  const [pagesEvery, setPagesEvery] = useState("5");
  const [keepFormatting, setKeepFormatting] = useState(true);
  const [ocrIfRequired, setOcrIfRequired] = useState(false);

  const readyFiles = files.filter((file) => file.status === "uploaded");
  const readyFile = files.find((f) => f.status === "uploaded");
  const isMultiImageToPdf = tool.slug === "jpg-to-pdf" || tool.slug === "png-to-pdf";
  const processFileIds = isMultiImageToPdf ? readyFiles.map((file) => file.id) : readyFile ? [readyFile.id] : [];
  const canRunTool = isMultiImageToPdf
    ? readyFiles.length > 0 && files.every((file) => file.status === "uploaded")
    : Boolean(readyFile) && !files.some((file) => file.status === "uploading");

  function buildSettings(): ToolSettings {
    switch (tool.slug) {
      case "rotate-pdf":
        return { kind: "rotate", degrees: rotation };
      case "watermark-pdf":
        return { kind: "watermark", text: watermarkText, opacity: 0.35 };
      case "ocr-pdf":
        return { kind: "ocr", language: "en", deskew: true, enhanceScan: true };
      case "split-pdf":
      case "extract-pages":
        return splitMethod === "every-n"
          ? { kind: "split", mode: "every-n", everyN: Number(pagesEvery), ranges: "1-" }
          : { kind: "split", mode: splitMethod, ranges: pageRange.trim() };
      case "delete-pages":
        return { kind: "delete", ranges: pageRange.trim() };
      case "protect-pdf":
      case "unlock-pdf":
        return { kind: "protect", password };
      default:
        return { kind: "convert", targetFormat: CONVERT_TARGETS[tool.slug] ?? "pdf", keepFormatting, ocrIfRequired };
    }
  }

  function handleReset() {
    clear();
    reset();
  }

  const showWatermarkInput = tool.slug === "watermark-pdf";
  const showRotationInput = tool.slug === "rotate-pdf";
  const showPasswordInput = tool.slug === "protect-pdf" || tool.slug === "unlock-pdf";
  const showSplitOptions = tool.slug === "split-pdf" || tool.slug === "extract-pages" || tool.slug === "delete-pages";
  const showConversionOptions = ["pdf-to-word", "pdf-to-jpg", "pdf-to-excel", "pdf-to-ppt"].includes(tool.slug);
  const splitInputValid = tool.slug === "split-pdf" && splitMethod === "every-n"
    ? Number.isInteger(Number(pagesEvery)) && Number(pagesEvery) >= 1 && Number(pagesEvery) <= 500
    : isValidPageRange(pageRange, readyFile?.pageCount);
  const removesEveryPage = tool.slug === "delete-pages" && Boolean(readyFile?.pageCount && splitInputValid && pageRangesCoverAll(pageRange, readyFile.pageCount));
  const conversionChoices = [
    { slug: "pdf-to-word", label: "PDF to Word" }, { slug: "pdf-to-jpg", label: "PDF to JPG" },
    { slug: "pdf-to-excel", label: "PDF to Excel" }, { slug: "pdf-to-ppt", label: "PDF to PPT" },
  ];
  const convertLabel = tool.slug === "pdf-to-word" ? "Word" : tool.slug === "pdf-to-jpg" ? "JPG" : tool.slug === "pdf-to-excel" ? "Excel" : "PowerPoint";
  const baseName = (readyFile?.name ?? "Document").replace(/\.pdf$/i, "");
  const isImageArchive = tool.slug === "pdf-to-jpg" || tool.slug === "pdf-to-png";
  const isSplitArchive = tool.slug === "split-pdf" && splitMethod !== "extract";
  const isArchive = isImageArchive || isSplitArchive;
  const outputName = isImageArchive ? `${baseName}-images.zip` : isSplitArchive ? `${baseName}-split-files.zip` : `${baseName}-${tool.slug}.pdf`;

  return (
    <ToolLayout>
      <ToolHeader icon={Icon} title={tool.name} tier={tool.tier} />
      <ToolDescription>{tool.description}</ToolDescription>

      {phase === "processing" && <ProcessingState progress={progress} label={`Running ${tool.name}…`} />}

      {phase === "success" && (
        <SuccessState
          title="All done"
          description={isImageArchive ? `Exported the PDF pages as individual ${tool.slug === "pdf-to-jpg" ? "JPG" : "PNG"} images.` : `${tool.name} finished successfully.`}
          fileId={resultFileId}
          fileName={resultFileInfo?.name ?? outputName}
          fileMeta={resultFileInfo ? `${formatBytes(resultFileInfo.sizeBytes)} · ${isArchive ? "ZIP archive" : "PDF"}` : isArchive ? "ZIP archive · Ready to download" : "PDF · Ready to download"}
          onDownload={download}
          onPreview={preview}
          onDelete={deleteResult}
          onReset={handleReset}
          downloadLabel={isArchive ? "Download ZIP" : "Download PDF"}
          showPreview={!isArchive}
        />
      )}

      {phase === "error" && (
        <ErrorState message={errorMessage} onRetry={() => processFileIds.length > 0 && process(processFileIds, buildSettings())} />
      )}

      {(phase === "upload" || phase === "configure") && (
        <>
          {showConversionOptions && <div className="convert-switcher" aria-label="PDF conversion options">{conversionChoices.map((choice) => <Link key={choice.slug} href={`/${choice.slug}`} className={choice.slug === tool.slug ? "active" : ""}>{choice.label}</Link>)}</div>}
          <FileDropzone
            onFilesSelected={(list) => addFiles(list)}
            accept={acceptFor(tool.slug)}
            multiple={["jpg-to-pdf", "png-to-pdf"].includes(tool.slug)}
            className={readyFile ? "hidden" : undefined}
            acceptLabel={acceptLabelFor(tool.slug)}
            title={tool.slug.startsWith("jpg-to") || tool.slug.startsWith("png-to") ? "Select image files" : undefined}
          />
          <FileList files={files} onRemove={removeFile} onCancel={cancelUpload} onRetry={retryFile} />

          {readyFile && showSplitOptions && (
            <div className="mt-6 space-y-5">
              {tool.slug === "split-pdf" && <fieldset>
                <legend className="mb-2 text-sm font-semibold">Split method</legend><div className="space-y-2">
                  {[
                    { value: "range" as const, title: "Split by page range", body: "Choose a range such as 1-5, 6-10, 11-15." },
                    { value: "every-n" as const, title: "Split every N pages", body: "Create a separate PDF for each group of pages." },
                    { value: "extract" as const, title: "Extract specific pages", body: "Enter individual pages or ranges, such as 1, 3, 5-7." },
                  ].map((option) => <label key={option.value} className={`choice-row ${splitMethod === option.value ? "selected" : ""}`}>
                    <input type="radio" name="split-method" checked={splitMethod === option.value} onChange={() => setSplitMethod(option.value)} />
                    <span className="choice-copy"><b>{option.title}</b><small>{option.body}</small></span>
                  </label>)}
                </div>
              </fieldset>}
              {tool.slug === "split-pdf" && splitMethod === "every-n" ? <div className="space-y-2"><label htmlFor="pages-every" className="text-sm font-semibold">Pages per file</label><Input id="pages-every" type="number" min={1} max={500} value={pagesEvery} onChange={(event) => setPagesEvery(event.target.value)} placeholder="e.g. 5" /><p className="text-xs text-muted">Choose a number between 1 and 500 pages.</p></div> : <div className="space-y-2"><label htmlFor="page-range" className="text-sm font-semibold">{tool.slug === "delete-pages" ? "Pages to delete" : tool.slug === "extract-pages" ? "Pages to extract" : "Page ranges"}</label><Input id="page-range" value={pageRange} onChange={(event) => setPageRange(event.target.value)} placeholder={tool.slug === "delete-pages" ? "e.g. 2, 5-7" : tool.slug === "extract-pages" ? "e.g. 1, 3, 5-7" : "e.g. 1-5, 6-10, 11-15"} /></div>}
              {removesEveryPage && <p className="text-sm text-danger">At least one page must remain in the PDF.</p>}
            </div>
          )}

          {showConversionOptions && <fieldset className="conversion-settings mt-5 space-y-3"><legend className="mb-2 text-sm font-semibold">Conversion options</legend><label className="flex min-h-11 items-center gap-3 rounded-xl border border-border bg-surface px-3 text-sm"><input type="checkbox" checked={keepFormatting} onChange={(event) => setKeepFormatting(event.target.checked)} />Keep original formatting</label><label className="flex min-h-11 items-center gap-3 rounded-xl border border-border bg-surface px-3 text-sm"><input type="checkbox" checked={ocrIfRequired} onChange={(event) => setOcrIfRequired(event.target.checked)} />Use OCR for scanned PDFs</label></fieldset>}

          {readyFile && showWatermarkInput && (
            <div className="mt-6 max-w-xs space-y-1.5">
              <Label htmlFor="wm-text">Watermark text</Label>
              <Input id="wm-text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} />
            </div>
          )}

          {readyFile && showRotationInput && (
            <fieldset className="mt-6">
              <legend className="mb-2 text-sm font-medium">Rotate by</legend>
              <div className="flex gap-2">
                {[90, 180, 270].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setRotation(deg as 90 | 180 | 270)}
                    className={`focus-ring rounded border px-3 py-1.5 text-sm ${
                      rotation === deg ? "border-signal bg-signal/10 text-signal" : "border-border text-muted"
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {readyFile && showPasswordInput && (
            <div className="mt-6 max-w-xs space-y-1.5">
              <Label htmlFor="pw">{tool.slug === "protect-pdf" ? "Set a password" : "Current password"}</Label>
              <Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          )}

          <div className="tool-action mt-8 flex justify-end">
            <Button
              disabled={!canRunTool || (showPasswordInput && !password.trim()) || (showSplitOptions && (!splitInputValid || removesEveryPage))}
              onClick={() => processFileIds.length > 0 && process(processFileIds, buildSettings())}
            >
              {tool.slug === "split-pdf" ? <>Run Split PDF <span aria-hidden="true">→</span></> : showConversionOptions ? <>Convert to {convertLabel} <span aria-hidden="true">→</span></> : <>Run {tool.name} <span aria-hidden="true">→</span></>}
            </Button>
          </div>
        </>
      )}
    </ToolLayout>
  );
}
