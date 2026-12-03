"use client";
import {
  LayoutDashboard,
  FolderOpen,
  Clock,
  Star,
  Folder,
  Sparkles,
  BarChart3,
  KeyRound,
  Settings,
} from "lucide-react";
import { DashboardShell, SidebarItem } from "@/components/dashboard-shell";

const items: SidebarItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/files", label: "My Files", icon: FolderOpen },
  { href: "/dashboard/files?filter=recent", label: "Recent", icon: Clock },
  { href: "/dashboard/files?filter=favorites", label: "Favorites", icon: Star },
  { href: "/dashboard/files?filter=folders", label: "Folders", icon: Folder },
  { href: "/ai", label: "AI Assistant", icon: Sparkles },
  { href: "/dashboard/usage", label: "Usage", icon: BarChart3 },
  { href: "/dashboard/api", label: "API Keys", icon: KeyRound },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell items={items} title="Dashboard">
      {children}
    </DashboardShell>
  );
}
