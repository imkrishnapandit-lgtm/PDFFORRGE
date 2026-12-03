"use client";
import { Badge } from "@/components/ui/badge";
import { DataTable, Column } from "@/components/data-table";

interface Payment {
  id: string;
  customer: string;
  amount: string;
  status: string;
}

const MOCK: Payment[] = Array.from({ length: 12 }, (_, i) => ({
  id: `pay_${i}`,
  customer: `user${i + 1}@example.com`,
  amount: `$${(12 + i * 3).toFixed(2)}`,
  status: i % 7 === 0 ? "failed" : "paid",
}));

const columns: Column<Payment>[] = [
  { key: "customer", label: "Customer", sortable: true },
  { key: "amount", label: "Amount" },
  { key: "status", label: "Status", render: (row) => <Badge variant={row.status === "paid" ? "ok" : "muted"}>{row.status}</Badge> },
];

export default function AdminPaymentsPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Payments</h1>
      <p className="mt-1 text-sm text-muted">Recent transactions. Wire to your payment provider's webhook data.</p>
      <div className="mt-6">
        <DataTable data={MOCK} columns={columns} searchKeys={["customer"]} />
      </div>
    </div>
  );
}
