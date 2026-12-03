import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminAiPage() {
  const stats = [
    { label: "AI actions today", value: "6,120" },
    { label: "Avg. response time", value: "1.8s" },
    { label: "Token spend (MTD)", value: "$1,204" },
    { label: "Error rate", value: "0.4%" },
  ];
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">AI</h1>
      <p className="mt-1 text-sm text-muted">Model usage and health across AI PDF and Student Mode.</p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted">{s.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-display text-xl font-semibold">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
