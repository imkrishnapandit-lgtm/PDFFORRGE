"use client";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <AlertTriangle className="h-8 w-8 text-danger" />
      <h1 className="font-display text-xl font-semibold">Something went wrong</h1>
      <p className="max-w-sm text-sm text-muted">
        This page hit an unexpected error. You can try again, or head back to the homepage.
      </p>
      <div className="mt-2 flex gap-2">
        <Button onClick={() => reset()}>Try again</Button>
        <Button variant="secondary" asChild>
          <a href="/">Go home</a>
        </Button>
      </div>
    </div>
  );
}
