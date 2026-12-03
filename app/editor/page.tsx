"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Save,
  Download,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  MousePointer2,
  Type,
  Image as ImageIcon,
  Pencil,
  Highlighter,
  Underline,
  Strikethrough,
  Square,
  Circle,
  Minus,
  ArrowUpRight,
  StickyNote,
  Stamp,
  Eraser,
  ShieldOff,
  Droplet,
  PenTool,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEditorStore, EditorTool } from "@/stores/editor-store";
import { PageOrganizer } from "@/features/pdf/components/PageOrganizer";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { SignatureCapture } from "@/features/pdf/components/SignatureCapture";
import { FileDropzone } from "@/features/pdf/components/FileDropzone";
import { saveEditorDocument } from "@/lib/api/editor";
import { BrandMark } from "@/components/brand-mark";
import { WorkspaceNavigation } from "@/components/workspace-navigation";

// PDF.js touches `window`/canvas APIs, so the render surface is loaded only
// on the client, and only once a document exists.
const PdfCanvas = dynamic(() => import("@/features/pdf/components/PdfCanvas").then((m) => m.PdfCanvas), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm text-muted">Loading page…</div>,
});

const TOOL_GROUPS: { tool: EditorTool; icon: typeof MousePointer2; label: string }[][] = [
  [{ tool: "select", icon: MousePointer2, label: "Select" }],
  [
    { tool: "text", icon: Type, label: "Text" },
    { tool: "image", icon: ImageIcon, label: "Image" },
    { tool: "draw", icon: Pencil, label: "Draw" },
  ],
  [
    { tool: "highlight", icon: Highlighter, label: "Highlight" },
    { tool: "underline", icon: Underline, label: "Underline" },
    { tool: "strikethrough", icon: Strikethrough, label: "Strikethrough" },
  ],
  [
    { tool: "rectangle", icon: Square, label: "Rectangle" },
    { tool: "circle", icon: Circle, label: "Circle" },
    { tool: "line", icon: Minus, label: "Line" },
    { tool: "arrow", icon: ArrowUpRight, label: "Arrow" },
  ],
  [
    { tool: "note", icon: StickyNote, label: "Sticky note" },
    { tool: "stamp", icon: Stamp, label: "Stamp" },
  ],
  [
    { tool: "whiteout", icon: Eraser, label: "Whiteout" },
    { tool: "redact", icon: ShieldOff, label: "Redaction" },
    { tool: "blur", icon: Droplet, label: "Blur" },
  ],
  [{ tool: "signature", icon: PenTool, label: "Signature" }],
];

export default function EditorPage() {
  const store = useEditorStore();
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasDocument = store.pages.length > 0;

  async function handleSave() {
    setSaving(true);
    try {
      await saveEditorDocument({ fileId: store.fileName ?? "unsaved", operationsJson: JSON.stringify(store.objects) });
    } finally {
      setSaving(false);
    }
  }

  function handleFiles(list: FileList) {
    const file = list[0];
    if (!file) return;
    // Real page count would come from parsing the PDF with pdf-lib/pdfjs.
    const estimatedPages = Math.max(1, Math.round(file.size / 45000));
    store.loadDocument(file.name, estimatedPages);
  }

  return (
    <div className="editor-shell flex h-[100dvh] flex-col bg-surfaceMuted/30">
      {/* Top toolbar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface px-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="focus-ring flex items-center gap-2 rounded px-1">
            <BrandMark size="sm" />
            <span className="hidden font-display text-base font-semibold tracking-tight sm:inline">PDFForge</span>
          </Link>
          <span className="editor-title-mobile">PDF Editor</span>
          <span className="hidden text-sm font-medium text-muted sm:inline">{store.fileName ?? "Untitled document"}</span>
        </div>

        <WorkspaceNavigation className="editor-global-navigation" />

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Undo" disabled={!store.history.length} onClick={store.undo}>
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Redo" disabled={!store.future.length} onClick={store.redo}>
            <Redo2 className="h-4 w-4" />
          </Button>
          <div className="mx-1 h-5 w-px bg-border" />
          <Button variant="ghost" size="icon" aria-label="Zoom out" onClick={() => store.setZoom(store.zoom - 0.1)}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="tabular w-10 text-center text-xs text-muted">{Math.round(store.zoom * 100)}%</span>
          <Button variant="ghost" size="icon" aria-label="Zoom in" onClick={() => store.setZoom(store.zoom + 0.1)}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Fit page" onClick={() => store.setZoom(1)}>
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleSave} disabled={!hasDocument || saving}>
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save"}
          </Button>
          <Button size="sm" disabled={!hasDocument}>
            <Download className="h-4 w-4" /> Download
          </Button>
        </div>
      </header>

      {!hasDocument ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="w-full max-w-md">
            <FileDropzone onFilesSelected={handleFiles} multiple={false} acceptLabel="One PDF file" />
          </div>
        </div>
      ) : (
        <div className="editor-workspace flex min-h-0 flex-1 overflow-hidden">
          {/* Left: page sidebar */}
          <aside className="hidden w-56 shrink-0 overflow-y-auto border-r border-border bg-surface p-3 lg:block">
            <PageOrganizer
              pages={store.pages}
              selectedIndex={store.selectedPageIndex}
              onSelect={store.setSelectedPage}
              onRotate={(i) => store.rotatePage(i, 90)}
              onDelete={store.deletePage}
              onDuplicate={store.duplicatePage}
              onReorder={store.reorderPages}
            />
          </aside>

          {/* Center: toolbar + canvas */}
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="editor-toolstrip flex items-center gap-1 border-b border-border bg-surface px-2 py-1.5">
              {TOOL_GROUPS.map((group, gi) => (
                <div key={gi} className="editor-toolgroup flex items-center gap-0.5">
                  {group.map(({ tool, icon: Icon, label }) => (
                    <Button
                      key={tool}
                      variant={store.activeTool === tool ? "secondary" : "ghost"}
                      size="icon"
                      aria-label={label}
                      aria-pressed={store.activeTool === tool}
                      onClick={() => store.setActiveTool(tool)}
                      className={cn("editor-tool-button", store.activeTool === tool && "bg-signal/10 text-signal")}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </Button>
                  ))}
                  {gi < TOOL_GROUPS.length - 1 && <div className="mx-1 h-5 w-px bg-border" />}
                </div>
              ))}
            </div>

            <div className="flex-1 overflow-auto bg-surfaceMuted/40 p-8">
              <div
                className="mx-auto aspect-[3/4] max-w-xl rounded border border-border bg-surface shadow-sm"
                style={{ transform: `scale(${store.zoom})`, transformOrigin: "top center" }}
              >
                <PdfCanvas pageIndex={store.selectedPageIndex} rotationDeg={store.pages[store.selectedPageIndex]?.rotationDeg ?? 0} />
              </div>
            </div>
          </div>

          {/* Right: properties panel */}
          <aside className="hidden w-64 shrink-0 overflow-y-auto border-l border-border bg-surface p-4 xl:block">
            <h3 className="font-display text-sm font-semibold">Properties</h3>
            {store.activeTool === "signature" ? (
              <div className="mt-3">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" className="w-full">
                      <PenTool className="h-4 w-4" /> Create signature
                    </Button>
                  </DialogTrigger>
                  <DialogContent title="Add your signature">
                    <SignatureCapture
                      onConfirm={(dataUrl) =>
                        store.addObject({ page: store.selectedPageIndex, type: "signature", x: 40, y: 40, width: 140, height: 60, data: dataUrl })
                      }
                    />
                  </DialogContent>
                </Dialog>
              </div>
            ) : store.selectedObjectId ? (
              <div className="mt-3 space-y-2 text-sm text-muted">
                <p>Object: {store.selectedObjectId}</p>
                <Button variant="danger" size="sm" onClick={() => store.selectedObjectId && store.removeObject(store.selectedObjectId)}>
                  Delete object
                </Button>
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted">Select a tool, then click on the page to place it.</p>
            )}

            <div className="mt-6 border-t border-border pt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">Objects on this page</p>
              <ul className="mt-2 space-y-1 text-sm">
                {store.objects.filter((o) => o.page === store.selectedPageIndex).map((o) => (
                  <li key={o.id} className="flex items-center justify-between rounded px-2 py-1 hover:bg-surfaceMuted">
                    <button className="focus-ring rounded text-left" onClick={() => store.selectObject(o.id)}>
                      {o.type}
                    </button>
                  </li>
                ))}
                {store.objects.filter((o) => o.page === store.selectedPageIndex).length === 0 && (
                  <li className="text-muted">No objects yet</li>
                )}
              </ul>
            </div>
          </aside>
        </div>
      )}
      {hasDocument && <div className="editor-bottom-toolbar" aria-label="Document controls">
        <Button variant="ghost" size="icon" aria-label="Undo" disabled={!store.history.length} onClick={store.undo}><Undo2 className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" aria-label="Redo" disabled={!store.future.length} onClick={store.redo}><Redo2 className="h-4 w-4" /></Button>
        <span className="toolbar-divider" />
        <Button variant="ghost" size="icon" aria-label="Zoom out" onClick={() => store.setZoom(store.zoom - 0.1)}><ZoomOut className="h-4 w-4" /></Button>
        <span className="zoom-value">{Math.round(store.zoom * 100)}%</span>
        <Button variant="ghost" size="icon" aria-label="Zoom in" onClick={() => store.setZoom(store.zoom + 0.1)}><ZoomIn className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" aria-label="Fit page" onClick={() => store.setZoom(1)}><Maximize2 className="h-4 w-4" /></Button>
      </div>}
      <input ref={fileInputRef} type="file" className="sr-only" aria-hidden="true" />
    </div>
  );
}
