"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Renders a single page onto a canvas using PDF.js. This component expects
 * a real document (ArrayBuffer) to be loaded into pdf.js in a production
 * build — wire that up via a `documentUrl`/`documentBytes` prop once the
 * backend returns real files. Until then it shows a clean placeholder so
 * the surrounding editor chrome (toolbar, sidebar, properties) can be
 * built and tested independently of a live PDF.
 */
export function PdfCanvas({ pageIndex, rotationDeg }: { pageIndex: number; rotationDeg: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Example of how the real render call would be wired:
    //
    // import * as pdfjsLib from "pdfjs-dist";
    // pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    // const doc = await pdfjsLib.getDocument(documentBytes).promise;
    // const page = await doc.getPage(pageIndex + 1);
    // const viewport = page.getViewport({ scale: 1.5, rotation: rotationDeg });
    // canvas.width = viewport.width; canvas.height = viewport.height;
    // await page.render({ canvasContext: ctx, viewport }).promise;
    setReady(true);
  }, [pageIndex, rotationDeg]);

  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      {ready && (
        <div className="flex h-full w-full flex-col justify-between p-10" style={{ transform: `rotate(${rotationDeg}deg)` }}>
          <div className="h-3 w-1/2 rounded bg-surfaceMuted" />
          <div className="space-y-2.5">
            <div className="h-2 w-full rounded bg-surfaceMuted" />
            <div className="h-2 w-11/12 rounded bg-surfaceMuted" />
            <div className="h-2 w-4/5 rounded bg-surfaceMuted" />
          </div>
          <p className="tabular self-end text-xs text-muted">Page {pageIndex + 1}</p>
        </div>
      )}
    </div>
  );
}
