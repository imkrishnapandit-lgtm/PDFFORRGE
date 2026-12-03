import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function UsagePage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Usage</h1>
      <p className="mt-1 text-sm text-muted">Track how much of your plan you've used this cycle.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          { label: "Files processed", used: 128, limit: 500 },
          { label: "AI actions", used: 34, limit: 50 },
          { label: "Storage", used: 1.2, limit: 5, unit: "GB" },
          { label: "API requests", used: 4281, limit: 10000 },
        ].map((item) => (
          <Card key={item.label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted">{item.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-display text-xl font-semibold">
                {item.used}
                {item.unit ?? ""} <span className="text-sm font-normal text-muted">/ {item.limit}{item.unit ?? ""}</span>
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surfaceMuted">
                <div
                  className="h-full rounded-full bg-signal"
                  style={{ width: `${Math.min(100, (item.used / item.limit) * 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
