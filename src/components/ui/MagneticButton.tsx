import { useRef, type ReactNode, type ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  strength?: number;
}

/** Atração magnética contida (máx. ~5px) — só em ponteiro fino. */
export default function MagneticButton({ children, strength = 5, className = '', ...rest }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const fine = typeof window !== 'undefined' && window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
  return (
    <button
      ref={ref}
      className={className}
      style={{ transition: 'transform 0.7s var(--ease), color 0.6s var(--ease), border-color 0.6s var(--ease)' }}
      onPointerMove={(e) => {
        if (!fine || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 2 * strength;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 2 * strength;
        ref.current.style.transform = `translate(${x}px, ${y}px)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = '';
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
