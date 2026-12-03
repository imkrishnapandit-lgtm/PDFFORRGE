"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TOOLS, CATEGORIES } from "@/lib/tool-registry";
import type { Tool } from "@/types";

export default function ToolsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Tool["category"] | "all">("all");

  const filtered = useMemo(() => {
    return TOOLS.filter((tool) => {
      const matchesQuery = tool.name.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = category === "all" || tool.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [query, category]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-semibold tracking-tight">All PDF tools</h1>
      <p className="mt-2 text-muted">Find the right tool, or search by name.</p>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            placeholder="Search tools…"
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search tools"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          onClick={() => setCategory("all")}
          className={cn(
            "focus-ring rounded-full border px-3.5 py-1.5 text-sm",
            category === "all" ? "border-signal bg-signal/10 text-signal" : "border-border text-muted hover:text-foreground"
          )}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => setCategory(c.value)}
            className={cn(
              "focus-ring rounded-full border px-3.5 py-1.5 text-sm",
              category === c.value ? "border-signal bg-signal/10 text-signal" : "border-border text-muted hover:text-foreground"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-2 text-center">
          <FileText className="h-8 w-8 text-muted" />
          <p className="font-medium">No tools match &ldquo;{query}&rdquo;</p>
          <p className="text-sm text-muted">Try a different search term or category.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <Link
              key={tool.slug}
              href={`/${tool.slug}`}
              className="focus-ring group flex flex-col gap-3 rounded-md border border-border bg-surface p-5 transition-colors hover:border-signal/40"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded bg-surfaceMuted text-foreground group-hover:bg-signal/10 group-hover:text-signal">
                  <FileText className="h-5 w-5" />
                </span>
                {tool.tier === "premium" && <Badge variant="ember">Premium</Badge>}
              </div>
              <div>
                <h3 className="font-medium">{tool.name}</h3>
                <p className="mt-0.5 text-sm text-muted">{tool.description}</p>
              </div>
              <span className="mt-auto flex items-center gap-1 text-sm font-medium text-signal opacity-0 transition-opacity group-hover:opacity-100">
                Open tool <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
