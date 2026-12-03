"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, ChevronDown, LayoutDashboard, LogOut, Crown, ArrowLeft, UserRound, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { TOOLS, getTool } from "@/lib/tool-registry";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { logout } from "@/lib/api/auth";
import { BrandMark } from "@/components/brand-mark";

const NAV_LINKS = [
  { href: "/ai", label: "AI" },
  { href: "/ai/student", label: "Student" },
  { href: "/pricing", label: "Pricing" },
];

export function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const mobileTitle = getTool(pathname.replace(/^\//, ""))?.name;
  const popularTools = TOOLS.slice(0, 6);
  const user = useAuthStore((s) => s.user);
  const clearUser = useAuthStore((s) => s.clear);
  const router = useRouter();

  async function handleLogout() {
    clearUser();
    setDrawerOpen(false);
    try {
      await logout();
    } catch {
      // Store is already cleared client-side; a failed logout call
      // server-side isn't something the user needs to see.
    }
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur">
      <div className={`navbar-inner relative mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8 ${mobileTitle ? "tool-navbar" : ""}`}>
        {mobileTitle && <Link href="/" className="mobile-tool-back" aria-label="Back to home"><ArrowLeft className="h-5 w-5" /></Link>}
        {mobileTitle && <span className="mobile-tool-title">{mobileTitle}</span>}
        <Link href="/" className="navbar-brand focus-ring flex items-center gap-2 rounded" aria-label="PDFForge home">
          <BrandMark size="md" />
          <span className="font-display text-lg font-semibold tracking-tight">PDFForge</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          <Link href="/" className="focus-ring rounded px-3 py-2 text-sm font-medium text-foreground hover:bg-surfaceMuted">Home</Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="focus-ring flex items-center gap-1 rounded px-3 py-2 text-sm font-medium text-foreground hover:bg-surfaceMuted">
                Tools <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-72">
              {popularTools.map((tool) => (
                <DropdownMenuItem key={tool.slug} asChild>
                  <Link href={`/${tool.slug}`}>
                    <div>
                      <p className="font-medium">{tool.name}</p>
                      <p className="text-xs text-muted">{tool.description}</p>
                    </div>
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem asChild>
                <Link href="/tools" className="justify-center text-signal font-medium">
                  View all tools
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="focus-ring rounded px-3 py-2 text-sm font-medium text-foreground hover:bg-surfaceMuted"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/pricing" className="premium-nav-link"><Crown className="h-4 w-4" /> Premium</Link>
          <ThemeToggle />
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="focus-ring flex items-center gap-2 rounded-full border border-border py-1 pl-1 pr-3 hover:bg-surfaceMuted">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-signal/10 text-sm font-medium text-signal">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="text-sm font-medium">{user.name}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/files"><FolderOpen className="h-4 w-4" /> My files</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="h-4 w-4" /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" size="icon" asChild>
                <Link href="/login" aria-label="Profile and log in"><UserRound className="h-4 w-4" /></Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Log in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">Get started</Link>
              </Button>
            </>
          )}
        </div>

        <Link href={user ? "/dashboard/files" : "/login"} className="mobile-account" aria-label={user ? "Profile and my files" : "Profile and log in"}>
          <UserRound className="h-4 w-4" /><span>{user ? "Profile" : "Login"}</span>
        </Link>

        <button
          className="navbar-menu focus-ring rounded p-2 md:hidden"
          aria-label={drawerOpen ? "Close menu" : "Open menu"}
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen((v) => !v)}
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        className={cn(
          "overflow-hidden border-t border-border bg-surface transition-[max-height] duration-300 md:hidden",
          drawerOpen ? "max-h-[80vh]" : "max-h-0 border-t-0"
        )}
      >
        <nav className="flex flex-col gap-1 p-4" aria-label="Mobile">
          <Link href="/" className="focus-ring rounded px-3 py-2.5 text-sm font-medium hover:bg-surfaceMuted" onClick={() => setDrawerOpen(false)}>Home</Link>
          <Link href="/tools" className="focus-ring rounded px-3 py-2.5 text-sm font-medium hover:bg-surfaceMuted" onClick={() => setDrawerOpen(false)}>
            Tools
          </Link>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="focus-ring rounded px-3 py-2.5 text-sm font-medium hover:bg-surfaceMuted"
              onClick={() => setDrawerOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 flex items-center justify-between border-t border-border pt-3">
            <ThemeToggle />
            {user ? (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard/files" onClick={() => setDrawerOpen(false)}>My files</Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard" onClick={() => setDrawerOpen(false)}>
                    Dashboard
                  </Link>
                </Button>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  Log out
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">Log in</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/register">Get started</Link>
                </Button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
