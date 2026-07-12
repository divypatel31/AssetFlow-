// client/src/components/org/Toast.tsx
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';

type ToastVariant = 'success' | 'error';
interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  pushToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>');
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const dismiss = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    clearTimeout(timers.current[id]);
    delete timers.current[id];
  }, []);

  const pushToast = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      const id = Math.random().toString(36).slice(2, 9);
      setToasts((t) => [...t, { id, message, variant }]);
      timers.current[id] = setTimeout(() => dismiss(id), 4000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2 w-80">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`shadow-lg rounded-xl border-1 border-solid px-4 py-3 flex items-start gap-2.5 bg-white ${
              t.variant === 'error' ? 'border-[#e7000b]/20' : 'border-neutral-200'
            }`}
          >
            <div
              className={`size-5 shrink-0 rounded-full flex items-center justify-center mt-0.5 ${
                t.variant === 'error' ? 'bg-rose-50 text-[#e7000b]' : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {t.variant === 'error' ? <AlertTriangle className="size-3" /> : <Check className="size-3" />}
            </div>
            <div className="flex-1 text-sm leading-5">{t.message}</div>
            <button onClick={() => dismiss(t.id)} className="text-neutral-400">
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}