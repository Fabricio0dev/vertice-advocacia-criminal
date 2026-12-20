import { useEffect, useRef, useState } from 'react';

/** Preloader ≤ 1.4s: monograma desenhado + contador 00→100 + abertura em cortina. */
export default function Preloader({ reduced, onDone }: { reduced: boolean; onDone: () => void }) {
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (reduced) {
      setGone(true);
      doneRef.current();
      return;
    }
    const start = performance.now();
    const DUR = 1100;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DUR);
      setCount(Math.round((1 - Math.pow(1 - p, 2)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setLeaving(true);
        doneRef.current();
        window.setTimeout(() => setGone(true), 900);
      }
    };
    raf = requestAnimationFrame(tick);
    // salvaguarda: nunca trava a visualização
    const safety = window.setTimeout(() => {
      setLeaving(true);
      doneRef.current();
      window.setTimeout(() => setGone(true), 900);
    }, 2200);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(safety);
    };
  }, [reduced]);

  if (gone) return null;
  return (
    <div
      className="fixed inset-0 z-[180] flex items-center justify-center bg-void"
      style={{ clipPath: leaving ? 'inset(0 0 100% 0)' : 'inset(0 0 0 0)', transition: 'clip-path 0.9s cubic-bezier(0.76,0,0.24,1)' }}
      aria-hidden="true"
    >
      <div className="flex flex-col items-center gap-8">
        <svg width="84" height="84" viewBox="0 0 40 40" fill="none">
          <path d="M6 9 L20 33 L34 9" stroke="#C8A96E" strokeWidth="0.8" pathLength={1} className="mono-draw" />
          <path d="M13 9 L20 21 L27 9" stroke="#F2EFE9" strokeWidth="0.6" opacity="0.7" pathLength={1} className="mono-draw mono-draw-2" />
          <path d="M3 9 H37" stroke="#F2EFE9" strokeWidth="0.4" opacity="0.35" pathLength={1} className="mono-draw mono-draw-3" />
        </svg>
        <div className="flex items-center gap-4">
          <span className="mono-label text-mute">VÉRTICE</span>
          <span className="h-px w-16 bg-[var(--border-hairline)]">
            <span className="block h-px bg-gold" style={{ width: `${count}%` }} />
          </span>
          <span className="mono-label w-8 text-right tabular-nums text-ink">{String(count).padStart(2, '0')}</span>
        </div>
      </div>
    </div>
  );
}
