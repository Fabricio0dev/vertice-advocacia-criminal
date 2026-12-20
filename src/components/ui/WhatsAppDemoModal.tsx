import Dialog from './Dialog';

export default function WhatsAppDemoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} labelledBy="wa-title" variant="modal">
      <div className="max-w-[620px] px-7 pb-9 pt-16 sm:px-10">
        <p className="mono-label text-gold">Modo demonstrativo</p>
        <h2 id="wa-title" className="font-display mt-4 text-[2rem] leading-[1.05] text-ink">Canal de mensagens fictício.</h2>
        <p className="mt-5 text-[15px] text-ash">
          Este botão não abre nenhuma conversa real: o número exibido é demonstrativo e nenhum contato de terceiros é acionado.
        </p>
        <div className="mt-7 border border-[var(--border-hairline)] bg-carbon p-5">
          <p className="mono-label text-mute">Para produção</p>
          <p className="mt-3 text-[14px] text-ash">
            Defina <code className="font-mono text-[13px] text-gold-light">contact.whatsappUrl</code> em{' '}
            <code className="font-mono text-[13px] text-gold-light">src/data/siteContent.ts</code> com o link oficial no formato{' '}
            <code className="font-mono text-[13px] text-gold-light">https://wa.me/55DDDNUMERO</code>.
          </p>
        </div>
        <button className="btn-outline mt-8" onClick={onClose} data-autofocus>
          Entendi
        </button>
      </div>
    </Dialog>
  );
}
