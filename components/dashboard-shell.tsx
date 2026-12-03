"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LucideIcon, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuthStore } from "@/stores/auth-store";
import { logout } from "@/lib/api/auth";
import { BrandMark } from "@/components/brand-mark";

export interface SidebarItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export function DashboardShell({
  items,
  children,
  title,
}: {
  items: SidebarItem[];
  children: React.ReactNode;
  title: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearUser = useAuthStore((s) => s.clear);

  async function handleLogout() {
    clearUser();
    try {
      await logout();
    } catch {
      // Store is already cleared client-side.
    }
    router.push("/");
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface md:flex">
        <Link href="/" className="focus-ring flex items-center gap-2 rounded p-4">
          <BrandMark size="sm" />
          <span className="min-w-0"><span className="block font-display text-sm font-semibold">PDFForge</span><small className="block truncate text-[10px] text-muted">{title}</small></span>
        </Link>
        <nav className="flex-1 space-y-0.5 p-3" aria-label="Sidebar">
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "focus-ring flex items-center gap-2.5 rounded px-3 py-2 text-sm font-medium",
                  active ? "bg-signal/10 text-signal" : "text-muted hover:bg-surfaceMuted hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-3 border-t border-border p-3">
          {user && (
            <div className="flex items-center justify-between gap-2 rounded px-1">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-signal/10 text-xs font-medium text-signal">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="truncate text-sm font-medium">{user.name}</span>
              </div>
              <button
                onClick={handleLogout}
                aria-label="Log out"
                className="focus-ring flex h-7 w-7 shrink-0 items-center justify-center rounded text-muted hover:bg-surfaceMuted hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
          <ThemeToggle />
        </div>
      </aside>
      <div className="flex-1">
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
