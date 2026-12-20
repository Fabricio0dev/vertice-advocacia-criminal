import type { Attorney } from '../../data/siteContent';
import Dialog from './Dialog';
import PortraitPlaceholder from './PortraitPlaceholder';

export default function AttorneyModal({ person, onClose }: { person: Attorney | null; onClose: () => void }) {
  return (
    <Dialog open={!!person} onClose={onClose} labelledBy="attorney-title" variant="modal">
      {person && (
        <div className="grid md:grid-cols-[0.85fr_1.15fr]">
          <div className="aspect-[3/4] w-full grayscale md:aspect-auto md:h-full">
            <PortraitPlaceholder person={person} />
          </div>
          <div className="px-7 pb-9 pt-16 sm:px-10">
            <p className="mono-label text-gold">Perfil demonstrativo</p>
            <h2 id="attorney-title" className="font-display mt-4 text-[2.2rem] leading-[1.02] text-ink">
              {person.name}
            </h2>
            <p className="mt-2 text-[15px] text-ash">{person.role}</p>
            <p className="mono-label mt-5 text-mute">{person.registry}</p>
            <div className="mt-7 border-t border-[var(--border-hairline)] pt-6">
              <p className="mono-label text-mute">Foco de atuação</p>
              <p className="mt-2 text-[15px] text-ink">{person.focus}</p>
            </div>
            <p className="mt-6 max-w-[56ch] text-[15px] text-ash">{person.bio}</p>
            <ul className="mt-6 space-y-2">
              {person.education.map((e) => (
                <li key={e} className="flex gap-3 text-[14px] text-ash">
                  <span className="mt-[11px] h-px w-4 flex-none bg-gold" />
                  {e}
                </li>
              ))}
            </ul>
            <blockquote className="serif-accent mt-8 text-[1.5rem] leading-[1.3] text-ink">“{person.quote}”</blockquote>
            <p className="mt-8 text-[12.5px] text-mute">Nota: profissional inteiramente fictício, criado para fins de demonstração.</p>
          </div>
        </div>
      )}
    </Dialog>
  );
}
