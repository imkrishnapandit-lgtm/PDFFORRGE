"use client";

import Link from "next/link";
import { Crown, UserRound } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";

const links = [
  { href: "/", label: "Home" },
  { href: "/tools", label: "Tools" },
  { href: "/ai", label: "AI" },
  { href: "/ai/student", label: "Student" },
  { href: "/pricing", label: "Pricing" },
];

export function WorkspaceNavigation({ className = "" }: { className?: string }) {
  const user = useAuthStore((state) => state.user);
  return (
    <div className={`workspace-navigation ${className}`}>
      <nav aria-label="Primary" className="workspace-global-links">
        {links.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
      <div className="workspace-global-actions">
        <Link href="/pricing" className="premium-nav-link"><Crown aria-hidden="true" /> <span>Premium</span></Link>
        <Link href={user ? "/dashboard/files" : "/login"} className="workspace-profile" aria-label={user ? "Profile and my files" : "Profile and log in"}>
          {user?.name ? <span>{user.name.charAt(0).toUpperCase()}</span> : <UserRound aria-hidden="true" />}
        </Link>
      </div>
    </div>
  );
}
