import Dialog from './Dialog';
import { legal } from '../../data/siteContent';

export default function PrivacyModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} labelledBy="privacy-title" variant="drawer">
      <div className="h-full overflow-y-auto px-7 pb-10 pt-20 sm:px-10">
        <p className="mono-label text-gold">Documento demonstrativo</p>
        <h2 id="privacy-title" className="font-display mt-4 text-[2.2rem] leading-[1.05] text-ink">
          Política Demonstrativa de Privacidade
        </h2>
        <div className="mt-8 space-y-5 text-[15px] text-ash">
          <p>{legal.privacy}</p>
          <p><strong className="font-normal text-ink">1. Coleta.</strong> Nenhum dado pessoal é coletado ou enviado. Os campos do formulário existem apenas para demonstrar validação no navegador.</p>
          <p><strong className="font-normal text-ink">2. Cookies.</strong> Este site demonstrativo não utiliza cookies de rastreamento nem ferramentas de analytics.</p>
          <p><strong className="font-normal text-ink">3. Recursos de terceiros.</strong> As fontes tipográficas são carregadas do Google Fonts, que pode registrar dados técnicos de acesso conforme a política própria desse serviço.</p>
          <p><strong className="font-normal text-ink">4. Produção.</strong> Ao adaptar para uma marca real, substitua este texto por uma política elaborada em conformidade com a LGPD (Lei nº 13.709/2018) e revisada por profissional habilitado.</p>
        </div>
      </div>
    </Dialog>
  );
}
