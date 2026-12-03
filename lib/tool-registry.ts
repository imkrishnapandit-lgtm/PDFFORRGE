import { Tool } from "@/types";

export const TOOLS: Tool[] = [
  { slug: "merge-pdf", name: "Merge PDF", description: "Combine multiple PDFs into one, in any order.", category: "pdf", tier: "free", icon: "Layers" },
  { slug: "split-pdf", name: "Split PDF", description: "Pull specific pages out into new documents.", category: "pdf", tier: "free", icon: "Scissors" },
  { slug: "compress-pdf", name: "Compress PDF", description: "Shrink file size while keeping quality readable.", category: "pdf", tier: "free", icon: "Shrink" },
  { slug: "rotate-pdf", name: "Rotate PDF", description: "Fix sideways or upside-down pages.", category: "pdf", tier: "free", icon: "RotateCw" },
  { slug: "delete-pages", name: "Delete Pages", description: "Remove pages you don't need.", category: "pdf", tier: "free", icon: "Trash2" },
  { slug: "extract-pages", name: "Extract Pages", description: "Save a page range as its own file.", category: "pdf", tier: "free", icon: "FileOutput" },
  { slug: "reorder-pages", name: "Reorder Pages", description: "Drag pages into the order you need.", category: "pdf", tier: "free", icon: "ArrowUpDown" },
  { slug: "crop-pdf", name: "Crop PDF", description: "Trim margins or unwanted content.", category: "edit", tier: "free", icon: "Crop" },
  { slug: "watermark-pdf", name: "Watermark PDF", description: "Stamp text or a logo across every page.", category: "edit", tier: "free", icon: "Stamp" },
  { slug: "page-numbers", name: "Page Numbers", description: "Add numbering in the position you choose.", category: "edit", tier: "free", icon: "Hash" },
  { slug: "redact-pdf", name: "Redact PDF", description: "Hide sensitive information before sharing.", category: "edit", tier: "free", icon: "Eraser" },
  { slug: "protect-pdf", name: "Protect PDF", description: "Add a password before you share it.", category: "security", tier: "premium", icon: "Lock" },
  { slug: "unlock-pdf", name: "Unlock PDF", description: "Remove a password you already know.", category: "security", tier: "free", icon: "Unlock" },
  { slug: "pdf-to-jpg", name: "PDF to JPG", description: "Export every page as a JPG image.", category: "convert", tier: "free", icon: "Image" },
  { slug: "jpg-to-pdf", name: "JPG to PDF", description: "Turn photos into a single PDF.", category: "convert", tier: "free", icon: "FileImage" },
  { slug: "pdf-to-png", name: "PDF to PNG", description: "Export pages as transparent-ready PNGs.", category: "convert", tier: "free", icon: "Image" },
  { slug: "png-to-pdf", name: "PNG to PDF", description: "Turn PNGs into a single PDF.", category: "convert", tier: "free", icon: "FileImage" },
  { slug: "pdf-to-word", name: "PDF to Word", description: "Convert to an editable .docx file.", category: "convert", tier: "premium", icon: "FileText" },
  { slug: "word-to-pdf", name: "Word to PDF", description: "Convert .docx documents to PDF.", category: "convert", tier: "free", icon: "FileText" },
  { slug: "pdf-to-excel", name: "PDF to Excel", description: "Pull tables into an editable spreadsheet.", category: "convert", tier: "premium", icon: "Sheet" },
  { slug: "excel-to-pdf", name: "Excel to PDF", description: "Convert spreadsheets to PDF.", category: "convert", tier: "free", icon: "Sheet" },
  { slug: "pdf-to-ppt", name: "PDF to PPT", description: "Convert to an editable slide deck.", category: "convert", tier: "premium", icon: "Presentation" },
  { slug: "ppt-to-pdf", name: "PPT to PDF", description: "Convert slide decks to PDF.", category: "convert", tier: "free", icon: "Presentation" },
  { slug: "ocr-pdf", name: "OCR PDF", description: "Make scanned pages searchable and selectable.", category: "ocr", tier: "premium", icon: "ScanText" },
  { slug: "sign-pdf", name: "Sign PDF", description: "Draw, type, or upload a signature.", category: "sign", tier: "free", icon: "PenTool" },
];

export const CATEGORIES: { value: Tool["category"]; label: string }[] = [
  { value: "pdf", label: "PDF" },
  { value: "convert", label: "Convert" },
  { value: "edit", label: "Edit" },
  { value: "ocr", label: "OCR" },
  { value: "security", label: "Security" },
  { value: "sign", label: "Sign" },
  { value: "image", label: "Image" },
  { value: "ai", label: "AI" },
];

export const POPULAR_SLUGS = ["merge-pdf", "compress-pdf", "split-pdf", "pdf-to-word", "sign-pdf", "ocr-pdf"];

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
