"use client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function AdminSettingsPage() {
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Platform settings</h1>
      <p className="mt-1 text-sm text-muted">Global configuration. Changes apply to all users.</p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Limits</CardTitle>
          <CardDescription>Default file size limits by plan.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="free-limit">Free plan limit (MB)</Label>
            <Input id="free-limit" type="number" defaultValue={25} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pro-limit">Pro plan limit (MB)</Label>
            <Input id="pro-limit" type="number" defaultValue={1024} />
          </div>
          <Button size="sm">Save changes</Button>
        </CardContent>
      </Card>
    </div>
  );
}
