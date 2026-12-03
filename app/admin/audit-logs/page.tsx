import { DataTable, Column } from "@/components/data-table";

interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
}

const MOCK: AuditEntry[] = Array.from({ length: 20 }, (_, i) => ({
  id: `log_${i}`,
  actor: i % 4 === 0 ? "admin@pdfforge.app" : `user${i + 1}@example.com`,
  action: (["Signed in", "Revoked API key", "Deleted file", "Updated plan"] as const)[i % 4]!,
  timestamp: new Date(Date.now() - i * 3600_000).toLocaleString(),
}));

const columns: Column<AuditEntry>[] = [
  { key: "actor", label: "Actor", sortable: true },
  { key: "action", label: "Action" },
  { key: "timestamp", label: "Time", sortable: true },
];

export default function AdminAuditLogsPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Audit Logs</h1>
      <p className="mt-1 text-sm text-muted">A record of sensitive actions taken across the platform.</p>
      <div className="mt-6">
        <DataTable data={MOCK} columns={columns} searchKeys={["actor", "action"]} />
      </div>
    </div>
  );
}
