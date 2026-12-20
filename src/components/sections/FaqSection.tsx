import { useState } from 'react';
import { Plus } from 'lucide-react';
import { faqs } from '../../data/siteContent';
import Reveal from '../ui/Reveal';

export default function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" aria-labelledby="faq-title" className="relative border-t border-[var(--border-hairline)] bg-carbon py-24 md:py-36">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-6 md:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-14">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+48px)] lg:self-start">
          <Reveal as="p" className="mono-label text-gold">07 / Perguntas frequentes</Reveal>
          <Reveal as="h2" delay={80} className="font-display mt-5 text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[0.98] text-ink">
            <span id="faq-title">Esclarecimentos <span className="serif-accent text-gold-light">iniciais.</span></span>
          </Reveal>
          <Reveal as="p" delay={160} className="mt-6 max-w-[40ch] text-[15px] text-ash">
            Respostas de caráter meramente informativo e demonstrativo. Não substituem consulta jurídica formal.
          </Reveal>
        </div>
        <div className="border-t border-[var(--border-hairline)]">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="border-b border-[var(--border-hairline)]">
                <h3>
                  <button
                    id={`faq-btn-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className={`flex min-h-[64px] w-full items-center gap-5 py-5 text-left ${isOpen ? 'is-open-btn' : ''}`}
                  >
                    <span className="mono-label w-7 flex-none text-mute">{String(i + 1).padStart(2, '0')}</span>
                    <span className="font-display flex-1 text-[1.12rem] leading-snug text-ink md:text-[1.3rem]">{f.q}</span>
                    <Plus size={18} strokeWidth={1.25} className="acc-icon flex-none text-ash" aria-hidden="true" />
                  </button>
                </h3>
                <div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-btn-${i}`} className={`acc-body ${isOpen ? 'is-open' : ''}`}>
                  <div>
                    <p className="max-w-[60ch] pb-7 pl-12 text-[15px] text-ash">{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
