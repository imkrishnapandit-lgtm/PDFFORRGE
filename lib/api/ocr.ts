import { mockDelay } from "./client";
import { apiFetch } from "./client";

// No backend route exists yet for this feature (see README "What's real
// vs. still stubbed"). Stays mock regardless of NEXT_PUBLIC_API_MODE until
// a matching app/api/* route is built — delete this line and the mock
// branches below once it is.
const NOT_YET_IMPLEMENTED = true;

export interface OcrSettings {
  language: string;
  pageRange: string;
  deskew: boolean;
  autoRotate: boolean;
  enhanceScan: boolean;
}

export interface OcrResult {
  extractedText: string;
  searchablePdfFileId: string;
}

export async function runOcr(fileId: string, settings: OcrSettings): Promise<OcrResult> {
  if (NOT_YET_IMPLEMENTED) {
    await mockDelay(1200);
    return {
      extractedText:
        "Mock OCR output. Replace lib/api/ocr.ts with a real OCR engine call (e.g. Tesseract service or cloud OCR API) to extract real text.",
      searchablePdfFileId: "mock_result",
    };
  }
  return apiFetch<OcrResult>("/api/ocr", { method: "POST", body: JSON.stringify({ fileId, settings }) });
}
