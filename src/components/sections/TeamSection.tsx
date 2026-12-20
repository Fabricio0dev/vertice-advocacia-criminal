import { ArrowUpRight } from 'lucide-react';
import { team, type Attorney } from '../../data/siteContent';
import PortraitPlaceholder from '../ui/PortraitPlaceholder';
import Reveal from '../ui/Reveal';

export default function TeamSection({ onOpen }: { onOpen: (p: Attorney) => void }) {
  return (
    <section id="equipe" aria-labelledby="team-title" className="relative border-t border-[var(--border-hairline)] bg-carbon py-24 md:py-36">
      <div className="mx-auto max-w-[1600px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-8 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <Reveal as="p" className="mono-label text-gold">05 / Profissionais</Reveal>
            <Reveal as="h2" delay={80} className="font-display mt-5 max-w-[14ch] text-[clamp(2.2rem,5vw,4.6rem)] leading-[0.98] text-ink">
              <span id="team-title">Sócios e equipe <span className="serif-accent text-gold-light">responsável.</span></span>
            </Reveal>
          </div>
          <Reveal as="p" delay={160} className="max-w-[46ch] text-[15px] text-ash md:justify-self-end">
            Perfis inteiramente fictícios, apresentados apenas para demonstrar a composição editorial. Retratos ilustrativos — substitua por fotografia de estúdio real.
          </Reveal>
        </div>
        <ul className="mt-14 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {team.map((p, i) => (
            <li key={p.id}>
              <button className="group block w-full text-left" onClick={() => onOpen(p)} data-cursor="VER" aria-label={`Ver biografia demonstrativa de ${p.name}`}>
                <Reveal variant="clip-reveal" delay={i * 110} className="relative aspect-[3/4] overflow-hidden border border-[var(--border-hairline)]">
                  <div className="h-full w-full grayscale contrast-125 transition-[filter,transform] duration-[1.2s] ease-[var(--ease)] group-hover:scale-[1.03] group-hover:grayscale-[0.55] group-hover:sepia-[0.25]">
                    <PortraitPlaceholder person={p} />
                  </div>
                  <span className="mono-label absolute left-4 top-4 border border-[var(--border-active)] bg-[rgba(5,5,6,0.6)] px-2 py-1 text-[9.5px] text-gold">
                    Perfil demonstrativo
                  </span>
                  <span className="absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center border border-[var(--border-hairline)] bg-[rgba(5,5,6,0.5)] text-ink opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    <ArrowUpRight size={16} strokeWidth={1.25} />
                  </span>
                </Reveal>
                <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
                  <p className="font-display text-[1.35rem] leading-tight text-ink">{p.name}</p>
                  <p className="mt-1 text-[13.5px] text-ash">{p.role}</p>
                  <p className="mt-1 text-[13.5px] text-ash">{p.focus}</p>
                  <p className="mono-label mt-3 text-[10px] text-mute">OAB demonstrativa — exemplo</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
