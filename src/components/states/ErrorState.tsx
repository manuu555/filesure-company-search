import { AlertCircle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  title: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <section
      role="alert"
      className="rounded-2xl border border-[var(--color-error-border)] bg-[var(--color-surface)] px-6 py-10 text-center shadow-[var(--shadow-xs)] sm:px-10"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[var(--color-error)]">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>

      <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
        {title}
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-text-secondary)]">
        {message}
      </p>

      {onRetry && (
        <div className="mt-5">
          <Button variant="outline" onClick={onRetry}>
            <RotateCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry loading registry</span>
          </Button>
        </div>
      )}
    </section>
  );
}
