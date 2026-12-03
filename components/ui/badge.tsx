import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: "default" | "ember" | "ok" | "muted" }) {
  const styles: Record<string, string> = {
    default: "bg-signal/10 text-signal",
    ember: "bg-ember/10 text-ember",
    ok: "bg-ok/10 text-ok",
    muted: "bg-surfaceMuted text-muted",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
