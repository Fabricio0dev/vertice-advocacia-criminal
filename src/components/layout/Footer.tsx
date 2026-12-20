import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp } from 'lucide-react';
import { contact, legal, nav, practiceAreas, brand } from '../../data/siteContent';
import Monogram from '../ui/Monogram';
import { goTo } from './Header';
import { salvarEscolha, useNivelMovimento } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function Footer({ onPrivacy, reduced }: { onPrivacy: () => void; reduced: boolean }) {
  const nivel = useNivelMovimento();
  const marca = useRef<HTMLParagraphElement>(null);
  // Encerramento: a palavra VÉRTICE se ergue e se abre quando o rodapé chega.
  useLayoutEffect(() => {
    const el = marca.current;
    if (reduced || !el) return;
    const tw = gsap.fromTo(el, { yPercent: 55, letterSpacing: '-0.09em', opacity: 0.015 }, { yPercent: 0, letterSpacing: '-0.03em', opacity: 0.07, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, [reduced]);
  return (
    <footer className="relative overflow-hidden border-t border-[var(--border-hairline)] bg-carbon pt-20" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">Rodapé</h2>
      <div className="mx-auto grid max-w-[1600px] gap-12 px-6 sm:grid-cols-2 md:px-10 lg:grid-cols-[1.3fr_0.8fr_1fr_1fr] lg:px-14">
        <div>
          <div className="flex items-center gap-4">
            <Monogram size={34} />
            <span className="font-display text-[17px] uppercase tracking-[0.28em] text-ink">VÉRTICE</span>
          </div>
          <p className="mono-label mt-4 text-mute">Advocacia criminal · demonstrativo</p>
          <p className="serif-accent mt-6 max-w-[24ch] text-[1.5rem] leading-[1.25] text-ink">{brand.footerLine}</p>
        </div>
        <nav aria-label="Navegação do rodapé">
          <p className="mono-label text-gold">Navegação</p>
          <ul className="mt-5 space-y-2.5">
            {nav.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); goTo(n.id); }} className="link-underline text-[14.5px] text-ash hover:text-ink">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="mono-label text-gold">Áreas em destaque</p>
          <ul className="mt-5 space-y-2.5 text-[14.5px] text-ash">
            {practiceAreas.slice(0, 5).map((a) => (
              <li key={a.id}>{a.title}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mono-label text-gold">Contato & redes</p>
          <ul className="mt-5 space-y-2.5 text-[14.5px] text-ash">
            <li>{contact.email}</li>
            <li>{contact.phone}</li>
            {contact.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} onClick={(e) => e.preventDefault()} className="link-underline hover:text-ink" aria-label={`${s.label} — link fictício`}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-[1600px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-6 border-t border-[var(--border-hairline)] py-8 text-[13px] leading-[1.6] text-ash lg:grid-cols-[1fr_1fr_auto] lg:items-start lg:gap-12">
          <p><span className="mono-label mr-2 text-gold">Aviso</span>{legal.demo}</p>
          <p>
            <span className="mono-label mr-2 text-gold">Privacidade</span>
            {legal.privacy}{' '}
            <button onClick={onPrivacy} className="link-underline text-ink">Ler política demonstrativa</button>
          </p>
          <button onClick={() => goTo('top')} className="btn-ghost justify-self-start" data-cursor="TOPO">
            Voltar ao topo <ArrowUp size={14} strokeWidth={1.25} />
          </button>
        </div>
        <p className="pb-4">
          <button
            onClick={() => salvarEscolha(nivel === 'reduzido' ? 'completo' : 'reduzido')}
            className="link-underline mono-label text-[11px] text-ash hover:text-ink"
            aria-pressed={nivel === 'reduzido'}
          >
            {nivel === 'reduzido' ? 'Ativar animações' : 'Reduzir movimento'}
          </button>
        </p>
        <p className="mono-label pb-4 text-[10px] text-mute">© {new Date().getFullYear()} VÉRTICE — marca fictícia para demonstração de design.</p>
      </div>

      <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden">
        <p ref={marca} className="font-display -mb-[0.2em] whitespace-nowrap text-center text-[25vw] leading-[0.85] text-ink" style={{ opacity: 0.05, letterSpacing: '-0.05em' }}>
          VÉRTICE
        </p>
      </div>
    </footer>
  );
}
