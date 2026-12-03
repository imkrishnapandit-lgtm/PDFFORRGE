"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Eye, FileText, Grid2x2, Image as ImageIcon, List, Loader2, Search, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteFile, listFiles, uploadFile } from "@/lib/api/files";
import { getDownloadUrl } from "@/lib/api/pdf";
import { downloadMockFile, previewMockFile } from "@/lib/api/mock-file-store";
import { USE_MOCK } from "@/lib/api/client";
import { formatBytes } from "@/lib/utils";
import type { ManagedFile } from "@/types";
import { useAuthStore } from "@/stores/auth-store";
import { getCurrentUser } from "@/lib/api/auth";
import { migrateLocalMockFiles } from "@/lib/api/mock-file-migration";

export default function FilesPage() {
  const [files, setFiles] = useState<ManagedFile[]>([]);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [migrationNotice, setMigrationNotice] = useState("");
  const user = useAuthStore((state) => state.user);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    async function loadFiles() {
      setLoading(true);
      try {
        if (user) {
          const sessionUser = await getCurrentUser();
          if (active && sessionUser?.id === user.id) {
            const migration = await migrateLocalMockFiles(user.email);
            if (migration.failed) setMigrationNotice(`${migration.failed} browser-saved file${migration.failed === 1 ? "" : "s"} couldn't be moved yet. They remain stored on this device; refresh to retry.`);
          }
        }
        const saved = await listFiles();
        if (active) setFiles(saved);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Couldn't load your files.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadFiles();
    return () => { active = false; };
  }, [user]);

  const visibleFiles = useMemo(() => files.filter((file) => file.name.toLowerCase().includes(query.trim().toLowerCase())), [files, query]);

  async function handleUpload(file?: File) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const saved = await uploadFile(file);
      setFiles((current) => [saved, ...current.filter((item) => item.id !== saved.id)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't upload this file.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function handleDownload(file: ManagedFile) {
    if (USE_MOCK) {
      downloadMockFile(file.id);
      return;
    }
    const url = await getDownloadUrl(file.id);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function handlePreview(file: ManagedFile) {
    if (USE_MOCK) {
      previewMockFile(file.id);
      return;
    }
    const url = await getDownloadUrl(file.id);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function handleDelete(file: ManagedFile) {
    setError("");
    try {
      await deleteFile(file.id);
      setFiles((current) => current.filter((item) => item.id !== file.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't delete this file.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-signal">Your library</p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">My Files</h1>
          <p className="mt-1 text-sm text-muted">Files you upload and PDFs you create are collected here.</p>
        </div>
        <div>
          <input ref={fileInput} type="file" className="sr-only" aria-label="Choose a file to upload" onChange={(event) => void handleUpload(event.target.files?.[0])} />
          <Button onClick={() => fileInput.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? "Uploading…" : "Upload file"}
          </Button>
        </div>
      </div>

      {migrationNotice && <p className="mt-4 rounded-xl border border-warn/20 bg-warn/5 p-3 text-sm text-warn" role="status">{migrationNotice}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your files…" className="pl-9" aria-label="Search files" />
        </div>
        <div className="inline-flex rounded-lg border border-border bg-surface p-0.5">
          <button aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")} className={`focus-ring rounded-md p-2 ${view === "grid" ? "bg-surfaceMuted" : "text-muted"}`}><Grid2x2 className="h-4 w-4" /></button>
          <button aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")} className={`focus-ring rounded-md p-2 ${view === "list" ? "bg-surfaceMuted" : "text-muted"}`}><List className="h-4 w-4" /></button>
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl border border-danger/20 bg-danger/5 p-3 text-sm text-danger" role="alert">{error}</p>}

      {loading ? (
        <div className="mt-8 flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface p-10 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Loading your files…</div>
      ) : visibleFiles.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-8 text-center sm:p-12">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-signal/10 text-signal"><FileText className="h-5 w-5" /></span>
          <h2 className="mt-4 font-display text-lg font-semibold">{files.length ? "No matching files" : "No files saved yet"}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">{files.length ? "Try another search, or clear the search field." : "Upload a file or use a PDF tool. Your uploaded and processed files will appear here."}</p>
          {!files.length && <Button asChild variant="secondary" className="mt-5"><Link href="/">Browse PDF tools</Link></Button>}
        </div>
      ) : (
        <div className={`mt-5 ${view === "grid" ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface"}`}>
          {visibleFiles.map((file) => {
            const isImage = file.mimeType.startsWith("image/");
            const Icon = isImage ? ImageIcon : FileText;
            return (
              <article key={file.id} className={view === "grid" ? "rounded-2xl border border-border bg-surface p-4 shadow-sm" : "flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap"}>
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600"><Icon className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold" title={file.name}>{file.name}</p>
                    <p className="mt-1 text-xs text-muted">{formatBytes(file.sizeBytes)} · {new Date(file.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className={`flex items-center gap-1 ${view === "grid" ? "mt-4 border-t border-border pt-3" : "ml-auto"}`}>
                  <button onClick={() => void handlePreview(file)} aria-label={`Preview ${file.name}`} className="focus-ring grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-surfaceMuted hover:text-foreground"><Eye className="h-4 w-4" /></button>
                  <button onClick={() => void handleDownload(file)} aria-label={`Download ${file.name}`} className="focus-ring grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-surfaceMuted hover:text-signal"><Download className="h-4 w-4" /></button>
                  <button onClick={() => void handleDelete(file)} aria-label={`Delete ${file.name}`} className="focus-ring grid h-10 w-10 place-items-center rounded-lg text-muted hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
