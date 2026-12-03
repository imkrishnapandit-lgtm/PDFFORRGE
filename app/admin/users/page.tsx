"use client";
import { Badge } from "@/components/ui/badge";
import { DataTable, Column } from "@/components/data-table";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  plan: string;
  role: string;
  status: string;
}

const MOCK_USERS: AdminUser[] = Array.from({ length: 24 }, (_, i) => ({
  id: `user_${i}`,
  name: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  plan: i % 5 === 0 ? "business" : i % 3 === 0 ? "pro" : "free",
  role: i === 0 ? "admin" : "user",
  status: i % 11 === 0 ? "suspended" : "active",
}));

const columns: Column<AdminUser>[] = [
  { key: "name", label: "Name", sortable: true },
  { key: "email", label: "Email", sortable: true },
  { key: "plan", label: "Plan", render: (row) => <Badge variant={row.plan === "free" ? "muted" : "default"}>{row.plan}</Badge> },
  { key: "role", label: "Role" },
  {
    key: "status",
    label: "Status",
    render: (row) => <Badge variant={row.status === "active" ? "ok" : "muted"}>{row.status}</Badge>,
  },
];

export default function AdminUsersPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Users</h1>
      <p className="mt-1 text-sm text-muted">Search, filter, and manage platform users.</p>
      <div className="mt-6">
        <DataTable
          data={MOCK_USERS}
          columns={columns}
          searchKeys={["name", "email"]}
          bulkActions={[{ label: "Suspend", onClick: (ids) => alert(`Suspend ${ids.length} users (mock)`) }]}
        />
      </div>
    </div>
  );
}
