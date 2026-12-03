import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span className={cn("brand-mark", `brand-mark-${size}`, className)} aria-hidden="true">
      <FileText />
    </span>
  );
}
