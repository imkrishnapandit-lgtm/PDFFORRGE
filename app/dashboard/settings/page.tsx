"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { updateProfile } from "@/lib/api/users";

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Keep the field in sync if the store hydrates after this page has
  // already mounted (e.g. the real session loads a moment after render).
  useEffect(() => {
    if (user) setName(user.name);
  }, [user]);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    try {
      // Persists for real in live mode via PATCH /api/users/me.
      const updated = await updateProfile({ name });
      setUser(user ? { ...user, name: updated.name } : updated);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-muted">Manage your profile and account preferences.</p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>This is how you appear across PDFForge.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={user?.email ?? ""} disabled />
            <p className="text-xs text-muted">Email changes aren't supported yet.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm" onClick={handleSave} disabled={saving || !name.trim()}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
            {saved && <span className="text-sm text-ok">Saved</span>}
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6 border-danger/30">
        <CardHeader>
          <CardTitle className="text-danger">Delete account</CardTitle>
          <CardDescription>This permanently removes your account and files.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="danger" size="sm">
            Delete my account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
