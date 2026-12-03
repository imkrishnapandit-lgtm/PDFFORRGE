import { ProcessingJob, ToolSettings } from "@/types";
import { USE_MOCK, mockDelay, mockId, apiFetch } from "./client";
import { runMockPdfTool } from "./mock-pdf";
import { getMockFile, removeMockFile, storeMockFile } from "./mock-file-store";
import { uploadFile } from "./files";

export interface RunToolOptions {
  onProgress?: (percent: number) => void;
}

const BROWSER_CONVERSION_TOOLS = new Set(["pdf-to-jpg", "pdf-to-png", "jpg-to-pdf", "png-to-pdf"]);

async function runBrowserConversion(
  toolSlug: string,
  fileIds: string[],
  settings: ToolSettings,
  opts?: RunToolOptions
): Promise<ProcessingJob> {
  const temporaryIds: string[] = [];
  try {
    const localIds: string[] = [];
    for (let index = 0; index < fileIds.length; index++) {
      const fileId = fileIds[index]!;
      const response = await fetch(`/api/files/${encodeURIComponent(fileId)}/raw`, { credentials: "same-origin" });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message ?? "Couldn't load the uploaded file for conversion.");
      }
      const blob = await response.blob();
      const contentType = response.headers.get("content-type") ?? blob.type ?? "application/octet-stream";
      const disposition = response.headers.get("content-disposition") ?? "";
      const match = disposition.match(/filename="?([^";]+)"?/i);
      const extension = contentType.includes("png") ? ".png" : contentType.includes("jpeg") ? ".jpg" : ".pdf";
      const name = match?.[1] ?? `PDFForge-source-${index + 1}${extension}`;
      const localId = storeMockFile(name, blob, contentType);
      localIds.push(localId);
      temporaryIds.push(localId);
      opts?.onProgress?.(Math.round(((index + 1) / (fileIds.length + 1)) * 20));
    }

    opts?.onProgress?.(20);
    const outputId = await runMockPdfTool(toolSlug, localIds, settings, (progress) => {
      opts?.onProgress?.(20 + Math.round(progress * 0.55));
    });
    temporaryIds.push(outputId);
    const output = getMockFile(outputId);
    if (!output) throw new Error("The converted file could not be prepared for upload.");

    opts?.onProgress?.(75);
    const resultFile = new File([output.blob], output.name, { type: output.mimeType });
    const uploaded = await uploadFile(resultFile, {
      onProgress: (percent) => opts?.onProgress?.(75 + Math.round(percent * 0.25)),
    });
    return {
      id: mockId("job"),
      toolSlug,
      status: "succeeded",
      progress: 100,
      inputFileIds: fileIds,
      resultFileId: uploaded.id,
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    };
  } finally {
    temporaryIds.forEach(removeMockFile);
  }
}

/**
 * Kicks off a processing job for a given tool. The local demo adapter
 * processes supported PDF operations in the browser and stores a real
 * downloadable output for this session.
 */
export async function runTool(
  toolSlug: string,
  fileIds: string[],
  settings: ToolSettings,
  opts?: RunToolOptions
): Promise<ProcessingJob> {
  if (USE_MOCK) {
    const job: ProcessingJob = {
      id: mockId("job"),
      toolSlug,
      status: "running",
      progress: 0,
      inputFileIds: fileIds,
      createdAt: new Date().toISOString(),
    };
    const steps = 8;
    for (let i = 1; i <= steps; i++) {
      await mockDelay(120);
      job.progress = Math.round((i / steps) * 65);
      opts?.onProgress?.(job.progress);
    }
    job.resultFileId = await runMockPdfTool(toolSlug, fileIds, settings);
    job.progress = 100;
    opts?.onProgress?.(100);
    job.status = "succeeded";
    job.completedAt = new Date().toISOString();
    return job;
  }
  if (BROWSER_CONVERSION_TOOLS.has(toolSlug)) {
    return runBrowserConversion(toolSlug, fileIds, settings, opts);
  }
  // The real backend runs synchronously (no granular progress events), so
  // give the UI an indeterminate nudge rather than sitting frozen at 0%
  // for the whole request.
  opts?.onProgress?.(15);
  const job = await apiFetch<ProcessingJob>(`/api/pdf/${toolSlug}`, {
    method: "POST",
    body: JSON.stringify({ fileIds, settings }),
  });
  opts?.onProgress?.(job.progress);
  return job;
}

export async function getJob(jobId: string): Promise<ProcessingJob> {
  if (USE_MOCK) {
    await mockDelay(100);
    return {
      id: jobId,
      toolSlug: "unknown",
      status: "succeeded",
      progress: 100,
      inputFileIds: [],
      createdAt: new Date().toISOString(),
    };
  }
  return apiFetch<ProcessingJob>(`/api/jobs/${jobId}`);
}

export async function getDownloadUrl(resultFileId: string): Promise<string> {
  if (USE_MOCK) {
    await mockDelay(80);
    return `mock://file/${resultFileId}`;
  }
  const { url } = await apiFetch<{ url: string }>(`/api/files/${resultFileId}/download-url`);
  return url;
}

export function reorderPages(order: number[]): ToolSettings {
  return { kind: "merge", order: order.map(String) };
}
