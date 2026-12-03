"use client";
import { useState } from "react";
import { RotateCw, Trash2, Copy, ZoomIn, ZoomOut, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PDFPage } from "@/types";

export interface PageOrganizerProps {
  pages: PDFPage[];
  onRotate: (index: number) => void;
  onDelete: (index: number) => void;
  onDuplicate: (index: number) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onSelect?: (index: number) => void;
  selectedIndex?: number;
}

/**
 * Renders page thumbnails as lightweight placeholders (a numbered card)
 * rather than real rasterized pages — wiring real PDF.js thumbnails is a
 * couple of extra lines once a document is loaded (see /app/editor).
 * Virtualization: for documents over ~60 pages, swap the grid below for a
 * windowed list (e.g. react-window) to avoid mounting every thumbnail.
 */
export function PageOrganizer({
  pages,
  onRotate,
  onDelete,
  onDuplicate,
  onReorder,
  onSelect,
  selectedIndex,
}: PageOrganizerProps) {
  const [zoom, setZoom] = useState(1);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [multiSelected, setMultiSelected] = useState<Set<number>>(new Set());

  function toggleMultiSelect(index: number, e: React.MouseEvent) {
    if (!e.metaKey && !e.ctrlKey) return;
    e.preventDefault();
    setMultiSelected((prev) => {
      const next = new Set(prev);
      next.has(index) ? next.delete(index) : next.add(index);
      return next;
    });
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-muted">{pages.length} pages</p>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.8, z + 0.2))}>
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {pages.map((page, i) => {
          const isSelected = selectedIndex === i || multiSelected.has(i);
          return (
            <div
              key={page.index}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== i) onReorder(dragIndex, i);
                setDragIndex(null);
              }}
              onClick={(e) => {
                toggleMultiSelect(i, e);
                onSelect?.(i);
              }}
              className={cn(
                "group relative cursor-grab rounded border bg-surface p-1.5 transition-colors active:cursor-grabbing",
                isSelected ? "border-signal ring-1 ring-signal" : "border-border hover:border-signal/40"
              )}
              style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}
            >
              <div
                className="flex aspect-[3/4] items-center justify-center rounded bg-surfaceMuted text-muted"
                style={{ transform: `rotate(${page.rotationDeg}deg)` }}
              >
                <FileText className="h-6 w-6" />
              </div>
              <p className="tabular mt-1 text-center text-[11px] text-muted">{i + 1}</p>

              <div className="absolute inset-x-1 top-1 flex justify-end gap-0.5 opacity-0 group-hover:opacity-100">
                <button
                  aria-label={`Rotate page ${i + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRotate(i);
                  }}
                  className="focus-ring rounded bg-surface/90 p-1 shadow-sm"
                >
                  <RotateCw className="h-3 w-3" />
                </button>
                <button
                  aria-label={`Duplicate page ${i + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicate(i);
                  }}
                  className="focus-ring rounded bg-surface/90 p-1 shadow-sm"
                >
                  <Copy className="h-3 w-3" />
                </button>
                <button
                  aria-label={`Delete page ${i + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(i);
                  }}
                  className="focus-ring rounded bg-surface/90 p-1 text-danger shadow-sm"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
