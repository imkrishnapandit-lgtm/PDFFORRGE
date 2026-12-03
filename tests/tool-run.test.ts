import { describe, it, expect } from "vitest";
import { runTool } from "@/lib/api/pdf";

describe("runTool (mock adapter)", () => {
  it("resolves to a succeeded job with a result file", async () => {
    const job = await runTool("merge-pdf", ["file_1", "file_2"], { kind: "merge", order: ["file_1", "file_2"] });
    expect(job.status).toBe("succeeded");
    expect(job.resultFileId).toBeTruthy();
    expect(job.progress).toBe(100);
  });
});
