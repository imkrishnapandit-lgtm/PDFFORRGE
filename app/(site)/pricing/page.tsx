import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Flexible plan config — swap this for a fetched pricing response later
// without touching the layout below.
const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    tagline: "For occasional PDF work.",
    features: ["25 MB file limit", "Core PDF tools", "5 AI actions / month", "Files auto-deleted after 1h"],
    cta: "Start for free",
    href: "/register",
  },
  {
    id: "pro",
    name: "Pro",
    price: "$12",
    period: "/ month",
    tagline: "For regular, higher-volume use.",
    features: ["1 GB file limit", "All PDF tools + OCR", "Unlimited AI actions", "Batch processing", "Priority processing"],
    cta: "Start Pro trial",
    href: "/register",
    highlighted: true,
  },
  {
    id: "business",
    name: "Business",
    price: "$39",
    period: "/ month",
    tagline: "For teams that need API access.",
    features: ["Everything in Pro", "Developer API access", "Shared team folders", "Admin & audit controls", "Priority support"],
    cta: "Talk to sales",
    href: "/register",
  },
] as const;

const COMPARISON_ROWS = [
  { label: "File size limit", free: "25 MB", pro: "1 GB", business: "1 GB" },
  { label: "AI actions", free: "5 / month", pro: "Unlimited", business: "Unlimited" },
  { label: "Batch processing", free: "—", pro: "Included", business: "Included" },
  { label: "API access", free: "—", pro: "—", business: "Included" },
  { label: "Team members", free: "1", pro: "1", business: "Up to 20" },
];

const FAQS = [
  { q: "Can I change plans later?", a: "Yes, upgrade or downgrade at any time — changes apply on your next billing cycle." },
  { q: "Is there a free trial for Pro?", a: "Yes, Pro includes a 7-day trial with full access before you're charged." },
  { q: "Do you offer refunds?", a: "We offer a 14-day money-back guarantee on all paid plans." },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Simple pricing, no surprises</h1>
        <p className="mt-3 text-muted">Start free. Upgrade only when you need more room.</p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={
              "highlighted" in plan && plan.highlighted
                ? "relative rounded-md border-2 border-signal bg-surface p-6"
                : "relative rounded-md border border-border bg-surface p-6"
            }
          >
            {"highlighted" in plan && plan.highlighted && (
              <Badge className="absolute -top-3 left-6">Most popular</Badge>
            )}
            <h2 className="font-display text-lg font-semibold">{plan.name}</h2>
            <p className="mt-1 text-sm text-muted">{plan.tagline}</p>
            <p className="mt-4 flex items-baseline gap-1">
              <span className="font-display text-3xl font-semibold">{plan.price}</span>
              <span className="text-sm text-muted">{plan.period}</span>
            </p>
            <Button className="mt-5 w-full" variant={"highlighted" in plan && plan.highlighted ? "primary" : "secondary"} asChild>
              <Link href={plan.href}>{plan.cta}</Link>
            </Button>
            <ul className="mt-6 space-y-2.5">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-20">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-center">Compare plans</h2>
        <div className="mt-8 overflow-x-auto rounded-md border border-border">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="bg-surfaceMuted text-left">
                <th className="p-4 font-medium">Feature</th>
                <th className="p-4 font-medium">Free</th>
                <th className="p-4 font-medium">Pro</th>
                <th className="p-4 font-medium">Business</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label} className="border-t border-border">
                  <td className="p-4 text-muted">{row.label}</td>
                  <td className="p-4">{row.free}</td>
                  <td className="p-4">{row.pro}</td>
                  <td className="p-4">{row.business}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mx-auto mt-20 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-center">Questions</h2>
        <div className="mt-8 divide-y divide-border rounded-md border border-border">
          {FAQS.map((item) => (
            <details key={item.q} className="p-5">
              <summary className="focus-ring cursor-pointer list-none font-medium marker:content-none">{item.q}</summary>
              <p className="mt-2 text-sm text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>

      <div className="mt-20 flex flex-col items-center gap-4 rounded-md bg-ink px-6 py-14 text-center text-paper-fixed">
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">Ready when you are</h2>
        <Button size="lg" className="bg-paper-fixed text-ink hover:bg-paper-fixed/90" asChild>
          <Link href="/register">Get started for free</Link>
        </Button>
      </div>
    </div>
  );
}
