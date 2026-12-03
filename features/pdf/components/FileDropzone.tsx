"use client";
import { useId, useState } from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FileDropzoneProps {
  onFilesSelected: (files: FileList) => void;
  accept?: string;
  multiple?: boolean;
  acceptLabel?: string;
  maxSizeLabel?: string;
  title?: string;
  className?: string;
}

/** Accessible drag and drop surface shared by the PDF tool screens. */
export function FileDropzone({
  onFilesSelected,
  accept = "application/pdf,.pdf",
  multiple = true,
  acceptLabel = "PDF files",
  maxSizeLabel = "up to 100 MB",
  title,
  className,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputId = useId();

  return (
    <label
      htmlFor={inputId}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files.length) onFilesSelected(e.dataTransfer.files);
      }}
      className={cn(
        "upload-dropzone group relative isolate block cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed p-6 transition-colors sm:p-8",
        isDragging && "is-dragging",
        className
      )}
    >
      <div className="relative space-y-4 text-center sm:space-y-5">
        <div className="upload-symbol mx-auto flex h-14 w-14 items-center justify-center rounded-full sm:h-16 sm:w-16">
          <UploadCloud className={cn("h-7 w-7 transition-transform sm:h-8 sm:w-8", isDragging && "scale-110")} />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground sm:text-base">
            {isDragging ? "Drop them here" : title ?? (multiple ? "Select PDF files" : "Select PDF file")}
          </p>
          <p className="text-sm text-muted">Click to upload or drag and drop</p>
          <p className="text-xs text-muted">Supports {acceptLabel} · {maxSizeLabel}</p>
        </div>
      </div>

      <input
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        aria-label={`Upload ${acceptLabel}`}
        onChange={(e) => {
          if (e.target.files?.length) onFilesSelected(e.target.files);
          e.target.value = "";
        }}
      />
    </label>
  );
}
