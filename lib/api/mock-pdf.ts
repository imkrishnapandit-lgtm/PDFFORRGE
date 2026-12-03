import { PDFDocument, degrees, rgb, StandardFonts } from "pdf-lib";
import { ToolSettings } from "@/types";
import { getMockFile, hydrateMockFiles, storeMockFile } from "./mock-file-store";

function getIndices(spec: string, pageCount: number): number[] {
  const selected = new Set<number>();
  for (const part of spec.split(",").map((value) => value.trim()).filter(Boolean)) {
    const match = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!match) throw new Error("Enter pages as numbers or ranges, such as 1, 3-5.");
    const first = Number(match[1]);
    const last = match[2] ? Number(match[2]) : first;
    if (first < 1 || last < first || last > pageCount) throw new Error(`Page ranges must be between 1 and ${pageCount}.`);
    for (let page = first; page <= last; page++) selected.add(page - 1);
  }
  if (!selected.size) throw new Error("Enter at least one page or page range.");
  return [...selected].sort((a, b) => a - b);
}

function getRangeGroups(spec: string, pageCount: number): number[][] {
  const groups = spec.split(",").map((value) => value.trim()).filter(Boolean).map((part) => {
    const match = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!match) throw new Error("Enter page ranges like 1-5, 6-10.");
    const first = Number(match[1]);
    const last = match[2] ? Number(match[2]) : first;
    if (first < 1 || last < first || last > pageCount) throw new Error(`Page ranges must be between 1 and ${pageCount}.`);
    return Array.from({ length: last - first + 1 }, (_, index) => first + index - 1);
  });
  if (!groups.length) throw new Error("Enter at least one page range.");
  return groups;
}

async function renderPdfToImages(bytes: Uint8Array, format: "jpg" | "png", baseName: string, onProgress?: (progress: number) => void): Promise<Uint8Array> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const documentTask = pdfjs.getDocument({ data: bytes });
  const pdf = await documentTask.promise;
  const files: Array<{ name: string; bytes: Uint8Array }> = [];
  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Your browser couldn't create an image for this PDF page.");
      await page.render({ canvasContext: context, viewport }).promise;
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Couldn't export a rendered page.")), format === "jpg" ? "image/jpeg" : "image/png", 0.9);
      });
      files.push({ name: `${baseName}-page-${pageNumber}.${format}`, bytes: new Uint8Array(await blob.arrayBuffer()) });
      onProgress?.(Math.round((pageNumber / pdf.numPages) * 100));
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
    }
  } finally {
    await pdf.destroy();
  }
  return zipFiles(files);
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function zipFiles(files: Array<{ name: string; bytes: Uint8Array }>): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.name);
    const crc = crc32(file.bytes);
    const local = new Uint8Array(30);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, file.bytes.length, true);
    localView.setUint32(22, file.bytes.length, true);
    localView.setUint16(26, name.length, true);
    localParts.push(local, name, file.bytes);

    const central = new Uint8Array(46);
    const centralView = new DataView(central.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint32(16, crc, true);
    centralView.setUint32(20, file.bytes.length, true);
    centralView.setUint32(24, file.bytes.length, true);
    centralView.setUint16(28, name.length, true);
    centralView.setUint32(42, offset, true);
    centralParts.push(central, name);
    offset += local.length + name.length + file.bytes.length;
  }
  const centralLength = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, centralLength, true);
  endView.setUint32(16, offset, true);
  const parts = [...localParts, ...centralParts, end];
  const totalLength = parts.reduce((sum, part) => sum + part.length, 0);
  const result = new Uint8Array(totalLength);
  let cursor = 0;
  for (const part of parts) { result.set(part, cursor); cursor += part.length; }
  return result;
}

function outputName(inputName: string, toolSlug: string): string {
  const base = inputName.replace(/\.pdf$/i, "");
  return `${base}-${toolSlug}.pdf`;
}

export async function runMockPdfTool(toolSlug: string, fileIds: string[], settings: ToolSettings, onProgress?: (progress: number) => void): Promise<string> {
  await hydrateMockFiles();
  const sources = fileIds.map((id) => getMockFile(id));
  if (sources.some((source) => !source)) throw new Error("The uploaded file is no longer available. Upload it again to continue.");
  const validSources = sources as NonNullable<(typeof sources)[number]>[];
  const inputBytes = async (index = 0) => new Uint8Array(await validSources[index]!.blob.arrayBuffer());
  let output: Uint8Array;
  let name: string;
  let mimeType = "application/pdf";

  if (toolSlug === "merge-pdf") {
    const merged = await PDFDocument.create();
    for (const source of validSources) {
      const document = await PDFDocument.load(new Uint8Array(await source.blob.arrayBuffer()));
      const pages = await merged.copyPages(document, document.getPageIndices());
      pages.forEach((page) => merged.addPage(page));
    }
    output = await merged.save();
    name = "Merged_Document.pdf";
  } else if (toolSlug === "jpg-to-pdf" || toolSlug === "png-to-pdf") {
    const document = await PDFDocument.create();
    for (const source of validSources) {
      const bytes = new Uint8Array(await source.blob.arrayBuffer());
      const image = source.mimeType === "image/png" || /\.png$/i.test(source.name)
        ? await document.embedPng(bytes)
        : await document.embedJpg(bytes);
      const page = document.addPage([image.width, image.height]);
      page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
      onProgress?.(Math.round(((validSources.indexOf(source) + 1) / validSources.length) * 100));
    }
    output = await document.save();
    name = "Images_to_PDF.pdf";
  } else if (toolSlug === "pdf-to-jpg" || toolSlug === "pdf-to-png") {
    const base = validSources[0]!.name.replace(/\.pdf$/i, "");
    const format = toolSlug === "pdf-to-jpg" ? "jpg" : "png";
    output = await renderPdfToImages(await inputBytes(), format, base, onProgress);
    name = `${base}-images.zip`;
    mimeType = "application/zip";
  } else if (toolSlug === "split-pdf" || toolSlug === "extract-pages") {
    const bytes = await inputBytes();
    const source = await PDFDocument.load(bytes);
    if (toolSlug === "split-pdf" && settings.kind === "split" && settings.mode === "every-n") {
      const size = Number(settings.everyN);
      if (!Number.isInteger(size) || size < 1 || size > 500) throw new Error("Pages per file must be between 1 and 500.");
      const files: Array<{ name: string; bytes: Uint8Array }> = [];
      const base = validSources[0]!.name.replace(/\.pdf$/i, "");
      for (let start = 0, part = 1; start < source.getPageCount(); start += size, part++) {
        const document = await PDFDocument.create();
        const indices = Array.from({ length: Math.min(size, source.getPageCount() - start) }, (_, index) => start + index);
        const pages = await document.copyPages(source, indices);
        pages.forEach((page) => document.addPage(page));
        files.push({ name: `${base}-part-${part}.pdf`, bytes: await document.save() });
      }
      output = zipFiles(files);
      name = `${base}-split-files.zip`;
      mimeType = "application/zip";
    } else if (toolSlug === "split-pdf" && settings.kind === "split" && settings.mode !== "extract") {
      const groups = getRangeGroups(settings.ranges, source.getPageCount());
      const base = validSources[0]!.name.replace(/\.pdf$/i, "");
      const files: Array<{ name: string; bytes: Uint8Array }> = [];
      for (let index = 0; index < groups.length; index++) {
        const document = await PDFDocument.create();
        const pages = await document.copyPages(source, groups[index]!);
        pages.forEach((page) => document.addPage(page));
        files.push({ name: `${base}-range-${index + 1}.pdf`, bytes: await document.save() });
      }
      output = zipFiles(files);
      name = `${base}-split-files.zip`;
      mimeType = "application/zip";
    } else {
      if (settings.kind !== "split") throw new Error("Choose a split method to continue.");
      const indices = getIndices(settings.ranges, source.getPageCount());
      const document = await PDFDocument.create();
      const pages = await document.copyPages(source, indices);
      pages.forEach((page) => document.addPage(page));
      output = await document.save();
      name = outputName(validSources[0]!.name, toolSlug);
    }
  } else if (toolSlug === "compress-pdf") {
    const document = await PDFDocument.load(await inputBytes());
    const level = settings.kind === "compress" ? settings.level : "medium";
    output = await document.save({ useObjectStreams: level !== "low" });
    name = outputName(validSources[0]!.name, toolSlug);
  } else if (toolSlug === "sign-pdf") {
    if (settings.kind !== "sign") throw new Error("Add a signature before continuing.");
    const match = settings.signatureDataUrl.match(/^data:image\/(png|jpeg);base64,([\s\S]+)$/);
    if (!match) throw new Error("Signature must be a PNG or JPEG image.");
    const imageBytes = Uint8Array.from(atob(match[2]!), (char) => char.charCodeAt(0));
    const document = await PDFDocument.load(await inputBytes());
    const image = match[1] === "png" ? await document.embedPng(imageBytes) : await document.embedJpg(imageBytes);
    const width = Math.min(180, image.width);
    document.getPage(0).drawImage(image, { x: 48, y: 48, width, height: width * image.height / image.width });
    output = await document.save();
    name = "Signed_Document.pdf";
  } else if (toolSlug === "rotate-pdf") {
    const document = await PDFDocument.load(await inputBytes());
    const angle = settings.kind === "rotate" ? settings.degrees : 90;
    for (const page of document.getPages()) page.setRotation(degrees((page.getRotation().angle + angle) % 360));
    output = await document.save();
    name = outputName(validSources[0]!.name, toolSlug);
  } else if (toolSlug === "watermark-pdf") {
    const document = await PDFDocument.load(await inputBytes());
    const font = await document.embedFont(StandardFonts.Helvetica);
    const text = settings.kind === "watermark" ? settings.text : "CONFIDENTIAL";
    for (const page of document.getPages()) {
      const { width, height } = page.getSize();
      page.drawText(text, { x: width * .12, y: height * .48, size: 34, font, color: rgb(.55, .58, .62), opacity: .35, rotate: degrees(-35) });
    }
    output = await document.save();
    name = outputName(validSources[0]!.name, toolSlug);
  } else {
    throw new Error(`${toolSlug.replaceAll("-", " ")} needs a connected conversion service and is unavailable in demo mode.`);
  }

  const id = storeMockFile(name, new Blob([output.slice().buffer], { type: mimeType }), mimeType);
  return id;
}
