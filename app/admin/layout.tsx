"use client";
import {
  LayoutDashboard,
  Users,
  FileText,
  ListChecks,
  HardDrive,
  Sparkles,
  Code2,
  CreditCard,
  ScrollText,
  Settings,
} from "lucide-react";
import { DashboardShell, SidebarItem } from "@/components/dashboard-shell";

const items: SidebarItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/files", label: "Files", icon: FileText },
  { href: "/admin/jobs", label: "Jobs", icon: ListChecks },
  { href: "/admin/storage", label: "Storage", icon: HardDrive },
  { href: "/admin/ai", label: "AI", icon: Sparkles },
  { href: "/admin/api", label: "API", icon: Code2 },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell items={items} title="Admin">
      {children}
    </DashboardShell>
  );
}
