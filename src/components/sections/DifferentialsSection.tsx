import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass, Crosshair, Gauge, Lock } from 'lucide-react';
import { differentials } from '../../data/siteContent';
import Reveal from '../ui/Reveal';

gsap.registerPlugin(ScrollTrigger);

const icons = [Compass, Lock, Crosshair, Gauge];

/**
 * Cena "Compromissos": no desktop/tablet a seção fica fixada e os 4 compromissos correm na
 * horizontal com a rolagem; o número de cada painel se enche de dourado conforme entra em foco.
 * No celular e na versão estática, vira lista vertical com revelações simples.
 */
export default function DifferentialsSection({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!el || !tr || reduced) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const panels = gsap.utils.toArray<HTMLElement>('.diff-panel', tr);
      const fills = gsap.utils.toArray<HTMLElement>('.diff-fill', tr);
      const distancia = () => tr.scrollWidth - window.innerWidth + 0.12 * window.innerWidth;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${distancia() + window.innerHeight * 0.6}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const i = Math.min(panels.length - 1, Math.floor(self.progress * panels.length * 0.999));
            if (counter.current) counter.current.textContent = String(i + 1).padStart(2, '0');
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            panels.forEach((p, k) => p.classList.toggle('is-focus', k === i));
          },
        },
      });
      tl.to(tr, { x: () => -distancia(), duration: 1 }, 0);
      fills.forEach((f, k) => {
        const ini = k / panels.length;
        tl.fromTo(f, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1 / panels.length }, Math.max(0, ini - 0.08));
      });
      return () => tl.scrollTrigger?.kill();
    });
    return () => mm.revert();
  }, [reduced]);

  return (
    <section ref={root} aria-labelledby="diff-title" className="diff-cena relative overflow-hidden border-t border-[var(--border-hairline)] bg-void py-24 md:flex md:h-screen md:flex-col md:justify-center md:py-0">
      <div className="mx-auto w-full max-w-[1600px] px-6 md:px-10 lg:px-14">
        <div className="flex items-end justify-between gap-8">
          <div>
            <Reveal as="p" className="mono-label text-gold">06 / Diferenciais institucionais</Reveal>
            <Reveal as="h2" delay={80} className="font-display mt-5 max-w-[18ch] text-[clamp(2.2rem,5vw,4.6rem)] leading-[0.98] text-ink">
              <span id="diff-title">Compromissos, não <span className="serif-accent text-gold-light">promessas.</span></span>
            </Reveal>
          </div>
          <p className="mono-label hidden shrink-0 text-ash md:block" aria-hidden="true">
            <span ref={counter} className="text-gold">01</span> / {String(differentials.length).padStart(2, '0')}
          </p>
        </div>
        <span className="mt-8 hidden h-px w-full bg-[var(--border-hairline)] md:block" aria-hidden="true">
          <span ref={bar} className="block h-px w-full origin-left scale-x-0 bg-gold" />
        </span>
      </div>

      <ol ref={track} className="diff-track mx-auto mt-12 grid max-w-[1600px] gap-0 px-6 md:mt-14 md:flex md:w-max md:max-w-none md:gap-[4vw] md:px-[6vw]">
        {differentials.map((d, i) => {
          const Icon = icons[i];
          return (
            <li key={d.index} className="diff-panel relative border-t border-[var(--border-hairline)] py-9 md:w-[min(56vw,760px)] md:border-l md:border-t-0 md:py-2 md:pl-10">
              <div className="relative inline-block" aria-hidden="true">
                <span className="outline-num block text-[clamp(4.5rem,13vw,13rem)] leading-[0.85]">{d.index}</span>
                <span className="diff-fill absolute inset-0 block text-[clamp(4.5rem,13vw,13rem)] leading-[0.85] text-gold">{d.index}</span>
              </div>
              <h3 className="font-display mt-6 text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.05] text-ink">{d.title}</h3>
              <p className="mt-4 max-w-[46ch] text-[15.5px] text-ash">{d.text}</p>
              <Icon size={22} strokeWidth={1.25} className="diff-icon mt-8 text-mute transition-colors duration-700" aria-hidden="true" />
            </li>
          );
        })}
      </ol>
      <p className="mx-auto mt-8 w-full max-w-[1600px] px-6 text-[12.5px] text-mute md:mt-12 md:px-10 lg:px-14">
        Sem estatísticas, taxas de êxito ou números de processos: diferenciais apresentados como compromissos qualitativos demonstrativos.
      </p>
    </section>
  );
}
