import type { Attorney } from '../../data/siteContent';

/**
 * Retrato editorial abstrato (silhueta chiaroscuro em SVG) — sem imagens externas.
 * Substitua por fotografia de estúdio real (ver comentário em src/data/siteContent.ts).
 */
export default function PortraitPlaceholder({ person }: { person: Attorney }) {
  const lx = person.light === 'left' ? 20 : 280;
  const id = `p-${person.id}`;
  return (
    <svg viewBox="0 0 300 400" className="h-full w-full" role="img" aria-label={`Retrato demonstrativo de ${person.name}`}>
      <defs>
        <radialGradient id={`${id}-l`} cx={lx / 300} cy="0.3" r="0.9">
          <stop offset="0" stopColor="#5a5a5e" />
          <stop offset="0.45" stopColor="#1a1a1d" />
          <stop offset="1" stopColor="#060607" />
        </radialGradient>
        <linearGradient id={`${id}-s`} x1={person.light === 'left' ? 0 : 1} x2={person.light === 'left' ? 1 : 0} y1="0" y2="0">
          <stop offset="0" stopColor="#bdbab3" />
          <stop offset="0.35" stopColor="#3a3a3e" />
          <stop offset="1" stopColor="#0a0a0c" />
        </linearGradient>
        <filter id={`${id}-g`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.09 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <rect width="300" height="400" fill={`url(#${id}-l)`} />
      {/* silhueta editorial: cabeça + ombros */}
      <g fill={`url(#${id}-s)`}>
        <ellipse cx="150" cy="150" rx="52" ry="64" />
        <path d="M128 205 h44 v26 c0 6 4 10 10 12 l50 16 c28 9 44 30 48 62 l6 79 H-30 l6-79 c4-32 20-53 48-62 l50-16 c6-2 10-6 10-12z" />
      </g>
      <path d="M40 400 L150 300 L260 400" fill="none" stroke="#C8A96E" strokeOpacity="0.25" strokeWidth="1" />
      <text x="24" y="40" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="3" fill="#C8A96E" fillOpacity="0.75">
        {person.initials}
      </text>
      <rect width="300" height="400" filter={`url(#${id}-g)`} />
    </svg>
  );
}
