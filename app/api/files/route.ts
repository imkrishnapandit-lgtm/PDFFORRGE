import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUserId } from "@/lib/server/auth";
import { errorBody, Errors } from "@/lib/server/errors";
import { serverEnv } from "@/lib/server/env";
import { saveBuffer } from "@/lib/server/storage.service";
import { getPageCount } from "@/lib/server/pdf.service";

function publicFile(file: {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  pageCount: number | null;
  createdAt: Date;
}) {
  return {
    id: file.id,
    name: file.name,
    sizeBytes: file.sizeBytes,
    mimeType: file.mimeType,
    status: "uploaded" as const,
    progress: 100,
    pageCount: file.pageCount ?? undefined,
    createdAt: file.createdAt.toISOString(),
  };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) throw Errors.badRequest("No file was uploaded.");
    if (file.size > serverEnv.maxUploadMb * 1024 * 1024) {
      throw Errors.badRequest(`File exceeds the ${serverEnv.maxUploadMb} MB limit.`);
    }

    const userId = await getCurrentUserId(); // uploads are allowed signed-out too
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const { storageKey } = await saveBuffer(buffer, file.name);

    let pageCount: number | undefined;
    if (file.type === "application/pdf") {
      try {
        pageCount = await getPageCount(buffer);
      } catch {
        // Not a valid PDF despite the mime type — downstream tools will
        // reject it with a clearer error when actually processed.
      }
    }

    const created = await prisma.file.create({
      data: {
        ownerId: userId,
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || "application/octet-stream",
        storageKey,
        pageCount,
      },
    });

    return NextResponse.json(publicFile(created), { status: 201 });
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return NextResponse.json([]);
    const files = await prisma.file.findMany({ where: { ownerId: userId }, orderBy: { createdAt: "desc" } });
    return NextResponse.json(files.map(publicFile));
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
