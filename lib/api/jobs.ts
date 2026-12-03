import { ProcessingJob } from "@/types";
import { USE_MOCK, mockDelay, apiFetch } from "./client";

export async function listJobs(): Promise<ProcessingJob[]> {
  if (USE_MOCK) {
    await mockDelay(250);
    return [];
  }
  return apiFetch<ProcessingJob[]>("/api/jobs");
}

export async function cancelJob(jobId: string): Promise<void> {
  if (USE_MOCK) return void (await mockDelay(150));
  return apiFetch<void>(`/api/jobs/${jobId}/cancel`, { method: "POST" });
}
