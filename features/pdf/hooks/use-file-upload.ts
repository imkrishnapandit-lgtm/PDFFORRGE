"use client";
import { useCallback, useRef, useState } from "react";
import { ManagedFile } from "@/types";
import { uploadFile, deleteFile } from "@/lib/api/files";

export interface UseFileUploadOptions {
  accept?: string[]; // e.g. ["application/pdf"]
  maxSizeBytes?: number;
  multiple?: boolean;
}

export function useFileUpload(options: UseFileUploadOptions = {}) {
  const { accept, maxSizeBytes = 100 * 1024 * 1024, multiple = true } = options;
  const [files, setFiles] = useState<ManagedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const abortControllers = useRef<Map<string, AbortController>>(new Map());
  const sourceFiles = useRef<Map<string, File>>(new Map());

  const validate = useCallback(
    (file: File): string | null => {
      const mimeType = file.type.toLowerCase();
      const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
      if (accept && accept.length > 0 && !accept.some((type) => {
        const accepted = type.toLowerCase();
        return accepted === mimeType || accepted === extension || (accepted.endsWith("/*") && mimeType.startsWith(accepted.slice(0, -1)));
      })) {
        return `${file.name} isn't a supported file type.`;
      }
      if (file.size > maxSizeBytes) {
        return `${file.name} is over the ${Math.round(maxSizeBytes / (1024 * 1024))} MB limit.`;
      }
      return null;
    },
    [accept, maxSizeBytes]
  );

  const addFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const incoming = Array.from(fileList).slice(0, multiple ? undefined : 1);
      for (const file of incoming) {
        const validationError = validate(file);
        const tempId = `temp_${Math.random().toString(36).slice(2)}`;
        const placeholder: ManagedFile = {
          id: tempId,
          name: file.name,
          sizeBytes: file.size,
          mimeType: file.type,
          status: validationError ? "failed" : "uploading",
          progress: 0,
          errorMessage: validationError ?? undefined,
          createdAt: new Date().toISOString(),
        };
        setFiles((prev) => (multiple ? [...prev, placeholder] : [placeholder]));
        if (validationError) continue;

        const controller = new AbortController();
        abortControllers.current.set(tempId, controller);
        sourceFiles.current.set(tempId, file);
        try {
          const uploaded = await uploadFile(file, {
            signal: controller.signal,
            onProgress: (percent) =>
              setFiles((prev) => prev.map((f) => (f.id === tempId ? { ...f, progress: percent } : f))),
          });
          setFiles((prev) => prev.map((f) => (f.id === tempId ? { ...uploaded, id: uploaded.id } : f)));
          sourceFiles.current.delete(tempId);
        } catch (err) {
          const cancelled = err instanceof DOMException && err.name === "AbortError";
          if (cancelled) sourceFiles.current.delete(tempId);
          setFiles((prev) =>
            prev.map((f) =>
              f.id === tempId
                ? { ...f, status: cancelled ? "cancelled" : "failed", errorMessage: cancelled ? undefined : err instanceof Error ? err.message : "Upload failed. Try again." }
                : f
            )
          );
        } finally {
          abortControllers.current.delete(tempId);
        }
      }
    },
    [multiple, validate]
  );

  const cancelUpload = useCallback((id: string) => {
    abortControllers.current.get(id)?.abort();
    sourceFiles.current.delete(id);
  }, []);

  const removeFile = useCallback(async (id: string) => {
    abortControllers.current.get(id)?.abort();
    abortControllers.current.delete(id);
    sourceFiles.current.delete(id);
    setFiles((prev) => prev.filter((f) => f.id !== id));
    if (!id.startsWith("temp_")) {
      try {
        await deleteFile(id);
      } catch {
        // Non-fatal: file already removed from local list.
      }
    }
  }, []);

  const retryFile = useCallback((id: string) => {
    const file = sourceFiles.current.get(id);
    sourceFiles.current.delete(id);
    setFiles((prev) => prev.filter((f) => f.id !== id));
    if (file) void addFiles([file]);
  }, [addFiles]);

  const reorderFiles = useCallback((sourceId: string, targetId: string) => {
    setFiles((prev) => {
      const sourceIndex = prev.findIndex((file) => file.id === sourceId);
      const targetIndex = prev.findIndex((file) => file.id === targetId);
      if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return prev;
      const next = [...prev];
      const [moved] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, moved!);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    for (const controller of abortControllers.current.values()) controller.abort();
    abortControllers.current.clear();
    sourceFiles.current.clear();
    setFiles([]);
  }, []);

  return { files, isDragging, setIsDragging, addFiles, removeFile, cancelUpload, retryFile, reorderFiles, clear };
}
