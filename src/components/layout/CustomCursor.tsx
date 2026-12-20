import { useEffect, useRef } from 'react';

/** Cursor discreto: ponto dourado + anel atrasado com micro-label contextual. Só desktop/ponteiro fino. */
export default function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ok = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
    if (!ok) return;
    document.documentElement.classList.add('has-cursor');
    const pos = { x: -100, y: -100, rx: -100, ry: -100 };
    let raf = 0;
    const move = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      const t = e.target as HTMLElement | null;
      const typing = !!t?.closest('input, textarea, select');
      const hit = t?.closest<HTMLElement>('a, button, [data-cursor]');
      dot.current?.classList.toggle('is-hidden', typing);
      ring.current?.classList.toggle('is-hidden', typing);
      ring.current?.classList.toggle('is-hover', !!hit && !typing);
      if (label.current) label.current.textContent = hit?.dataset.cursor ?? (hit ? 'VER' : '');
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      pos.rx += (pos.x - pos.rx) * 0.16;
      pos.ry += (pos.y - pos.ry) * 0.16;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${pos.rx}px,${pos.ry}px,0)`;
    };
    const leave = () => {
      dot.current?.classList.add('is-hidden');
      ring.current?.classList.add('is-hidden');
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(loop);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring hidden [@media(pointer:fine)]:grid" aria-hidden="true">
        <span ref={label} />
      </div>
      <div ref={dot} className="cursor-dot hidden [@media(pointer:fine)]:block" aria-hidden="true" />
    </>
  );
}
