import { describe, it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import { mergePdfs, getPageCount, extractPages, parsePageRange, rotatePages } from "@/lib/server/pdf.service";

async function makePdf(pageCount: number): Promise<Buffer> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) doc.addPage([200, 200]);
  return Buffer.from(await doc.save());
}

describe("parsePageRange", () => {
  it("parses simple ranges and singles", () => {
    expect(parsePageRange("1-3,5", 10)).toEqual([0, 1, 2, 4]);
  });
  it("clamps out-of-bounds pages", () => {
    expect(parsePageRange("8-12", 10)).toEqual([7, 8, 9]);
  });
});

describe("pdf.service (real pdf-lib operations, not mocked)", () => {
  it("merges two PDFs into one with the combined page count", async () => {
    const merged = await mergePdfs([await makePdf(2), await makePdf(3)]);
    expect(await getPageCount(merged)).toBe(5);
  });

  it("extracts a page range into a smaller document", async () => {
    const extracted = await extractPages(await makePdf(5), "2-3");
    expect(await getPageCount(extracted)).toBe(2);
  });

  it("rotates pages without changing page count", async () => {
    const rotated = await rotatePages(await makePdf(2), 90);
    expect(await getPageCount(rotated)).toBe(2);
  });
});
