import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { contact, nav } from '../../data/siteContent';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { goTo } from './Header';

export default function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!open) {
      setShown(false);
      return;
    }
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [open]);
  useFocusTrap(open, ref, onClose);

  return createPortal(
    <div
      ref={ref}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-0 z-[130] flex flex-col bg-void px-6 pb-8 pt-5"
      style={{
        visibility: open ? 'visible' : 'hidden',
        clipPath: shown ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)',
        transition: 'clip-path 0.8s var(--ease), visibility 0s linear ' + (open ? '0s' : '0.8s'),
      }}
      data-lenis-prevent
    >
      <div className="flex h-11 items-center justify-between">
        <span className="font-display text-[15px] uppercase tracking-[0.28em] text-ink">VÉRTICE</span>
        <button onClick={onClose} className="flex h-11 items-center gap-3" aria-label="Fechar menu">
          <span className="mono-label text-ash">Fechar</span>
          <X size={18} strokeWidth={1.25} />
        </button>
      </div>
      <nav aria-label="Menu móvel" className="mt-12 flex-1">
        <ol>
          {nav.map((n, i) => (
            <li
              key={n.id}
              className="border-b border-[var(--border-hairline)]"
              style={{
                opacity: shown ? 1 : 0,
                transform: shown ? 'none' : 'translateY(24px)',
                transition: `opacity 0.8s var(--ease) ${0.15 + i * 0.06}s, transform 0.9s var(--ease) ${0.15 + i * 0.06}s`,
              }}
            >
              <a
                href={`#${n.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                  window.setTimeout(() => goTo(n.id), 120);
                }}
                className="flex items-baseline gap-5 py-4"
              >
                <span className="mono-label text-gold">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-display text-[2.3rem] leading-none text-ink">{n.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="space-y-2 text-[13px] text-ash">
        <p>{contact.email}</p>
        <p>{contact.phone}</p>
        <p className="mono-label pt-3 text-mute">Site demonstrativo · marca fictícia</p>
      </div>
    </div>,
    document.body,
  );
}
