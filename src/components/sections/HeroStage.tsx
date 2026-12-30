import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import {
  approach,
  architecture,
  brand,
  office,
  practiceAreas,
  practiceIntro,
  tension,
  type PracticeArea,
} from '../../data/siteContent';
import { layerAnchors, setFace, stage } from '../../lib/stageState';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { webglAvailable } from '../../lib/webgl';
import MonolithFallback from '../three/MonolithFallback';
import RefractionWavesCanvas from '../three/RefractionWavesCanvas';
import MagneticButton from '../ui/MagneticButton';
import { areaIcons } from '../ui/areaIcons';
import { goTo } from '../layout/Header';

const MonolithScene = lazy(() => import('../three/MonolithScene'));

type BP = 'mobile' | 'tablet' | 'desktop';
interface Pose { posX?: number; posY: number; scale: number }
const POSES: Record<BP, Record<'hero' | 'office' | 'areas' | 'tension' | 'method' | 'iso' | 'closing', Pose>> = {
  desktop: {
    hero: { posY: 0.04, scale: 0.88 },
    office: { posX: -0.23, posY: 0, scale: 0.94 },
    areas: { posY: -0.03, scale: 0.78 },
    tension: { posY: 0.07, scale: 0.84 },
    method: { posY: -0.03, scale: 0.76 },
    iso: { posY: 0.01, scale: 0.7 },
    closing: { posY: 0.11, scale: 0.56 },
  },
  tablet: {
    hero: { posY: 0.04, scale: 0.8 },
    office: { posX: 0, posY: 0.2, scale: 0.5 },
    areas: { posY: 0.14, scale: 0.62 },
    tension: { posY: 0.08, scale: 0.72 },
    method: { posY: 0.15, scale: 0.6 },
    iso: { posY: 0.12, scale: 0.62 },
    closing: { posY: 0.16, scale: 0.5 },
  },
  mobile: {
    hero: { posY: 0.05, scale: 0.62 },
    office: { posX: 0, posY: 0.22, scale: 0.6 },
    areas: { posY: 0.15, scale: 0.68 },
    tension: { posY: 0.1, scale: 0.66 },
    method: { posY: 0.16, scale: 0.62 },
    iso: { posY: 0.17, scale: 0.62 },
    closing: { posY: 0.2, scale: 0.5 },
  },
};

const getBP = (): BP => (window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop');

/** Largura em px do Monólito para abrir o vão "VÉR ▮ TICE" (espelha o cálculo da câmera WebGL). */
function monolithWidthPx(scale: number) {
  const h = window.innerHeight;
  const w = window.innerWidth;
  const ppu = h / 5.895;
  const visW = w / ppu;
  const fit = Math.min(1, (visW * 0.46) / 2, (5.895 * 0.5) / 2.76);
  return 2 * fit * ppu * scale;
}

interface Props {
  reduced: boolean;
  ready: boolean;
  onOpenArea: (a: PracticeArea) => void;
}

export default function HeroStage({ reduced, ready, onOpenArea }: Props) {
  const root = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const carousel = useRef<HTMLDivElement>(null);
  const linesSvg = useRef<SVGSVGElement>(null);
  const calloutRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [useFallback, setUseFallback] = useState(() => !webglAvailable());
  const [activeArea, setActiveArea] = useState(0);
  const [step, setStep] = useState(-1);
  const [tStage, setTStage] = useState(0);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const finePointer = useMediaQuery('(pointer: fine)');

  /* A placa pode ser tirada do site (celular com pouca memória). A reserva em CSS assume na hora e o 3D volta sozinho, até 2 vezes. */
  const voltas = useRef(0);
  const semPlaca = useCallback((volta: boolean) => {
    setUseFallback(true);
    if (!volta || voltas.current++ >= 2) return;
    const tentar = () => {
      if (document.hidden) document.addEventListener('visibilitychange', tentar, { once: true });
      else window.setTimeout(() => setUseFallback(false), 1500);
    };
    tentar();
  }, []);

  const live = useRef({ area: 0, step: -1, t: 0, userArea: false });

  const pickArea = useCallback((i: number, fromUser = false) => {
    live.current.area = i;
    live.current.userArea = fromUser;
    setActiveArea(i);
    setFace({ mode: 'area', area: practiceAreas[i].id });
  }, []);

  /* ── vão do wordmark proporcional ao Monólito ── */
  useEffect(() => {
    const set = () => {
      const bp = getBP();
      root.current?.style.setProperty('--mono-w', `${monolithWidthPx(POSES[bp].hero.scale)}px`);
    };
    set();
    window.addEventListener('resize', set);
    return () => window.removeEventListener('resize', set);
  }, []);

  /* ── visibilidade do palco: pausa os loops de render fora da tela ── */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (stage.visible = e.isIntersecting), { rootMargin: '10% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ── entrada do hero após o preloader ── */
  useLayoutEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      if (reduced) {
        stage.intro = 1;
        gsap.set('.js-intro', { opacity: 1, yPercent: 0, y: 0 });
        return;
      }
      gsap.to(stage, { intro: 1, duration: 2.2, ease: 'power3.out', delay: 0.15 });
      gsap.fromTo('.js-intro-word', { yPercent: 105 }, { yPercent: 0, duration: 1.5, ease: 'power4.out', stagger: 0.08, delay: 0.1 });
      gsap.fromTo('.js-intro-fade', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09, delay: 0.7 });
    }, root);
    return () => ctx.revert();
  }, [ready, reduced]);

  /* ── timeline mestre do palco (Atos I–VI) ── */
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(
      { mobile: '(max-width: 767px)', tablet: '(min-width: 768px) and (max-width: 1023px)', desktop: '(min-width: 1024px)' },
      (c) => {
        const bp: BP = c.conditions?.mobile ? 'mobile' : c.conditions?.tablet ? 'tablet' : 'desktop';
        const P = POSES[bp];
        const q = gsap.utils.selector(el);
        gsap.set(stage, { rotX: 0, rotY: 0, rotZ: 0, posX: 0, posY: P.hero.posY, scale: P.hero.scale, explode: 0, rods: 0, tension: 0, method: 0, waves: 0 });

        const acts = q('.act') as HTMLElement[];
        const onUpdate = (p: number) => {
          // camadas HTML: apenas a etapa ativa recebe cliques
          acts.forEach((a) => {
            const on = Number(gsap.getProperty(a, 'opacity')) > 0.5;
            if (a.inert === on || a.classList.contains('is-live') !== on) {
              a.classList.toggle('is-live', on);
              a.inert = !on; // camadas invisíveis ficam fora do foco e da árvore de acessibilidade
            }
          });
          const u = p * 100;
          if (u < 8) setFace({ mode: 'monogram', area: practiceAreas[live.current.area].id });
          else if (u < 26) setFace({ mode: 'axes', area: practiceAreas[live.current.area].id });
          else if (u < 51) {
            const idx = Math.min(7, Math.max(0, Math.floor(((u - 30) / 20) * 8)));
            if (idx !== live.current.area && !live.current.userArea) {
              live.current.area = idx;
              setActiveArea(idx);
              const car = carousel.current;
              const card = car?.children[idx] as HTMLElement | undefined;
              if (car && card) car.scrollTo({ left: card.offsetLeft - (car.clientWidth - card.clientWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
            }
            setFace({ mode: 'area', area: practiceAreas[live.current.area].id });
          } else if (u < 68) setFace({ mode: 'tension', area: practiceAreas[live.current.area].id });
          else if (u < 84) setFace({ mode: 'method', area: practiceAreas[live.current.area].id });
          else setFace({ mode: 'monogram', area: practiceAreas[live.current.area].id });
          if (u < 30 || u > 51) live.current.userArea = false;

          const s = stage.method >= 0.999 ? 3 : Math.floor(stage.method * 4 + 0.02) - (stage.method > 0 ? 0 : 1);
          const sClamped = u < 69 ? -1 : Math.min(3, s);
          if (sClamped !== live.current.step) {
            live.current.step = sClamped;
            setStep(sClamped);
          }
          const ts = stage.tension < 0.34 ? 0 : stage.tension < 0.68 ? 1 : 2;
          if (ts !== live.current.t) {
            live.current.t = ts;
            setTStage(ts);
          }
        };

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom bottom',
            scrub: reduced ? true : 0.9,
            onUpdate: (self) => onUpdate(self.progress),
            onRefresh: (self) => onUpdate(self.progress),
          },
        });

        /* Ato I → II */
        tl.to(q('.js-wordmark'), { yPercent: -18, opacity: 0, duration: 7, ease: 'power2.in' }, 4);
        tl.to(q('.js-act1'), { opacity: 0, y: -40, duration: 5 }, 3);
        tl.to(stage, { rotY: reduced ? 0 : 1.42, duration: 5.5, ease: 'power2.inOut' }, 5);
        tl.to(stage, { rotY: reduced || bp !== 'desktop' ? 0.18 : 0.44, posX: P.office.posX, posY: P.office.posY, scale: P.office.scale, duration: 6, ease: 'power3.inOut' }, 10.5);
        tl.fromTo(q('.js-act2'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 5, ease: 'power2.out' }, 13.5);
        /* Ato II → III */
        tl.to(q('.js-act2'), { opacity: 0, y: -30, duration: 4 }, 24);
        tl.to(stage, { rotY: 0, posX: 0, posY: P.areas.posY, scale: P.areas.scale, duration: 6, ease: 'power3.inOut' }, 24);
        tl.fromTo(q('.js-act3'), { opacity: 0 }, { opacity: 1, duration: 4 }, 28);
        tl.fromTo(q('.js-col-left'), { x: -30 }, { x: 0, duration: 5, ease: 'power2.out' }, 28);
        tl.fromTo(q('.js-col-right'), { x: 30 }, { x: 0, duration: 5, ease: 'power2.out' }, 28);
        /* Ato III → IV */
        tl.to(q('.js-act3'), { opacity: 0, duration: 3 }, 50);
        tl.to(stage, { posY: P.tension.posY, scale: P.tension.scale, duration: 4, ease: 'power2.inOut' }, 50);
        tl.to(stage, { waves: 1, duration: 4 }, 51);
        tl.fromTo(q('.js-act4'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 4, ease: 'power2.out' }, 52);
        tl.to(stage, { tension: 1, duration: 12 }, 54);
        /* Ato IV → V */
        tl.to(q('.js-act4'), { opacity: 0, duration: 3 }, 67);
        tl.to(stage, { waves: 0, duration: 3 }, 67);
        tl.to(stage, { posY: P.method.posY, scale: P.method.scale, duration: 4, ease: 'power2.inOut' }, 67);
        tl.fromTo(q('.js-act5'), { opacity: 0 }, { opacity: 1, duration: 3 }, 69);
        tl.to(stage, { method: 1, duration: 10 }, 70);
        /* Ato V parte 2 — varredura horizontal + hastes + inclinação 3/4 */
        tl.to(q('.js-act5'), { opacity: 0, duration: 3 }, 80);
        tl.fromTo(q('.js-marquee'), { opacity: 0 }, { opacity: 1, duration: 3 }, 80);
        if (!reduced) tl.fromTo(q('.js-marquee-track'), { xPercent: 8 }, { xPercent: -62, duration: 11 }, 79);
        tl.to(stage, { rods: 1, duration: 4, ease: 'power2.out' }, 81);
        tl.to(stage, { rotX: -1.0, rotY: 0.62, posY: P.iso.posY, scale: P.iso.scale, duration: 7, ease: 'power2.inOut' }, 82);
        tl.to(q('.js-marquee'), { opacity: 0, duration: 3 }, 88);
        /* Ato VI — vista explodida */
        tl.to(stage, { explode: 1, duration: 7, ease: 'power2.inOut' }, 88);
        tl.fromTo(q('.js-act6'), { opacity: 0 }, { opacity: 1, duration: 2 }, 88);
        q('.js-callout').forEach((n: Element, i: number) => {
          const side = (n as HTMLElement).dataset.side === 'right' ? 1 : -1;
          tl.fromTo(n, { opacity: 0, x: bp === 'desktop' ? side * 24 : 0 }, { opacity: 1, x: 0, duration: 2, ease: 'power2.out' }, 89.5 + i * 1.1);
        });
        tl.fromTo(q('.js-lines'), { opacity: 0 }, { opacity: 1, duration: 3 }, 90);
        /* fechamento do palco */
        tl.to(stage, { scale: P.closing.scale, posY: P.closing.posY, duration: 4, ease: 'power2.inOut' }, 96);
        tl.to(q('.js-callouts'), { opacity: bp === 'desktop' ? 0.4 : 0, duration: 3 }, 96);
        tl.to(q('.js-arch-eyebrow'), { opacity: 0, duration: 2 }, 96);
        tl.fromTo(q('.js-closing'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 3, ease: 'power2.out' }, 96.5);
        tl.set({}, {}, 100);
        onUpdate(0);
      },
    );
    return () => mm.revert();
  }, [reduced]);

  /* ── linhas-guia ortogonais dos callouts (desktop) ── */
  useEffect(() => {
    if (!isDesktop) return;
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const svg = linesSvg.current;
      const st = sticky.current;
      if (!svg || !st || stage.explode < 0.02 || !stage.visible) return;
      const box = st.getBoundingClientRect();
      const paths = svg.querySelectorAll('path');
      const dots = svg.querySelectorAll('rect');
      architecture.callouts.forEach((c, i) => {
        const el = calloutRefs.current[i];
        if (!el) return;
        const r = el.getBoundingClientRect();
        const left = c.side === 'left';
        const sx = left ? r.right - box.left + 16 : r.left - box.left - 16;
        const sy = r.top - box.top + 9;
        const a = layerAnchors[c.layer];
        const ex = a.x + (left ? -26 : 26);
        paths[i]?.setAttribute('d', `M${sx},${sy} H${ex} V${a.y} H${a.x}`);
        dots[i]?.setAttribute('x', String(a.x - 2.5));
        dots[i]?.setAttribute('y', String(a.y - 2.5));
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isDesktop]);

  const leftAreas = practiceAreas.slice(0, 4);
  const rightAreas = practiceAreas.slice(4);

  const renderAreaCard = (a: PracticeArea, i: number) => {
    const Icon = areaIcons[a.id];
    const on = activeArea === i;
    return (
      <button
        key={a.id}
        className={`area-card js-area-card ${on ? 'is-active' : ''}`}
        onMouseEnter={() => pickArea(i, true)}
        onFocus={() => pickArea(i, true)}
        onClick={() => {
          pickArea(i, true);
          onOpenArea(a);
        }}
        aria-label={`${a.index} ${a.title} — abrir dossiê demonstrativo`}
        data-cursor="ABRIR"
      >
        <span className="dot" aria-hidden="true" />
        <span className="connector" aria-hidden="true" />
        <span className={`mono-label pt-[3px] ${on ? 'text-gold' : 'text-mute'}`}>{a.index}</span>
        <span className="flex items-start justify-between gap-3">
          <span>
            <span className="font-display block text-[1.15rem] leading-tight text-ink xl:text-[1.3rem]">{a.title}</span>
            <span className="mt-1 block max-w-[38ch] text-[13px] leading-[1.5] text-ash">{a.summary}</span>
          </span>
          <Icon size={16} strokeWidth={1.25} className={`mt-1 flex-none ${on ? 'text-gold' : 'text-mute'}`} aria-hidden="true" />
        </span>
      </button>
    );
  };

  return (
    <section ref={root} id="top" className="stage" aria-label="Apresentação do escritório">
      {/* âncoras de navegação dentro do palco */}
      <span id="escritorio" className="absolute left-0" style={{ top: 'calc((100% - 100svh) * 0.185)' }} />
      <span id="atuacao" className="absolute left-0" style={{ top: 'calc((100% - 100svh) * 0.335)' }} />
      <span id="abordagem" className="absolute left-0" style={{ top: 'calc((100% - 100svh) * 0.705)' }} />

      <div ref={sticky} className="stage-sticky">
        {/* ── fundo arquitetônico ── */}
        <div className="stage-layer z-0" aria-hidden="true">
          <div className="arch-grid" />
          <span className="arch-cross" style={{ left: 'calc(50% - 4px - 192px)', top: 'calc(50% - 4px - 128px)' }} />
          <span className="arch-cross" style={{ left: 'calc(50% - 4px + 192px)', top: 'calc(50% - 4px + 128px)' }} />
          <span className="arch-cross" style={{ left: 'calc(50% - 4px - 320px)', top: 'calc(50% - 4px + 192px)' }} />
          <span className="arch-cross" style={{ left: 'calc(50% - 4px + 320px)', top: 'calc(50% - 4px - 192px)' }} />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 45% at 50% 46%, rgba(200,169,110,0.05), transparent 70%)' }} />
        </div>

        {/* ── ondas do Ato IV ── */}
        <div className="stage-layer z-[1]">
          <RefractionWavesCanvas mobile={isMobile} reduced={reduced} />
        </div>

        {/* ── tipografia atrás do Monólito ── */}
        <div className="stage-layer z-[2] pointer-events-none">
          <div className="absolute inset-x-0" style={{ top: `${isMobile ? 45 : 46}%`, transform: 'translateY(-50%)' }}>
          <div className="js-wordmark flex flex-col items-center">
            <div className="mb-3 flex w-full max-w-[min(92vw,1640px)] items-center justify-between px-1 md:mb-6">
              <span className="js-intro js-intro-fade mono-label hidden text-gold lg:inline">{brand.eyebrow}</span>
              <span className="js-intro js-intro-fade mono-label hidden text-mute lg:inline">Marca demonstrativa</span>
            </div>
            <h1 className="hero-wordmark flex items-center" aria-label="VÉRTICE — Advocacia Criminal">
              <span className="overflow-hidden pb-[0.06em]" aria-hidden="true">
                <span className="js-intro js-intro-word text-platinum inline-block">VÉR</span>
              </span>
              <span aria-hidden="true" style={{ width: 'calc(var(--mono-w, 200px) * 0.8)' }} className="inline-block flex-none" />
              <span className="overflow-hidden pb-[0.06em]" aria-hidden="true">
                <span className="js-intro js-intro-word text-platinum inline-block">TICE</span>
              </span>
            </h1>
          </div>
          </div>
          <div className="js-marquee absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-0" aria-hidden="true">
            <div className="js-marquee-track marquee-text text-platinum w-max pl-[8vw]" style={{ opacity: 0.9 }}>
              {approach.marquee} — {approach.marquee}
            </div>
          </div>
        </div>

        {/* ── Monólito (WebGL ou fallback CSS) ── */}
        <div className="stage-layer z-[3] pointer-events-none">
          {useFallback ? (
            <MonolithFallback />
          ) : (
            <Suspense fallback={null}>
              <MonolithScene mobile={isMobile} reduced={reduced} finePointer={finePointer} onLost={semPlaca} />
            </Suspense>
          )}
        </div>

        {/* ── camadas HTML dos atos ── */}
        <div className="stage-layer is-overlay">
          {/* ATO I — HERO */}
          <div className="act js-act1 is-live" style={{ opacity: 1 }}>
            <p className="js-intro js-intro-fade mono-label absolute inset-x-0 top-[25%] text-center text-gold lg:hidden">{brand.eyebrow}</p>
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-8 text-center md:pb-10" style={{ top: isMobile ? '64%' : '73%' }}>
              <p className="js-intro js-intro-fade max-w-[34ch] text-[15px] leading-[1.55] text-ash md:text-[17px]">{brand.heroSubtitle}</p>
              <div className="js-intro js-intro-fade mt-5 flex flex-col items-center gap-2 sm:flex-row sm:gap-6 md:mt-6">
                <MagneticButton className="btn-primary" onClick={() => goTo('contato')} data-cursor="ABRIR">
                  Solicitar análise confidencial <ArrowUpRight size={15} strokeWidth={1.25} />
                </MagneticButton>
                <button className="btn-ghost" onClick={() => goTo('atuacao')}>
                  Explorar atuação <ArrowDown size={14} strokeWidth={1.25} />
                </button>
              </div>
              <div className="js-intro js-intro-fade mt-auto hidden md:block">
                <span className="scroll-cue block" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* ATO II — O ESCRITÓRIO */}
          <div className="act js-act2">
            <div className="absolute inset-x-0 px-6 max-lg:top-[47%] lg:left-[52%] lg:right-[6%] lg:top-1/2 lg:-translate-y-1/2 lg:px-0">
              <p className="mono-label text-gold">{office.eyebrow}</p>
              <h2 className="font-display mt-4 max-w-[17ch] text-[clamp(1.9rem,3.6vw,3.6rem)] leading-[1.08] text-ink">
                Atuação criminal conduzida com rigor <span className="serif-accent text-gold-light">arquitetônico</span> e absoluto sigilo.
              </h2>
              <p className="mt-5 max-w-[52ch] text-[14.5px] leading-[1.65] text-ash md:text-[15.5px]">{office.body}</p>
              <ul className="mt-7 flex max-w-[520px] border-y border-[var(--border-hairline)]">
                {office.values.map((v, i) => (
                  <li key={v} className={`mono-label flex-1 py-3.5 text-center text-ink ${i ? 'border-l border-[var(--border-hairline)]' : ''}`}>
                    {v}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ATO III — ÁREAS DE ATUAÇÃO */}
          <div className="act js-act3">
            <div className="absolute inset-x-0 top-[calc(var(--header-h)+2vh)] px-6 text-center lg:top-[calc(var(--header-h)+3vh)]">
              <p className="mono-label text-gold">{practiceIntro.eyebrow}</p>
              <h2 className="font-display mx-auto mt-3 max-w-[22ch] text-[clamp(1.6rem,2.8vw,2.8rem)] leading-[1.05] text-ink">{practiceIntro.title}</h2>
            </div>
            {isDesktop ? (
              <>
                <div className="absolute left-[4.5%] top-[58%] w-[27%] -translate-y-1/2 xl:left-[6%] xl:w-[25%]">
                  <div className="js-col-left area-col-left">{leftAreas.map((a, i) => renderAreaCard(a, i))}</div>
                </div>
                <div className="absolute right-[4.5%] top-[58%] w-[27%] -translate-y-1/2 xl:right-[6%] xl:w-[25%]">
                  <div className="js-col-right area-col-right">{rightAreas.map((a, i) => renderAreaCard(a, i + 4))}</div>
                </div>
              </>
            ) : (
              <div className="absolute inset-x-0 bottom-[4%]">
                <div ref={carousel} className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none]" data-lenis-prevent-wheel>
                  {practiceAreas.map((a, i) => {
                    const Icon = areaIcons[a.id];
                    const on = activeArea === i;
                    return (
                      <button
                        key={a.id}
                        onClick={() => {
                          pickArea(i, true);
                          onOpenArea(a);
                        }}
                        className={`flex w-[74vw] max-w-[320px] flex-none snap-center flex-col border bg-[rgba(10,10,13,0.82)] p-5 text-left transition-colors duration-500 ${on ? 'border-[var(--border-active)]' : 'border-[var(--border-hairline)]'}`}
                        aria-label={`${a.index} ${a.title} — abrir dossiê demonstrativo`}
                      >
                        <span className="flex items-center justify-between">
                          <span className={`mono-label ${on ? 'text-gold' : 'text-mute'}`}>{a.index} / 08</span>
                          <Icon size={16} strokeWidth={1.25} className={on ? 'text-gold' : 'text-mute'} aria-hidden="true" />
                        </span>
                        <span className="font-display mt-4 text-[1.3rem] leading-tight text-ink">{a.title}</span>
                        <span className="mt-2 text-[13px] leading-[1.5] text-ash">{a.summary}</span>
                        <span className="mono-label mt-4 text-gold">Abrir dossiê →</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ATO IV — CONTENÇÃO & ESTRATÉGIA */}
          <div className="act js-act4">
            <div className="absolute inset-x-0 bottom-[6%] px-6 text-center md:bottom-[7%]">
              <p className="mono-label text-gold">{tension.eyebrow}</p>
              <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.8rem)] leading-[1] text-ink">
                Entre o risco e a <span className="serif-accent text-gold-light">decisão.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-[48ch] text-[14.5px] text-ash md:text-[15.5px]">{tension.body}</p>
              <ol className="mt-5 flex items-center justify-center gap-3 md:gap-5" aria-label="Estado do processo">
                {tension.states.map((s, i) => (
                  <li key={s} className="flex items-center gap-3 md:gap-5">
                    <span
                      className="mono-label transition-colors duration-500"
                      style={{ color: tStage === i ? (i === 0 ? '#D97C80' : i === 1 ? 'var(--text-primary)' : 'var(--accent-gold)') : 'var(--text-muted)' }}
                      aria-current={tStage === i ? 'step' : undefined}
                    >
                      {s}
                    </span>
                    {i < 2 && <span className="h-px w-6 bg-[var(--border-hairline)] md:w-10" aria-hidden="true" />}
                  </li>
                ))}
              </ol>
            </div>
            <span className="mono-label absolute left-6 top-[30%] hidden text-[#b0585e] md:block">Ruído · Pressão · Risco</span>
            <span className="mono-label absolute right-6 top-[30%] hidden text-gold md:block">Análise · Ordem · Proteção</span>
          </div>

          {/* ATO V — NOSSA ABORDAGEM */}
          <div className="act js-act5">
            <div className="absolute inset-x-0 top-[calc(var(--header-h)+2vh)] px-6 text-center lg:top-[calc(var(--header-h)+3vh)]">
              <p className="mono-label text-gold">{approach.eyebrow}</p>
              <h2 className="font-display mt-3 text-[clamp(1.6rem,2.8vw,2.8rem)] leading-[1.05] text-ink">{approach.title}</h2>
            </div>
            <ol className="absolute grid gap-x-6 gap-y-0 max-lg:inset-x-6 max-lg:bottom-[5%] max-lg:grid-cols-2 lg:inset-x-[6%] lg:top-1/2 lg:-translate-y-1/2 lg:grid-cols-[1fr_minmax(30%,1fr)_1fr]">
              {approach.steps.map((s, i) => (
                <li
                  key={s.index}
                  className={`step-item border-t border-[var(--border-hairline)] py-4 lg:py-6 ${step >= i ? 'is-on' : ''} ${i < 2 ? 'lg:col-start-1' : 'lg:col-start-3'} ${i % 2 ? 'lg:row-start-2' : 'lg:row-start-1'}`}
                  aria-current={step === i ? 'step' : undefined}
                >
                  <div className="step-bar -mt-[17px] mb-4 h-px bg-gold lg:-mt-[25px] lg:mb-6" />
                  <p className="mono-label text-gold">{s.index}</p>
                  <h3 className="font-display mt-2 text-[1.05rem] leading-tight text-ink sm:text-[1.25rem] lg:text-[1.5rem]">{s.title}</h3>
                  <p className="mt-2 max-w-[36ch] text-[12.5px] leading-[1.55] text-ash sm:text-[14px]">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* ATO VI — ARQUITETURA DA DEFESA */}
          <div className="act js-act6">
            {isDesktop && (
              <svg ref={linesSvg} className="js-lines absolute inset-0 h-full w-full" aria-hidden="true">
                {architecture.callouts.map((c) => (
                  <path key={c.index} fill="none" stroke="rgba(200,169,110,0.45)" strokeWidth="1" />
                ))}
                {architecture.callouts.map((c) => (
                  <rect key={c.index} width="5" height="5" fill="#C8A96E" />
                ))}
              </svg>
            )}
            <div className="js-arch-eyebrow absolute inset-x-0 top-[calc(var(--header-h)+2vh)] px-6 text-center">
              <p className="mono-label text-gold">{architecture.eyebrow}</p>
            </div>
            <div className="js-callouts">
              {isDesktop ? (
                architecture.callouts.map((c, i) => {
                  const left = c.side === 'left';
                  const tops = left ? ['24%', '45%', '66%'] : ['33%', '58%'];
                  const top = tops[left ? i : i - 3];
                  return (
                    <div
                      key={c.index}
                      ref={(n) => {
                        calloutRefs.current[i] = n;
                      }}
                      data-side={c.side}
                      className={`js-callout absolute w-[22%] max-w-[300px] ${left ? 'left-[5%] text-right' : 'right-[5%] text-left'}`}
                      style={{ top }}
                    >
                      <p className="mono-label text-gold">
                        {c.index} · {c.title}
                      </p>
                      <p className="mt-2 text-[14px] leading-[1.5] text-ash">{c.text}</p>
                    </div>
                  );
                })
              ) : (
                <ol className="absolute inset-x-6 bottom-[4%] grid grid-cols-1 gap-0 sm:grid-cols-2 sm:gap-x-6">
                  {architecture.callouts.map((c) => (
                    <li key={c.index} data-side={c.side} className="js-callout flex gap-3 border-t border-[var(--border-hairline)] py-2.5">
                      <span className="mono-label text-gold">{c.index}</span>
                      <span>
                        <span className="mono-label block text-ink">{c.title}</span>
                        <span className="block text-[12.5px] leading-[1.45] text-ash">{c.text}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <div className={`js-closing absolute inset-x-0 px-6 text-center ${isDesktop ? 'bottom-[9%]' : 'bottom-[14%]'}`}>
              <p className="mono-label text-gold">{architecture.closingLabel}</p>
              <p className="font-display mx-auto mt-3 max-w-[20ch] text-[clamp(1.7rem,3.4vw,3.2rem)] leading-[1.04] text-ink">
                Estrutura silenciosa para decisões <span className="serif-accent text-gold-light">irreversíveis.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
