"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createShareLink } from "@/lib/api/sharing";
import { ShareLink } from "@/types";

export function ShareModal({ fileId, trigger }: { fileId: string; trigger: React.ReactNode }) {
  const [expiresInDays, setExpiresInDays] = useState("7");
  const [password, setPassword] = useState("");
  const [allowDownload, setAllowDownload] = useState(true);
  const [link, setLink] = useState<ShareLink | null>(null);
  const [copied, setCopied] = useState(false);
  const [creating, setCreating] = useState(false);

  async function handleCreate() {
    setCreating(true);
    try {
      const created = await createShareLink({
        fileId,
        expiresInDays: expiresInDays ? Number(expiresInDays) : undefined,
        password: password || undefined,
        allowDownload,
      });
      setLink(created);
    } finally {
      setCreating(false);
    }
  }

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) {
          setLink(null);
          setCopied(false);
        }
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title="Share this file" description="Anyone with the link can view it under the rules you set below.">
        {link ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded border border-border bg-surfaceMuted p-2.5">
              <span className="flex-1 truncate text-sm">{link.url}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Copy link"
                onClick={() => {
                  navigator.clipboard.writeText(link.url);
                  setCopied(true);
                }}
              >
                {copied ? <Check className="h-4 w-4 text-ok" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted">
              {link.passwordProtected ? "Password protected. " : ""}
              {link.expiresAt ? `Expires ${new Date(link.expiresAt).toLocaleDateString()}.` : "No expiration."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="expires">Expires in (days)</Label>
              <Input id="expires" type="number" min={0} value={expiresInDays} onChange={(e) => setExpiresInDays(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="share-password">Password (optional)</Label>
              <Input id="share-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 rounded border-border" checked={allowDownload} onChange={(e) => setAllowDownload(e.target.checked)} />
              Allow download
            </label>
            <Button className="w-full" onClick={handleCreate} disabled={creating}>
              {creating ? "Generating link…" : "Generate link"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
