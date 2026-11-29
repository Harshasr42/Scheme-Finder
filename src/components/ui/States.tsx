import type { ReactNode } from "react";
import { AlertTriangle, type LucideIcon } from "lucide-react";
import { Button } from "./Button";

type ErrorProps = { title: string; message: string; onRetry?: () => void; retryLabel?: string };

/** Says what failed and offers the fix. Never shown as a verdict. */
export function ErrorState({ title, message, onRetry, retryLabel = "Try again" }: ErrorProps) {
  return (
    <div role="alert" className="rounded-panel border border-danger-line bg-danger-soft p-4 sm:p-5">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden />
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-ink">{title}</h3>
          <p className="mt-1 text-sm text-ink-muted">{message}</p>
          {onRetry && (
            <Button variant="danger" size="sm" className="mt-3" onClick={onRetry}>
              {retryLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

type EmptyProps = { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode };

/** An empty result is an invitation to act: say what to try next. */
export function EmptyState({ icon: Icon, title, children, action }: EmptyProps) {
  return (
    <div className="rounded-panel border border-dashed border-line-strong px-4 py-8 text-center">
      <Icon className="mx-auto size-6 text-ink-faint" aria-hidden />
      <h3 className="mt-3 text-base font-semibold text-ink">{title}</h3>
      {children && <div className="mx-auto mt-1 max-w-sm text-sm text-ink-muted">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
