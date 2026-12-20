import { useEffect, useRef, useState } from 'react';

/** Marca o elemento como visível uma única vez (para revelações editoriais). */
/**
 * `observarPai`: observa o elemento pai. Necessário quando o próprio alvo começa recortado
 * (clip-path), porque o navegador considera a área recortada como fora da tela.
 */
export function useInView<T extends HTMLElement>(threshold = 0.2, observarPai = false) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = observarPai ? ref.current?.parentElement : ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, observarPai]);
  return [ref, inView] as const;
}
