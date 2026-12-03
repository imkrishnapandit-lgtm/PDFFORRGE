import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminStoragePage() {
  const buckets = [
    { label: "Uploads (pending processing)", used: "412 GB", cap: "1 TB" },
    { label: "Processed results", used: "2.1 TB", cap: "4 TB" },
    { label: "User cloud storage", used: "1.3 TB", cap: "5 TB" },
  ];
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Storage</h1>
      <p className="mt-1 text-sm text-muted">Storage usage by bucket.</p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {buckets.map((b) => (
          <Card key={b.label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted">{b.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-display text-xl font-semibold">{b.used} <span className="text-sm font-normal text-muted">/ {b.cap}</span></p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
