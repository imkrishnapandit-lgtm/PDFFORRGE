import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <FileQuestion className="h-9 w-9 text-muted" />
      <h1 className="font-display text-2xl font-semibold">Page not found</h1>
      <p className="max-w-sm text-sm text-muted">The page you're looking for doesn't exist or may have moved.</p>
      <Button asChild className="mt-2">
        <Link href="/">Back to homepage</Link>
      </Button>
    </div>
  );
}
