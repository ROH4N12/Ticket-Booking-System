import { CheckCircle2, X } from 'lucide-react';

export interface ToastItem {
  id: number;
  message: string;
}

export interface ToastViewportProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
  onPause: (id: number) => void;
  onResume: (id: number) => void;
}

export function ToastViewport({
  toasts,
  onDismiss,
  onPause,
  onResume,
}: ToastViewportProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Notifications"
      className="toast-viewport pointer-events-none fixed right-4 left-4 z-60 flex flex-col items-center gap-2 sm:left-auto sm:w-96 sm:items-end"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          data-toast=""
          onMouseEnter={() => onPause(toast.id)}
          onMouseLeave={() => onResume(toast.id)}
          onFocus={() => onPause(toast.id)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              onResume(toast.id);
            }
          }}
          className="glass-strong toast-enter pointer-events-auto flex w-full items-center justify-between gap-3 rounded-2xl border-available/30 px-4 py-3 text-sm text-ivory"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-available"
              aria-hidden="true"
            />
            <span className="text-sm font-medium text-ivory">
              {toast.message}
            </span>
          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(toast.id)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full p-1 text-mist transition-colors hover:bg-white/10 hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-0 sm:min-w-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
