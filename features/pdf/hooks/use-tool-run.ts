"use client";
import { useState, useCallback } from "react";
import { ToolSettings } from "@/types";
import { runTool, getDownloadUrl } from "@/lib/api/pdf";
import { deleteFile } from "@/lib/api/files";
import { downloadMockFile, getMockFileMetadata, MockFileMetadata, previewMockFile } from "@/lib/api/mock-file-store";
import { USE_MOCK } from "@/lib/api/client";

export type ToolPhase = "upload" | "configure" | "processing" | "success" | "error";

export function useToolRun(toolSlug: string) {
  const [phase, setPhase] = useState<ToolPhase>("upload");
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [resultFileId, setResultFileId] = useState<string | null>(null);
  const [resultFileInfo, setResultFileInfo] = useState<MockFileMetadata | null>(null);

  const process = useCallback(
    async (fileIds: string[], settings: ToolSettings) => {
      setPhase("processing");
      setProgress(0);
      setErrorMessage("");
      setResultFileId(null);
      setResultFileInfo(null);
      try {
        const job = await runTool(toolSlug, fileIds, settings, {
          onProgress: setProgress,
        });
        if (job.status === "succeeded" && job.resultFileId) {
          setResultFileId(job.resultFileId);
          setResultFileInfo(USE_MOCK ? getMockFileMetadata(job.resultFileId) ?? null : null);
          setPhase("success");
        } else {
          throw new Error(job.errorMessage ?? "Processing failed.");
        }
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : "Processing failed. Please try again.");
        setPhase("error");
      }
    },
    [toolSlug]
  );

  const download = useCallback(async () => {
    if (!resultFileId) return;
    if (USE_MOCK) { downloadMockFile(resultFileId); return; }
    const url = await getDownloadUrl(resultFileId);
    window.open(url, "_blank");
  }, [resultFileId]);

  const preview = useCallback(async () => {
    if (!resultFileId) return;
    if (USE_MOCK) { previewMockFile(resultFileId); return; }
    const url = await getDownloadUrl(resultFileId);
    window.open(url, "_blank", "noopener,noreferrer");
  }, [resultFileId]);

  const deleteResult = useCallback(async () => {
    if (resultFileId) await deleteFile(resultFileId);
    setPhase("upload");
    setProgress(0);
    setErrorMessage("");
    setResultFileId(null);
    setResultFileInfo(null);
  }, [resultFileId]);

  const reset = useCallback(() => {
    setPhase("upload");
    setProgress(0);
    setErrorMessage("");
    setResultFileId(null);
    setResultFileInfo(null);
  }, []);

  return { phase, setPhase, progress, errorMessage, resultFileId, resultFileInfo, process, download, preview, deleteResult, reset };
}
