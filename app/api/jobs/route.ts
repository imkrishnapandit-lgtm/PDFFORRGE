import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUserId } from "@/lib/server/auth";
import { errorBody } from "@/lib/server/errors";

function publicJob(job: {
  id: string;
  toolSlug: string;
  status: string;
  progress: number;
  inputFileId: string | null;
  resultFileId: string | null;
  errorMessage: string | null;
  createdAt: Date;
  completedAt: Date | null;
}) {
  return {
    id: job.id,
    toolSlug: job.toolSlug,
    status: job.status,
    progress: job.progress,
    inputFileIds: job.inputFileId ? [job.inputFileId] : [],
    resultFileId: job.resultFileId ?? undefined,
    errorMessage: job.errorMessage ?? undefined,
    createdAt: job.createdAt.toISOString(),
    completedAt: job.completedAt?.toISOString(),
  };
}

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return NextResponse.json([]);
    const jobs = await prisma.processingJob.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    return NextResponse.json(jobs.map(publicJob));
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
