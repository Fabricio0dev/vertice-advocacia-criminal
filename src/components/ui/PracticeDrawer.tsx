import type { PracticeArea } from '../../data/siteContent';
import Dialog from './Dialog';
import { ArrowUpRight } from 'lucide-react';

interface Props {
  area: PracticeArea | null;
  onClose: () => void;
  onDiscuss: (area: PracticeArea) => void;
}

export default function PracticeDrawer({ area, onClose, onDiscuss }: Props) {
  return (
    <Dialog open={!!area} onClose={onClose} labelledBy="practice-title" variant="drawer">
      {area && (
        <div className="flex h-full flex-col overflow-y-auto px-7 pb-8 pt-20 sm:px-10">
          <p className="mono-label text-gold">Dossiê demonstrativo · {area.index} / 08</p>
          <h2 id="practice-title" className="font-display mt-5 text-[2.4rem] leading-[1] text-ink sm:text-[3rem]">
            {area.title}
          </h2>
          <p className="mt-6 max-w-[56ch] text-[15px] text-ash">{area.overview}</p>
          <div className="mt-10 border-t border-[var(--border-hairline)] pt-6">
            <p className="mono-label text-mute">Frentes típicas de atuação</p>
            <ul className="mt-4">
              {area.fronts.map((f, i) => (
                <li key={f} className="flex gap-4 border-b border-[var(--border-hairline)] py-3 text-[15px] text-ink">
                  <span className="mono-label pt-1 text-gold">{String(i + 1).padStart(2, '0')}</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-10">
            <p className="mono-label text-mute">Postura estratégica</p>
            <p className="serif-accent mt-3 text-[1.6rem] leading-[1.25] text-ink">“{area.posture}”</p>
          </div>
          <p className="mt-10 border-l border-[var(--border-active)] pl-4 text-[13px] text-ash">
            Conteúdo informativo demonstrativo. Não constitui aconselhamento jurídico.
          </p>
          <div className="mt-auto pt-10">
            <button className="btn-primary w-full" onClick={() => onDiscuss(area)} data-cursor="ABRIR">
              Discutir este tema em sigilo <ArrowUpRight size={16} strokeWidth={1.25} />
            </button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
