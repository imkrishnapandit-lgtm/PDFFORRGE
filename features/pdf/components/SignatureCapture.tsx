"use client";
import { useRef, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SIGNATURE_FONTS = ["font-display italic", "font-body italic", "font-mono"];

export function SignatureCapture({ onConfirm }: { onConfirm: (dataUrl: string) => void }) {
  const [typedName, setTypedName] = useState("");
  const [fontIndex, setFontIndex] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);

  function getCanvasContext() {
    const canvas = canvasRef.current;
    return canvas?.getContext("2d") ?? null;
  }

  function startDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    drawing.current = true;
    const ctx = getCanvasContext();
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
  }

  function moveDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const ctx = getCanvasContext();
    if (!ctx) return;
    ctx.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctx.strokeStyle = "#14171c";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.stroke();
    setHasDrawing(true);
  }

  function endDraw() {
    drawing.current = false;
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    const ctx = getCanvasContext();
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawing(false);
  }

  return (
    <Tabs defaultValue="draw">
      <TabsList>
        <TabsTrigger value="draw">Draw</TabsTrigger>
        <TabsTrigger value="type">Type</TabsTrigger>
        <TabsTrigger value="upload">Upload</TabsTrigger>
      </TabsList>

      <TabsContent value="draw" className="mt-4">
        <canvas
          ref={canvasRef}
          width={400}
          height={160}
          className="w-full touch-none rounded border border-border bg-surface"
          onPointerDown={startDraw}
          onPointerMove={moveDraw}
          onPointerUp={endDraw}
          onPointerLeave={endDraw}
          role="img"
          aria-label="Draw your signature"
        />
        <div className="mt-3 flex justify-between">
          <Button variant="ghost" size="sm" onClick={clearCanvas}>
            Clear
          </Button>
          <Button
            size="sm"
            disabled={!hasDrawing}
            onClick={() => canvasRef.current && onConfirm(canvasRef.current.toDataURL())}
          >
            Use this signature
          </Button>
        </div>
      </TabsContent>

      <TabsContent value="type" className="mt-4">
        <Input placeholder="Type your name" value={typedName} onChange={(e) => setTypedName(e.target.value)} />
        <div className="mt-3 flex items-center justify-center rounded border border-border bg-surface p-6">
          <p className={cn("text-3xl", SIGNATURE_FONTS[fontIndex])}>{typedName || "Your signature"}</p>
        </div>
        <div className="mt-3 flex justify-between">
          <Button variant="ghost" size="sm" onClick={() => setFontIndex((i) => (i + 1) % SIGNATURE_FONTS.length)}>
            Change style
          </Button>
          <Button
            size="sm"
            disabled={!typedName.trim()}
            onClick={() => {
              // Render typed text onto a canvas so the caller always gets a data URL.
              const canvas = document.createElement("canvas");
              canvas.width = 400;
              canvas.height = 120;
              const ctx = canvas.getContext("2d");
              if (ctx) {
                ctx.font = "italic 36px serif";
                ctx.fillStyle = "#14171c";
                ctx.fillText(typedName, 20, 70);
              }
              onConfirm(canvas.toDataURL());
            }}
          >
            Use this signature
          </Button>
        </div>
      </TabsContent>

      <TabsContent value="upload" className="mt-4">
        <input
          type="file"
          accept="image/png,image/jpeg"
          aria-label="Upload signature image"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => setUploadedPreview(reader.result as string);
            reader.readAsDataURL(file);
          }}
        />
        {uploadedPreview && (
          <div className="mt-3 flex flex-col items-center gap-3 rounded border border-border bg-surface p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={uploadedPreview} alt="Uploaded signature preview" className="max-h-24" />
            <Button size="sm" onClick={() => onConfirm(uploadedPreview)}>
              Use this signature
            </Button>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
