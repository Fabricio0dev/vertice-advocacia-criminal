import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const timer = useRef<number>(0);
  const show = useCallback((m: string) => {
    setMsg(m);
    setVisible(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setVisible(false), 2800);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-6 left-1/2 z-[140] -translate-x-1/2 transition-all duration-500"
        style={{ opacity: visible ? 1 : 0, transform: `translate(-50%, ${visible ? 0 : 12}px)` }}
      >
        {msg && (
          <div className="flex items-center gap-3 border border-[var(--border-active)] bg-graphite px-5 py-3">
            <span className="h-1.5 w-1.5 bg-gold" />
            <span className="mono-label text-ink">{msg}</span>
          </div>
        )}
      </div>
    </ToastCtx.Provider>
  );
}
