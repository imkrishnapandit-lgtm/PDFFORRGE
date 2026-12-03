import { Users, FileText, ListChecks, HardDrive, Sparkles, DollarSign } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const CARDS = [
  { label: "Users", value: "8,214", icon: Users },
  { label: "Files processed", value: "412,908", icon: FileText },
  { label: "Active jobs", value: "37", icon: ListChecks },
  { label: "Storage used", value: "3.8 TB", icon: HardDrive },
  { label: "AI actions today", value: "6,120", icon: Sparkles },
  { label: "Revenue (MTD)", value: "$28,410", icon: DollarSign },
];

export default function AdminOverviewPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Overview</h1>
      <p className="mt-1 text-sm text-muted">Platform-wide metrics. Visible to admins only.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((card) => (
          <Card key={card.label}>
            <CardContent className="flex items-center justify-between pt-5">
              <div>
                <p className="text-sm text-muted">{card.label}</p>
                <p className="mt-1 font-display text-2xl font-semibold">{card.value}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded bg-signal/10 text-signal">
                <card.icon className="h-5 w-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
