import "server-only";
import { PDFDocument, degrees, rgb, StandardFonts } from "pdf-lib";
import { encryptPdf, decryptPdf } from "./qpdf.service";

function zipCrc32(bytes: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function zipStoredFiles(files: Array<{ name: string; bytes: Buffer }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;
  for (const file of files) {
    const name = Buffer.from(file.name, "utf8");
    const crc = zipCrc32(file.bytes);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(file.bytes.length, 18);
    local.writeUInt32LE(file.bytes.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, name, file.bytes);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(file.bytes.length, 20);
    central.writeUInt32LE(file.bytes.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, name);
    offset += local.length + name.length + file.bytes.length;
  }
  const centralDirectory = Buffer.concat(centralParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...localParts, centralDirectory, end]);
}

export async function splitEveryNPagesToZip(bytes: Buffer, chunkSize: number, baseName: string): Promise<Buffer> {
  if (!Number.isInteger(chunkSize) || chunkSize < 1 || chunkSize > 500) throw new Error("Pages per file must be between 1 and 500.");
  const source = await PDFDocument.load(bytes);
  const count = source.getPageCount();
  const files: Array<{ name: string; bytes: Buffer }> = [];
  for (let start = 0, part = 1; start < count; start += chunkSize, part++) {
    const output = await PDFDocument.create();
    const indices = Array.from({ length: Math.min(chunkSize, count - start) }, (_, index) => start + index);
    const pages = await output.copyPages(source, indices);
    pages.forEach((page) => output.addPage(page));
    files.push({ name: `${baseName}-part-${part}.pdf`, bytes: Buffer.from(await output.save()) });
  }
  return zipStoredFiles(files);
}

export async function splitPageRangesToZip(bytes: Buffer, rangeSpec: string, baseName: string): Promise<Buffer> {
  const source = await PDFDocument.load(bytes);
  const groups = rangeSpec.split(",").map((value) => value.trim()).filter(Boolean).map((part) => {
    const match = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!match) throw new Error("Enter page ranges like 1-5, 6-10.");
    const first = Number(match[1]);
    const last = match[2] ? Number(match[2]) : first;
    if (first < 1 || last < first || last > source.getPageCount()) {
      throw new Error(`Page ranges must be between 1 and ${source.getPageCount()}.`);
    }
    return Array.from({ length: last - first + 1 }, (_, index) => first + index - 1);
  });
  if (!groups.length) throw new Error("Enter at least one page range.");
  const files: Array<{ name: string; bytes: Buffer }> = [];
  for (let index = 0; index < groups.length; index++) {
    const output = await PDFDocument.create();
    const pages = await output.copyPages(source, groups[index]!);
    pages.forEach((page) => output.addPage(page));
    files.push({ name: `${baseName}-range-${index + 1}.pdf`, bytes: Buffer.from(await output.save()) });
  }
  return zipStoredFiles(files);
}

export async function getPageCount(bytes: Buffer): Promise<number> {
  const doc = await PDFDocument.load(bytes);
  return doc.getPageCount();
}

export async function mergePdfs(buffers: Buffer[]): Promise<Buffer> {
  const merged = await PDFDocument.create();
  for (const buf of buffers) {
    const doc = await PDFDocument.load(buf);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
  }
  return Buffer.from(await merged.save());
}

export async function signPdf(bytes: Buffer, signatureDataUrl: string): Promise<Buffer> {
  const match = signatureDataUrl.match(/^data:image\/(png|jpeg);base64,([\s\S]+)$/);
  if (!match) throw new Error("Signature must be a PNG or JPEG image.");
  const imageBytes = Buffer.from(match[2]!, "base64");
  const doc = await PDFDocument.load(bytes);
  const image = match[1] === "png" ? await doc.embedPng(imageBytes) : await doc.embedJpg(imageBytes);
  const width = Math.min(180, image.width);
  const height = width * image.height / image.width;
  const page = doc.getPage(0);
  page.drawImage(image, { x: 48, y: 48, width, height });
  return Buffer.from(await doc.save());
}

/** rangeSpec like "1-3,5,8-10" (1-indexed, inclusive). */
export function parsePageRange(rangeSpec: string, pageCount: number): number[] {
  const indices = new Set<number>();
  const parts = rangeSpec.split(",").map((s) => s.trim()).filter(Boolean);
  if (!parts.length) throw new Error("Enter pages or ranges, such as 1, 3-5.");
  for (const part of parts) {
    const match = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!match) throw new Error("Enter pages as numbers or ranges, such as 1, 3-5.");
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end < start || end > pageCount) {
      throw new Error(`Page ranges must be between 1 and ${pageCount}.`);
    }
    for (let i = start; i <= end; i++) {
      indices.add(i - 1);
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

export async function extractPages(bytes: Buffer, rangeSpec: string): Promise<Buffer> {
  const src = await PDFDocument.load(bytes);
  const indices = parsePageRange(rangeSpec, src.getPageCount());
  if (indices.length === 0) throw new Error("Page range matched no pages.");
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, indices);
  pages.forEach((p) => out.addPage(p));
  return Buffer.from(await out.save());
}

export async function deletePages(bytes: Buffer, rangeSpec: string): Promise<Buffer> {
  const src = await PDFDocument.load(bytes);
  const toRemove = new Set(parsePageRange(rangeSpec, src.getPageCount()));
  const keepIndices = src.getPageIndices().filter((i) => !toRemove.has(i));
  if (keepIndices.length === 0) throw new Error("That would delete every page.");
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, keepIndices);
  pages.forEach((p) => out.addPage(p));
  return Buffer.from(await out.save());
}

export async function rotatePages(bytes: Buffer, degreesToRotate: 90 | 180 | 270, rangeSpec?: string): Promise<Buffer> {
  const doc = await PDFDocument.load(bytes);
  const targetIndices = rangeSpec
    ? new Set(parsePageRange(rangeSpec, doc.getPageCount()))
    : new Set(doc.getPageIndices());
  doc.getPages().forEach((page, i) => {
    if (!targetIndices.has(i)) return;
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + degreesToRotate) % 360));
  });
  return Buffer.from(await doc.save());
}

export async function watermarkPdf(bytes: Buffer, text: string, opacity = 0.35): Promise<Buffer> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontSize = 48;

  doc.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    page.drawText(text, {
      x: width / 2 - textWidth / 2,
      y: height / 2,
      size: fontSize,
      font,
      color: rgb(0.5, 0.5, 0.5),
      opacity,
      rotate: degrees(-35),
    });
  });
  return Buffer.from(await doc.save());
}

export async function addPageNumbers(bytes: Buffer): Promise<Buffer> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.getPages().forEach((page, i) => {
    const { width } = page.getSize();
    const label = `${i + 1} / ${doc.getPageCount()}`;
    const textWidth = font.widthOfTextAtSize(label, 10);
    page.drawText(label, { x: width / 2 - textWidth / 2, y: 24, size: 10, font, color: rgb(0.35, 0.35, 0.35) });
  });
  return Buffer.from(await doc.save());
}

export async function protectPdf(bytes: Buffer, password: string): Promise<Buffer> {
  return encryptPdf(bytes, password);
}

export async function unlockPdf(bytes: Buffer, password: string): Promise<Buffer> {
  return decryptPdf(bytes, password);
}

/**
 * pdf-lib doesn't do image recompression, so this is a best-effort
 * "compress" — it strips unused objects and re-saves with object streams,
 * which shrinks some PDFs (especially ones re-saved by other tools) but
 * won't meaningfully shrink an image-heavy scanned PDF. Real compression
 * needs Ghostscript or a dedicated image-recompression pass.
 */
export async function compressPdf(bytes: Buffer): Promise<Buffer> {
  const doc = await PDFDocument.load(bytes);
  return Buffer.from(await doc.save({ useObjectStreams: true }));
}
