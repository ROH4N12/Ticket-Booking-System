import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ToastViewport, type ToastItem } from './ToastViewport';

const TOAST_DURATION_MS = 5000;
const MAX_TOASTS = 3;

export interface ToastContextValue {
  showToast: (message: string) => void;
  clearToasts: () => void;
}

const NOOP_TOAST_CONTEXT: ToastContextValue = {
  showToast: () => {},
  clearToasts: () => {},
};

const ToastContext = createContext<ToastContextValue>(NOOP_TOAST_CONTEXT);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastsRef = useRef<ToastItem[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  const clearTimer = useCallback((id: number) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const dismissToast = useCallback(
    (id: number) => {
      clearTimer(id);
      const next = toastsRef.current.filter((item) => item.id !== id);
      toastsRef.current = next;
      setToasts(next);
    },
    [clearTimer]
  );

  const scheduleTimer = useCallback(
    (id: number) => {
      clearTimer(id);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, TOAST_DURATION_MS);
      timersRef.current.set(id, timer);
    },
    [clearTimer, dismissToast]
  );

  const showToast = useCallback(
    (rawMessage: string) => {
      const message = rawMessage.trim();
      if (!message) {
        return;
      }

      const existing = toastsRef.current.find(
        (item) => item.message === message
      );
      if (existing) {
        scheduleTimer(existing.id);
        return;
      }

      const id = nextIdRef.current++;
      let next = [...toastsRef.current, { id, message }];
      if (next.length > MAX_TOASTS) {
        const overflow = next.slice(0, next.length - MAX_TOASTS);
        for (const old of overflow) {
          clearTimer(old.id);
        }
        next = next.slice(-MAX_TOASTS);
      }

      toastsRef.current = next;
      setToasts(next);
      scheduleTimer(id);
    },
    [clearTimer, scheduleTimer]
  );

  const clearToasts = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current.clear();
    toastsRef.current = [];
    setToasts([]);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo(
    () => ({ showToast, clearToasts }),
    [showToast, clearToasts]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport
        toasts={toasts}
        onDismiss={dismissToast}
        onPause={clearTimer}
        onResume={scheduleTimer}
      />
    </ToastContext.Provider>
  );
}

/** Access the toast notification dispatcher (safe no-op outside ToastProvider). */
export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
