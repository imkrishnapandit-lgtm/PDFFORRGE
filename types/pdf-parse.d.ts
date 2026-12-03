// pdf-parse doesn't ship its own types, and rather than depend on an
// external @types/pdf-parse package that may or may not be published/
// compatible, this is a small ambient declaration covering the subset
// this project actually uses.
declare module "pdf-parse" {
  interface PDFParseResult {
    text: string;
    numpages: number;
    numrender: number;
    info: unknown;
    metadata: unknown;
    version: string;
  }

  function pdfParse(buffer: Buffer): Promise<PDFParseResult>;
  export default pdfParse;
}
