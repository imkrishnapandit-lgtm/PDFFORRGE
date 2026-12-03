// Shared domain types. Kept dependency-free so both the mock adapters and
// the future real API client can import them without pulling in React.

export type ID = string;

export type FileStatus =
  | "idle"
  | "dragging"
  | "uploading"
  | "uploaded"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

export interface ManagedFile {
  id: ID;
  name: string;
  sizeBytes: number;
  mimeType: string;
  status: FileStatus;
  progress: number; // 0-100
  errorMessage?: string;
  pageCount?: number;
  createdAt: string; // ISO date
  /** Local object URL for client-side preview only. Never sent to a server. */
  previewUrl?: string;
}

export type ToolCategory =
  | "pdf"
  | "convert"
  | "edit"
  | "ocr"
  | "security"
  | "sign"
  | "image"
  | "ai";

export interface Tool {
  slug: string;
  name: string;
  description: string;
  category: ToolCategory;
  tier: "free" | "premium";
  icon: string; // lucide-react icon name
}

export type JobStatus = "queued" | "running" | "succeeded" | "failed" | "cancelled";

export interface ProcessingJob {
  id: ID;
  toolSlug: string;
  status: JobStatus;
  progress: number;
  inputFileIds: ID[];
  resultFileId?: ID;
  errorMessage?: string;
  createdAt: string;
  completedAt?: string;
}

export interface PDFPage {
  index: number;
  rotationDeg: 0 | 90 | 180 | 270;
  selected: boolean;
  thumbnailUrl?: string;
}

export interface User {
  id: ID;
  name: string;
  email: string;
  avatarUrl?: string;
  plan: "free" | "pro" | "business";
  role: "user" | "admin";
  createdAt: string;
}

export type AIMessageRole = "user" | "assistant";

export interface AISource {
  page: number;
  snippet: string;
}

export interface AIMessage {
  id: ID;
  role: AIMessageRole;
  content: string;
  sources?: AISource[];
  createdAt: string;
  status: "pending" | "streaming" | "complete" | "error";
}

export interface AIConversation {
  id: ID;
  fileId: ID;
  messages: AIMessage[];
}

export interface ShareLink {
  id: ID;
  fileId: ID;
  url: string;
  expiresAt?: string;
  passwordProtected: boolean;
  allowDownload: boolean;
  createdAt: string;
}

export interface ApiKey {
  id: ID;
  name: string;
  keyPreview: string; // last 4 chars only, secret shown once at creation
  createdAt: string;
  lastUsedAt?: string;
  status: "active" | "revoked";
}

export interface Subscription {
  plan: "free" | "pro" | "business";
  status: "active" | "past_due" | "canceled";
  renewsAt?: string;
}

// Discriminated union for tool settings — extend per tool as needed.
export type ToolSettings =
  | { kind: "merge"; order: ID[] }
  | { kind: "split"; ranges: string; mode?: "range" | "every-n" | "extract"; everyN?: number }
  | { kind: "delete"; ranges: string }
  | { kind: "compress"; level: "low" | "medium" | "high" }
  | { kind: "rotate"; degrees: 90 | 180 | 270 }
  | { kind: "watermark"; text: string; opacity: number }
  | { kind: "ocr"; language: string; deskew: boolean; enhanceScan: boolean }
  | { kind: "protect"; password: string }
  | { kind: "sign"; signatureDataUrl: string }
  | { kind: "convert"; targetFormat: string; keepFormatting?: boolean; ocrIfRequired?: boolean };

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };
