import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap';

interface Props {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  variant?: 'drawer' | 'modal';
  children: ReactNode;
}

/** Diálogo acessível (drawer lateral ou modal central) com trap de foco, Esc e clique fora. */
export default function Dialog({ open, onClose, labelledBy, variant = 'drawer', children }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = window.setTimeout(() => setMounted(false), 650);
    return () => window.clearTimeout(t);
  }, [open]);

  useFocusTrap(open, panel, onClose);

  if (!mounted) return null;
  return createPortal(
    <>
      <div className={`dialog-backdrop ${shown ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`${variant === 'drawer' ? 'drawer-panel' : 'modal-panel'} ${shown ? 'is-open' : ''}`}
        data-lenis-prevent
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-5 z-10 inline-flex h-11 w-11 items-center justify-center border border-[var(--border-hairline)] text-ash transition-colors duration-500 hover:border-[var(--border-active)] hover:text-ink"
          aria-label="Fechar"
          data-cursor="FECHAR"
        >
          <X size={18} strokeWidth={1.25} />
        </button>
        {children}
      </div>
    </>,
    document.body,
  );
}
