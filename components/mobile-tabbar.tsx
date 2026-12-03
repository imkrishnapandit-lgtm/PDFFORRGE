"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Sparkles, GraduationCap, History } from "lucide-react";
import { TOOLS } from "@/lib/tool-registry";

export function MobileTabbar() {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/tools", label: "Tools", icon: LayoutGrid },
    { href: "/ai", label: "AI", icon: Sparkles },
    { href: "/ai/student", label: "Student", icon: GraduationCap },
    { href: "/dashboard/files", label: "History", icon: History },
  ];
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/ai") return pathname === "/ai";
    if (href === "/ai/student") return pathname === "/ai/student";
    if (href === "/dashboard/files") return pathname.startsWith("/dashboard/files");
    if (href === "/tools") return pathname === "/tools" || pathname === "/editor" || TOOLS.some((tool) => pathname === `/${tool.slug}`);
    return pathname === href;
  };
  return <nav className="mobile-tabbar" aria-label="Main navigation">{items.map(({ href, label, icon: Icon }) => <Link key={label} href={href} className={isActive(href) ? "active" : ""} aria-current={isActive(href) ? "page" : undefined}><Icon /><span>{label}</span></Link>)}</nav>;
}
