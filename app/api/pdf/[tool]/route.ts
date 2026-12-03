import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUserId } from "@/lib/server/auth";
import { errorBody, Errors } from "@/lib/server/errors";
import { readBuffer, saveBuffer } from "@/lib/server/storage.service";
import * as pdfService from "@/lib/server/pdf.service";

const runSchema = z.object({
  fileIds: z.array(z.string()).min(1),
  settings: z.record(z.any()),
});

async function loadFilesOrThrow(fileIds: string[], userId: string | null) {
  const files = await prisma.file.findMany({ where: { id: { in: fileIds } } });
  if (files.length !== fileIds.length) throw Errors.notFound("One or more files were not found.");
  for (const f of files) {
    if (f.ownerId && f.ownerId !== userId) throw Errors.forbidden();
  }
  return fileIds.map((id) => files.find((f) => f.id === id)!);
}

function jobResponse(
  job: {
    id: string;
    toolSlug: string;
    status: string;
    progress: number;
    createdAt: Date;
    completedAt: Date | null;
    errorMessage: string | null;
    resultFileId: string | null;
  },
  inputFileIds: string[]
) {
  return {
    id: job.id,
    toolSlug: job.toolSlug,
    status: job.status,
    progress: job.progress,
    inputFileIds,
    resultFileId: job.resultFileId ?? undefined,
    errorMessage: job.errorMessage ?? undefined,
    createdAt: job.createdAt.toISOString(),
    completedAt: job.completedAt?.toISOString(),
  };
}

function resultFileName(tool: string, originalName: string): string {
  const base = originalName.replace(/\.pdf$/i, "");
  return `${base}-${tool}.pdf`;
}

async function runTool(
  tool: string,
  files: Array<{ id: string; storageKey: string }>,
  settings: Record<string, unknown>
): Promise<Buffer> {
  switch (tool) {
    case "merge-pdf": {
      const buffers = await Promise.all(files.map((f) => readBuffer(f.storageKey)));
      return pdfService.mergePdfs(buffers);
    }
    case "split-pdf":
    case "extract-pages": {
      const buf = await readBuffer(files[0]!.storageKey);
      return pdfService.extractPages(buf, String(settings.ranges ?? "1-"));
    }
    case "delete-pages": {
      const buf = await readBuffer(files[0]!.storageKey);
      return pdfService.deletePages(buf, String(settings.ranges ?? ""));
    }
    case "rotate-pdf": {
      const buf = await readBuffer(files[0]!.storageKey);
      const deg = Number(settings.degrees ?? 90) as 90 | 180 | 270;
      return pdfService.rotatePages(buf, deg);
    }
    case "watermark-pdf": {
      const buf = await readBuffer(files[0]!.storageKey);
      return pdfService.watermarkPdf(buf, String(settings.text ?? "CONFIDENTIAL"), Number(settings.opacity ?? 0.35));
    }
    case "page-numbers": {
      const buf = await readBuffer(files[0]!.storageKey);
      return pdfService.addPageNumbers(buf);
    }
    case "compress-pdf": {
      const buf = await readBuffer(files[0]!.storageKey);
      return pdfService.compressPdf(buf);
    }
    case "protect-pdf": {
      const buf = await readBuffer(files[0]!.storageKey);
      return pdfService.protectPdf(buf, String(settings.password ?? ""));
    }
    case "sign-pdf": {
      const buf = await readBuffer(files[0]!.storageKey);
      return pdfService.signPdf(buf, String(settings.signatureDataUrl ?? ""));
    }
    case "unlock-pdf": {
      const buf = await readBuffer(files[0]!.storageKey);
      return pdfService.unlockPdf(buf, String(settings.password ?? ""));
    }
    default:
      throw new Error(`"${tool}" isn't implemented on the backend yet.`);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  try {
    const userId = await getCurrentUserId();
    const { fileIds, settings } = runSchema.parse(await req.json());
    const files = await loadFilesOrThrow(fileIds, userId);

    const job = await prisma.processingJob.create({
      data: {
        ownerId: userId,
        toolSlug: tool,
        status: "running",
        progress: 10,
        settingsJson: JSON.stringify(settings),
        inputFileId: files[0]?.id,
      },
    });

    try {
      const splitEveryN = tool === "split-pdf" && settings.mode === "every-n";
      const splitRanges = tool === "split-pdf" && settings.mode === "range";
      const sourceBuffer = splitEveryN || splitRanges ? await readBuffer(files[0]!.storageKey) : null;
      const resultBuffer = splitEveryN
        ? await pdfService.splitEveryNPagesToZip(sourceBuffer!, Number(settings.everyN), files[0]!.name.replace(/\.pdf$/i, ""))
        : splitRanges
          ? await pdfService.splitPageRangesToZip(sourceBuffer!, String(settings.ranges ?? ""), files[0]!.name.replace(/\.pdf$/i, ""))
          : await runTool(tool, files, settings);
      const name = splitEveryN || splitRanges
        ? `${files[0]!.name.replace(/\.pdf$/i, "")}-split-files.zip`
        : resultFileName(tool, files[0]!.name);
      const mimeType = splitEveryN || splitRanges ? "application/zip" : "application/pdf";
      const { storageKey } = await saveBuffer(resultBuffer, name);
      const resultFile = await prisma.file.create({
        data: { ownerId: userId, name, sizeBytes: resultBuffer.length, mimeType, storageKey },
      });

      const completed = await prisma.processingJob.update({
        where: { id: job.id },
        data: { status: "succeeded", progress: 100, resultFileId: resultFile.id, completedAt: new Date() },
      });
      return NextResponse.json(jobResponse(completed, fileIds));
    } catch (toolErr) {
      const failed = await prisma.processingJob.update({
        where: { id: job.id },
        data: {
          status: "failed",
          errorMessage: toolErr instanceof Error ? toolErr.message : "Processing failed.",
          completedAt: new Date(),
        },
      });
      // Tool failure is a valid response the frontend reads via job.status,
      // not an HTTP-level error.
      return NextResponse.json(jobResponse(failed, fileIds));
    }
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
