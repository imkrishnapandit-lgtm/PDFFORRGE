"use client";
import { DataTable, Column } from "@/components/data-table";
import { formatBytes } from "@/lib/utils";

interface AdminFile {
  id: string;
  name: string;
  owner: string;
  sizeBytes: number;
  tool: string;
}

const MOCK_FILES: AdminFile[] = Array.from({ length: 18 }, (_, i) => ({
  id: `file_${i}`,
  name: `document-${i + 1}.pdf`,
  owner: `user${(i % 6) + 1}@example.com`,
  sizeBytes: 200_000 + i * 84_000,
  tool: (["merge-pdf", "compress-pdf", "ocr-pdf", "sign-pdf"] as const)[i % 4]!,
}));

const columns: Column<AdminFile>[] = [
  { key: "name", label: "File", sortable: true },
  { key: "owner", label: "Owner", sortable: true },
  { key: "sizeBytes", label: "Size", render: (row) => formatBytes(row.sizeBytes) },
  { key: "tool", label: "Tool" },
];

export default function AdminFilesPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Files</h1>
      <p className="mt-1 text-sm text-muted">Files currently stored across all accounts.</p>
      <div className="mt-6">
        <DataTable data={MOCK_FILES} columns={columns} searchKeys={["name", "owner"]} bulkActions={[{ label: "Delete", onClick: (ids) => alert(`Delete ${ids.length} files (mock)`) }]} />
      </div>
    </div>
  );
}
