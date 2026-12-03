import { LucideIcon, Inbox, ShieldAlert, Lock, ServerCrash, WifiOff, FileWarning } from "lucide-react";
import { Button } from "@/components/ui/button";

function StateShell({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-border px-6 py-16 text-center">
      <Icon className="h-8 w-8 text-muted" />
      <p className="font-medium">{title}</p>
      <p className="max-w-sm text-sm text-muted">{body}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return <StateShell icon={Inbox} title={title} body={body} action={action} />;
}

export function Unauthorized({ onSignIn }: { onSignIn?: () => void }) {
  return (
    <StateShell
      icon={Lock}
      title="Sign in required"
      body="You need to be signed in to view this page."
      action={onSignIn && <Button onClick={onSignIn}>Sign in</Button>}
    />
  );
}

export function Forbidden() {
  return <StateShell icon={ShieldAlert} title="Access denied" body="Your account doesn't have permission to view this page." />;
}

export function ServerError({ onRetry }: { onRetry?: () => void }) {
  return (
    <StateShell
      icon={ServerCrash}
      title="Server error"
      body="Something went wrong on our end. Please try again in a moment."
      action={onRetry && <Button onClick={onRetry}>Retry</Button>}
    />
  );
}

export function NetworkError({ onRetry }: { onRetry?: () => void }) {
  return (
    <StateShell
      icon={WifiOff}
      title="Connection lost"
      body="Check your internet connection and try again."
      action={onRetry && <Button onClick={onRetry}>Retry</Button>}
    />
  );
}

export function FileProcessingError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <StateShell
      icon={FileWarning}
      title="We couldn't process that file"
      body={message}
      action={onRetry && <Button onClick={onRetry}>Try again</Button>}
    />
  );
}
