import { Compass, Crosshair, Gauge, Lock } from 'lucide-react';
import { differentials } from '../../data/siteContent';
import Reveal from '../ui/Reveal';

const icons = [Compass, Lock, Crosshair, Gauge];

export default function DifferentialsSection() {
  return (
    <section aria-labelledby="diff-title" className="relative border-t border-[var(--border-hairline)] bg-void py-24 md:py-36">
      <div className="mx-auto max-w-[1600px] px-6 md:px-10 lg:px-14">
        <Reveal as="p" className="mono-label text-gold">06 / Diferenciais institucionais</Reveal>
        <Reveal as="h2" delay={80} className="font-display mt-5 max-w-[18ch] text-[clamp(2.2rem,5vw,4.6rem)] leading-[0.98] text-ink">
          <span id="diff-title">Compromissos, não <span className="serif-accent text-gold-light">promessas.</span></span>
        </Reveal>
        <ol className="mt-16 md:mt-24">
          {differentials.map((d, i) => {
            const Icon = icons[i];
            return (
              <li key={d.index} className="diff-item group relative">
                <Reveal variant="rule-x" className="h-px w-full bg-[var(--border-hairline)]" delay={i * 90} />
                <div className="grid grid-cols-[auto_1fr] items-start gap-x-6 gap-y-3 py-9 md:grid-cols-[minmax(160px,0.6fr)_1fr_1.2fr_auto] md:items-center md:gap-x-10 md:py-12">
                  <span className="outline-num text-[clamp(4.5rem,9vw,9rem)]" aria-hidden="true">{d.index}</span>
                  <h3 className="font-display text-[clamp(1.5rem,2.4vw,2.3rem)] leading-[1.05] text-ink">{d.title}</h3>
                  <p className="col-span-2 max-w-[48ch] text-[15px] text-ash md:col-span-1">{d.text}</p>
                  <Icon size={20} strokeWidth={1.25} className="hidden text-mute transition-colors duration-500 group-hover:text-gold md:block" aria-hidden="true" />
                </div>
              </li>
            );
          })}
          <Reveal as="li" variant="rule-x" className="h-px w-full bg-[var(--border-hairline)]" aria-hidden="true" />
        </ol>
        <p className="mt-8 text-[12.5px] text-mute">Sem estatísticas, taxas de êxito ou números de processos: diferenciais apresentados como compromissos qualitativos demonstrativos.</p>
      </div>
    </section>
  );
}
