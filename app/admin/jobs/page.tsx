"use client";
import { Badge } from "@/components/ui/badge";
import { DataTable, Column } from "@/components/data-table";

interface AdminJob {
  id: string;
  tool: string;
  status: string;
  duration: string;
}

const MOCK_JOBS: AdminJob[] = Array.from({ length: 15 }, (_, i) => ({
  id: `job_${i}`,
  tool: (["merge-pdf", "ocr-pdf", "compress-pdf", "pdf-to-word"] as const)[i % 4]!,
  status: (["succeeded", "running", "failed"] as const)[i % 3]!,
  duration: `${(i % 9) + 1}.${i % 10}s`,
}));

const columns: Column<AdminJob>[] = [
  { key: "tool", label: "Tool", sortable: true },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <Badge variant={row.status === "succeeded" ? "ok" : row.status === "failed" ? "muted" : "default"}>{row.status}</Badge>
    ),
  },
  { key: "duration", label: "Duration" },
];

export default function AdminJobsPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Jobs</h1>
      <p className="mt-1 text-sm text-muted">Processing jobs across the platform.</p>
      <div className="mt-6">
        <DataTable data={MOCK_JOBS} columns={columns} searchKeys={["tool", "status"]} />
      </div>
    </div>
  );
}
