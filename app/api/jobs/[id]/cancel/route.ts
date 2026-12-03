import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUserId } from "@/lib/server/auth";
import { errorBody, Errors } from "@/lib/server/errors";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const userId = await getCurrentUserId();
    const job = await prisma.processingJob.findUnique({ where: { id } });
    if (!job) throw Errors.notFound("Job not found.");
    if (job.ownerId && job.ownerId !== userId) throw Errors.forbidden();

    // Our PDF tools currently run synchronously (see app/api/pdf/[tool]/
    // route.ts), so by the time a client could call this, the job has
    // almost always already finished — there's no in-flight work to
    // actually interrupt yet. This becomes meaningful once heavy tools
    // move to a real job queue (see README).
    if (job.status === "queued" || job.status === "running") {
      await prisma.processingJob.update({
        where: { id: job.id },
        data: { status: "cancelled", completedAt: new Date() },
      });
    }
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    const { status, body } = errorBody(err);
    return NextResponse.json(body, { status });
  }
}
