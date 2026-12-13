import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useScrollLock } from '../hooks/useScrollLock';

export interface ModalShellProps {
  labelledBy?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
  disableDismiss?: boolean;
  onClose: () => void;
  backdropClassName?: string;
  panelClassName?: string;
  handleClassName?: string;
  children: ReactNode;
}

/** Shared accessible modal dialog shell with scroll lock, focus trap, and Escape/backdrop close. */
export function ModalShell({
  labelledBy,
  initialFocusRef,
  disableDismiss = false,
  onClose,
  backdropClassName = 'fixed inset-0 z-50 flex items-end justify-center bg-ink/80 backdrop-blur-md sm:items-center sm:p-4',
  panelClassName = 'max-w-md p-6 sm:rounded-2xl',
  handleClassName = 'mb-4 sm:hidden',
  children,
}: ModalShellProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useScrollLock(true);
  useFocusTrap(dialogRef, true, initialFocusRef);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !disableDismiss) {
        onClose();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [disableDismiss, onClose]);

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !disableDismiss) {
          onClose();
        }
      }}
      className={backdropClassName}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`glass-strong safe-bottom max-h-dvh w-full overflow-y-auto rounded-t-3xl text-ivory ${panelClassName}`}
      >
        <div
          aria-hidden="true"
          className={`mx-auto h-1 w-10 rounded-full bg-white/25 ${handleClassName}`}
        />
        {children}
      </div>
    </div>,
    document.body
  );
}
