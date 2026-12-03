"use client";
import { FileText, HardDrive, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/states";
import { POPULAR_SLUGS, TOOLS } from "@/lib/tool-registry";
import { listFiles } from "@/lib/api/files";
import { formatBytes, formatRelativeTime } from "@/lib/utils";

const STORAGE_CAP_BYTES = 5 * 1024 * 1024 * 1024; // 5 GB — illustrative until real plan limits exist

export default function DashboardOverviewPage() {
  const recentTools = TOOLS.filter((t) => POPULAR_SLUGS.includes(t.slug)).slice(0, 4);
  const { data: files = [], isLoading } = useQuery({ queryKey: ["files"], queryFn: listFiles });

  const totalBytes = files.reduce((sum, f) => sum + f.sizeBytes, 0);
  const recentFiles = files.slice(0, 5);

  const stats = [
    { label: "Files processed", value: String(files.length), icon: FileText },
    { label: "Storage used", value: `${formatBytes(totalBytes)} / ${formatBytes(STORAGE_CAP_BYTES)}`, icon: HardDrive },
    // No usage-tracking backend for AI actions yet — illustrative placeholder.
    { label: "AI actions this month", value: "34 / 50", icon: Sparkles },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Overview</h1>
      <p className="mt-1 text-sm text-muted">A snapshot of your account activity.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center justify-between pt-5">
              <div>
                <p className="text-sm text-muted">{stat.label}</p>
                <p className="mt-1 font-display text-2xl font-semibold">{stat.value}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded bg-signal/10 text-signal">
                <stat.icon className="h-5 w-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent files</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="py-8 text-center text-sm text-muted">Loading…</p>
            ) : recentFiles.length === 0 ? (
              <EmptyState
                title="No files yet"
                body="Files you process will show up here for quick access."
                action={
                  <Link href="/tools" className="text-sm font-medium text-signal">
                    Browse tools →
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-border">
                {recentFiles.map((file) => (
                  <li key={file.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-surfaceMuted text-muted">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{file.name}</p>
                      <p className="text-xs text-muted">
                        {formatBytes(file.sizeBytes)} · {formatRelativeTime(new Date(file.createdAt))}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Jump back in</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentTools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/${tool.slug}`}
                className="focus-ring flex items-center justify-between rounded px-2 py-2 text-sm hover:bg-surfaceMuted"
              >
                {tool.name}
                <ArrowRight className="h-3.5 w-3.5 text-muted" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
