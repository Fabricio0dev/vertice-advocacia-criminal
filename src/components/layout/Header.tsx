import { useEffect, useRef, useState } from 'react';
import { nav } from '../../data/siteContent';
import Monogram from '../ui/Monogram';
import MobileMenu from './MobileMenu';
import { scrollToTarget } from '../../hooks/useLenisGsap';

export function goTo(id: string) {
  scrollToTarget(id === 'top' ? 0 : `#${id}`, 0);
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 40);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const left = nav.slice(0, 3);
  const right = nav.slice(3);
  const link = (n: (typeof nav)[number]) => (
    <a
      key={n.id}
      href={`#${n.id}`}
      onClick={(e) => {
        e.preventDefault();
        goTo(n.id);
      }}
      className="mono-label link-underline py-2 text-ash hover:text-ink"
    >
      {n.label}
    </a>
  );

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-[60] transition-[background,border-color,backdrop-filter] duration-700"
        style={{
          height: 'var(--header-h)',
          background: scrolled ? 'rgba(5,5,6,0.78)' : 'transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderBottom: `1px solid ${scrolled ? 'var(--border-hairline)' : 'transparent'}`,
        }}
      >
        <div className="mx-auto grid h-full max-w-[1760px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-8">
            <a href="#top" onClick={(e) => { e.preventDefault(); goTo('top'); }} aria-label="VÉRTICE — início" className="flex h-11 items-center">
              <Monogram size={30} />
            </a>
            <nav aria-label="Navegação principal — esquerda" className="hidden items-center gap-7 lg:flex">
              {left.map(link)}
            </nav>
          </div>
          <a
            href="#top"
            onClick={(e) => { e.preventDefault(); goTo('top'); }}
            className="font-display text-[15px] font-normal uppercase tracking-[0.28em] text-ink sm:text-[17px]"
            style={{ letterSpacing: '0.28em' }}
          >
            VÉRTICE
          </a>
          <div className="flex items-center justify-end gap-7">
            <nav aria-label="Navegação principal — direita" className="hidden items-center gap-7 lg:flex">
              {right.slice(0, 2).map(link)}
            </nav>
            <a
              href="#contato"
              onClick={(e) => { e.preventDefault(); goTo('contato'); }}
              className="btn-outline hidden lg:inline-flex"
            >
              Contato
            </a>
            <button
              className="flex h-11 items-center gap-3 lg:hidden"
              onClick={() => setMenu(true)}
              aria-expanded={menu}
              aria-controls="mobile-menu"
              aria-label="Abrir menu"
            >
              <span className="mono-label text-ink">Menu</span>
              <span className="flex w-6 flex-col gap-[6px]">
                <span className="h-px w-6 bg-ink" />
                <span className="h-px w-4 self-end bg-gold" />
              </span>
            </button>
          </div>
        </div>
        <div className="absolute bottom-[-1px] left-0 h-px w-full overflow-hidden">
          <div ref={bar} className="h-full w-full origin-left bg-gold" style={{ transform: 'scaleX(0)' }} />
        </div>
      </header>
      <MobileMenu open={menu} onClose={() => setMenu(false)} />
    </>
  );
}
