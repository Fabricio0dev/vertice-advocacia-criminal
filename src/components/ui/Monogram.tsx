interface Props {
  size?: number;
  className?: string;
  draw?: boolean;
}

/** Monograma geométrico VÉRTICE: vértice duplo + eixo. */
export default function Monogram({ size = 28, className = '', draw = false }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <path d="M6 9 L20 33 L34 9" stroke="var(--accent-gold)" strokeWidth="1.4" pathLength={1} className={draw ? 'mono-draw' : ''} />
      <path d="M13 9 L20 21 L27 9" stroke="var(--text-primary)" strokeWidth="1" opacity="0.7" pathLength={1} className={draw ? 'mono-draw mono-draw-2' : ''} />
      <path d="M3 9 H37" stroke="var(--text-primary)" strokeWidth="0.6" opacity="0.35" pathLength={1} className={draw ? 'mono-draw mono-draw-3' : ''} />
    </svg>
  );
}
