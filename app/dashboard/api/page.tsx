"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Copy, Trash2, Key } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { listApiKeys, createApiKey, revokeApiKey } from "@/lib/api/api-keys";
import { formatRelativeTime } from "@/lib/utils";

export default function ApiDashboardPage() {
  const queryClient = useQueryClient();
  const { data: keys = [], isLoading } = useQuery({ queryKey: ["api-keys"], queryFn: listApiKeys });
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [keyName, setKeyName] = useState("");
  const [open, setOpen] = useState(false);

  const createMutation = useMutation({
    mutationFn: () => createApiKey(keyName || "New key"),
    onSuccess: ({ secret }) => {
      setNewSecret(secret);
      queryClient.invalidateQueries({ queryKey: ["api-keys"] });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => revokeApiKey(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["api-keys"] }),
  });

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">API</h1>
      <p className="mt-1 text-sm text-muted">Developer access for connecting PDFForge to your own software.</p>

      <div className="mt-4 rounded-xl border border-border bg-surfaceMuted p-4 text-sm leading-6 text-muted">
        <p><strong className="text-foreground">What is the API?</strong> It lets another app or script request PDF processing automatically. You do not need an API key to use PDFForge in a phone or computer browser.</p>
        <p className="mt-2">This API key panel is still a preview; keys created here do not yet authorize external PDF requests.</p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted">Requests this month</p>
            <p className="mt-1 font-display text-2xl font-semibold">4,281</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted">Success rate</p>
            <p className="mt-1 font-display text-2xl font-semibold">99.6%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted">Active keys</p>
            <p className="mt-1 font-display text-2xl font-semibold">{keys.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-8">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>API keys</CardTitle>
            <CardDescription>Secrets are shown once, at creation.</CardDescription>
          </div>
          <Dialog
            open={open}
            onOpenChange={(v) => {
              setOpen(v);
              if (!v) setNewSecret(null);
            }}
          >
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4" /> New key
              </Button>
            </DialogTrigger>
            <DialogContent title={newSecret ? "Save your secret key" : "Create API key"} description={newSecret ? "This is the only time you'll see this key." : "Give it a name so you can recognize it later."}>
              {newSecret ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 rounded border border-border bg-surfaceMuted p-3 font-mono text-xs">
                    <span className="truncate">{newSecret}</span>
                    <Button variant="ghost" size="icon" aria-label="Copy secret key" onClick={() => navigator.clipboard.writeText(newSecret)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button className="w-full" onClick={() => setOpen(false)}>
                    Done
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="key-name">Key name</Label>
                    <Input id="key-name" placeholder="e.g. Production" value={keyName} onChange={(e) => setKeyName(e.target.value)} />
                  </div>
                  <Button className="w-full" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Creating…" : "Create key"}
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted">Loading keys…</p>
          ) : keys.length === 0 ? (
            <p className="text-sm text-muted">No API keys yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {keys.map((key) => (
                <li key={key.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded bg-surfaceMuted text-muted">
                      <Key className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">{key.name}</p>
                      <p className="text-xs text-muted">
                        {key.keyPreview} · Created {formatRelativeTime(new Date(key.createdAt))}
                        {key.lastUsedAt && ` · Last used ${formatRelativeTime(new Date(key.lastUsedAt))}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={key.status === "active" ? "ok" : "muted"}>{key.status}</Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Revoke ${key.name}`}
                      onClick={() => revokeMutation.mutate(key.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
