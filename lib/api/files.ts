import { ManagedFile } from "@/types";
import { USE_MOCK, mockDelay, apiFetch } from "./client";
import { hydrateMockFiles, listMockFiles, removeMockFile, storeMockFile } from "./mock-file-store";

export interface UploadFileOptions {
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

async function mockUploadFile(
  file: File,
  opts?: UploadFileOptions
): Promise<ManagedFile> {
  const steps = 10;
  for (let i = 1; i <= steps; i++) {
    if (opts?.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    await mockDelay(80);
    opts?.onProgress?.(Math.round((i / steps) * 100));
  }
  const id = storeMockFile(file.name, file, file.type || "application/pdf");
  return {
    id,
    name: file.name,
    sizeBytes: file.size,
    mimeType: file.type || "application/pdf",
    status: "uploaded",
    progress: 100,
    pageCount: file.type === "application/pdf" ? Math.max(1, Math.round(file.size / 45000)) : undefined,
    createdAt: new Date().toISOString(),
    previewUrl: URL.createObjectURL(file),
  };
}

function xhrUploadFile(file: File, opts?: UploadFileOptions): Promise<ManagedFile> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.timeout = 5 * 60 * 1000;
    const formData = new FormData();
    formData.append("file", file);

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) opts?.onProgress?.(Math.round((e.loaded / e.total) * 100));
    });
    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText) as ManagedFile);
        } catch {
          reject(new Error("Couldn't parse upload response."));
        }
      } else {
        try {
          const body = JSON.parse(xhr.responseText);
          reject(new Error(body.message ?? "Upload failed."));
        } catch {
          reject(new Error("Upload failed."));
        }
      }
    });
    xhr.addEventListener("error", () => reject(new Error("Network error while uploading. Check your connection and forwarded port, then try again.")));
    xhr.addEventListener("timeout", () => reject(new Error("Upload timed out. Try a smaller file or a faster connection.")));
    xhr.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
    opts?.signal?.addEventListener("abort", () => xhr.abort());

    xhr.open("POST", "/api/files");
    xhr.send(formData);
  });
}

export async function uploadFile(
  file: File,
  opts?: UploadFileOptions
): Promise<ManagedFile> {
  if (USE_MOCK) return mockUploadFile(file, opts);
  return xhrUploadFile(file, opts);
}

export async function deleteFile(fileId: string): Promise<void> {
  if (USE_MOCK) { await mockDelay(150); removeMockFile(fileId); return; }
  return apiFetch<void>(`/api/files/${fileId}`, { method: "DELETE" });
}

export async function listFiles(): Promise<ManagedFile[]> {
  if (USE_MOCK) {
    await mockDelay(300);
    await hydrateMockFiles();
    return listMockFiles();
  }
  return apiFetch<ManagedFile[]>("/api/files");
}
