import { DataTable, Column } from "@/components/data-table";

interface ApiConsumer {
  id: string;
  org: string;
  requestsToday: number;
  plan: string;
}

const MOCK: ApiConsumer[] = Array.from({ length: 10 }, (_, i) => ({
  id: `org_${i}`,
  org: `Company ${i + 1}`,
  requestsToday: (i + 1) * 214,
  plan: i % 2 === 0 ? "business" : "pro",
}));

const columns: Column<ApiConsumer>[] = [
  { key: "org", label: "Organization", sortable: true },
  { key: "requestsToday", label: "Requests today", sortable: true },
  { key: "plan", label: "Plan" },
];

export default function AdminApiPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">API</h1>
      <p className="mt-1 text-sm text-muted">Top API consumers by request volume.</p>
      <div className="mt-6">
        <DataTable data={MOCK} columns={columns} searchKeys={["org"]} />
      </div>
    </div>
  );
}
