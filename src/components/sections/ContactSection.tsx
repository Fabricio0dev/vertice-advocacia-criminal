import { useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Copy, MessageCircle } from 'lucide-react';
import { contact, subjectOptions } from '../../data/siteContent';
import { useToast } from '../ui/Toast';
import Reveal from '../ui/Reveal';
import WhatsAppDemoModal from '../ui/WhatsAppDemoModal';

interface Fields {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  consent: boolean;
}
type Errors = Partial<Record<keyof Fields, string>>;

const EMPTY: Fields = { name: '', phone: '', email: '', subject: '', message: '', consent: false };

export function maskPhone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().split(/\s+/).filter(Boolean).length < 2) e.name = 'Informe nome e sobrenome.';
  const digits = f.phone.replace(/\D/g, '');
  if (digits.length < 10) e.phone = 'Informe um telefone com DDD (10 ou 11 dígitos).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Informe um e-mail válido.';
  if (!f.subject) e.subject = 'Selecione o assunto.';
  if (f.message.trim().length < 20) e.message = 'Descreva brevemente o contexto (mín. 20 caracteres).';
  if (!f.consent) e.consent = 'É necessário confirmar a ciência do caráter demonstrativo.';
  return e;
}

const ORDER: (keyof Fields)[] = ['name', 'phone', 'email', 'subject', 'message', 'consent'];

interface Props {
  subject: string;
  onSubjectChange: (s: string) => void;
}

/**
 * Formulário DEMONSTRATIVO: validação real no cliente, nenhum envio externo.
 * Para produção, substitua o bloco marcado em `onSubmit` por uma chamada a uma API segura
 * (endpoint backend próprio, Resend, serviço de formulários etc.).
 */
export default function ContactSection({ subject, onSubjectChange }: Props) {
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [result, setResult] = useState<Fields | null>(null);
  const [wa, setWa] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const toast = useToast();
  const fields: Fields = { ...f, subject };

  const update = <K extends keyof Fields>(k: K, v: Fields[K]) => {
    if (k === 'subject') onSubjectChange(v as string);
    else setF((p) => ({ ...p, [k]: v }));
    if (touched[k]) setErrors((p) => ({ ...p, [k]: validate({ ...fields, [k]: v })[k] }));
  };
  const blur = (k: keyof Fields) => {
    setTouched((p) => ({ ...p, [k]: true }));
    setErrors((p) => ({ ...p, [k]: validate(fields)[k] }));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(fields);
    setErrors(errs);
    setTouched({ name: true, phone: true, email: true, subject: true, message: true, consent: true });
    const first = ORDER.find((k) => errs[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    // ── MODO DEMONSTRATIVO ──────────────────────────────────────────
    // Nenhum dado é enviado. Para produção, conecte aqui, por exemplo:
    // await fetch('/api/contato', { method: 'POST', body: JSON.stringify(fields) })
    // ────────────────────────────────────────────────────────────────
    setResult(fields);
  };

  const reset = () => {
    setF(EMPTY);
    onSubjectChange('');
    setErrors({});
    setTouched({});
    setResult(null);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      toast('E-mail demonstrativo copiado');
    } catch {
      toast('Não foi possível copiar');
    }
  };

  const err = (k: keyof Fields) =>
    errors[k] ? (
      <p id={`err-${k}`} className="field-error">
        {errors[k]}
      </p>
    ) : null;

  return (
    <section id="contato" aria-labelledby="contact-title" className="relative border-t border-[var(--border-hairline)] bg-void py-24 md:py-36">
      <div className="mx-auto grid max-w-[1600px] gap-16 px-6 md:px-10 lg:grid-cols-2 lg:gap-24 lg:px-14">
        {/* Canais demonstrativos */}
        <div>
          <Reveal as="p" className="mono-label text-gold">08 / Contato & triagem confidencial</Reveal>
          <Reveal as="h2" delay={80} className="font-display mt-5 max-w-[13ch] text-[clamp(2.2rem,5vw,4.6rem)] leading-[0.98] text-ink">
            <span id="contact-title">Inicie uma conversa <span className="serif-accent text-gold-light">reservada.</span></span>
          </Reveal>
          <dl className="mt-12 border-t border-[var(--border-hairline)]">
            <div className="grid gap-1 border-b border-[var(--border-hairline)] py-5 sm:grid-cols-[140px_1fr]">
              <dt className="mono-label text-mute">Endereço</dt>
              <dd className="text-[15px] text-ink">{contact.address}</dd>
            </div>
            <div className="grid gap-1 border-b border-[var(--border-hairline)] py-5 sm:grid-cols-[140px_1fr]">
              <dt className="mono-label text-mute">E-mail</dt>
              <dd className="flex flex-wrap items-center gap-4 text-[15px] text-ink">
                <span>{contact.email}</span>
                <button onClick={copyEmail} className="mono-label inline-flex min-h-[44px] items-center gap-2 text-gold hover:text-gold-light" data-cursor="COPIAR">
                  <Copy size={13} strokeWidth={1.25} /> Copiar
                </button>
              </dd>
            </div>
            <div className="grid gap-1 border-b border-[var(--border-hairline)] py-5 sm:grid-cols-[140px_1fr]">
              <dt className="mono-label text-mute">Triagem</dt>
              <dd className="text-[15px] text-ink">{contact.phone}</dd>
            </div>
          </dl>
          <button className="btn-outline mt-8" onClick={() => setWa(true)} data-cursor="ABRIR">
            <MessageCircle size={15} strokeWidth={1.25} /> WhatsApp demonstrativo
          </button>
          <p className="mt-8 max-w-[46ch] text-[13.5px] text-ash">
            {contact.hours} Todo contato em um escritório real seria tratado sob sigilo profissional. Este site é demonstrativo e não possui canais ativos.
          </p>
        </div>

        {/* Formulário */}
        <div>
          {result ? (
            <div className="border border-[var(--border-active)] bg-graphite p-7 sm:p-10" role="status" aria-live="polite" tabIndex={-1} ref={(n) => n?.focus({ preventScroll: true })}>
              <p className="mono-label text-gold">Modo demonstrativo</p>
              <h3 className="font-display mt-4 text-[1.9rem] leading-[1.05] text-ink">Dados validados com sucesso.</h3>
              <p className="mt-4 text-[15px] text-ash">
                Nenhuma mensagem foi enviada externamente. Para produção, conecte o handler <code className="font-mono text-[13px] text-gold-light">onSubmit</code> em{' '}
                <code className="font-mono text-[13px] text-gold-light">src/components/sections/ContactSection.tsx</code> a uma API segura (ex.: endpoint backend, Resend ou serviço de formulários).
              </p>
              <dl className="mt-8 border-t border-[var(--border-hairline)] text-[14px]">
                {[
                  ['Nome', result.name],
                  ['Telefone', result.phone],
                  ['E-mail', result.email],
                  ['Assunto', result.subject],
                  ['Mensagem', result.message],
                ].map(([k, v]) => (
                  <div key={k} className="grid gap-1 border-b border-[var(--border-hairline)] py-3 sm:grid-cols-[110px_1fr]">
                    <dt className="mono-label text-mute">{k}</dt>
                    <dd className="whitespace-pre-wrap break-words text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 flex flex-wrap gap-4">
                <button className="btn-outline" onClick={() => setResult(null)}>Revisar dados</button>
                <button className="btn-ghost" onClick={reset}>Limpar formulário</button>
              </div>
            </div>
          ) : (
            <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-7" aria-describedby="form-note">
              <p id="form-note" className="mono-label text-mute">Formulário demonstrativo · nenhum dado é transmitido</p>
              <div className="grid gap-7 sm:grid-cols-2">
                <div className="field">
                  <label htmlFor="f-name" className="mono-label text-ash">Nome completo</label>
                  <input id="f-name" name="name" className="field-input" autoComplete="name" value={f.name} onChange={(e) => update('name', e.target.value)} onBlur={() => blur('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'err-name' : undefined} />
                  <div aria-live="polite">{err('name')}</div>
                </div>
                <div className="field">
                  <label htmlFor="f-phone" className="mono-label text-ash">Telefone</label>
                  <input id="f-phone" name="phone" type="tel" inputMode="tel" className="field-input" autoComplete="tel" placeholder="(00) 00000-0000" value={f.phone} onChange={(e) => update('phone', maskPhone(e.target.value))} onBlur={() => blur('phone')} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'err-phone' : undefined} />
                  <div aria-live="polite">{err('phone')}</div>
                </div>
              </div>
              <div className="field">
                <label htmlFor="f-email" className="mono-label text-ash">E-mail</label>
                <input id="f-email" name="email" type="email" inputMode="email" className="field-input" autoComplete="email" value={f.email} onChange={(e) => update('email', e.target.value)} onBlur={() => blur('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'err-email' : undefined} />
                <div aria-live="polite">{err('email')}</div>
              </div>
              <div className="field">
                <label htmlFor="f-subject" className="mono-label text-ash">Assunto</label>
                <div className="relative">
                  <select id="f-subject" name="subject" className="field-input pr-8" value={subject} onChange={(e) => update('subject', e.target.value)} onBlur={() => blur('subject')} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? 'err-subject' : undefined}>
                    <option value="" disabled>Selecione uma área</option>
                    {subjectOptions.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} strokeWidth={1.25} className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-ash" aria-hidden="true" />
                </div>
                <div aria-live="polite">{err('subject')}</div>
              </div>
              <div className="field">
                <label htmlFor="f-message" className="mono-label text-ash">Mensagem</label>
                <textarea id="f-message" name="message" rows={5} className="field-input" value={f.message} onChange={(e) => update('message', e.target.value)} onBlur={() => blur('message')} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'err-message' : undefined} />
                <div aria-live="polite">{err('message')}</div>
              </div>
              <div>
                <label className="flex cursor-pointer items-start gap-4 text-[14px] text-ash">
                  <input type="checkbox" name="consent" className="check" checked={f.consent} onChange={(e) => update('consent', e.target.checked)} onBlur={() => blur('consent')} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? 'err-consent' : undefined} />
                  <span>Compreendo que este é um formulário demonstrativo e que os dados não serão transmitidos a terceiros.</span>
                </label>
                <div aria-live="polite">{err('consent')}</div>
              </div>
              <div>
                <button type="submit" className="btn-primary w-full sm:w-auto">Validar solicitação</button>
              </div>
            </form>
          )}
        </div>
      </div>
      <WhatsAppDemoModal open={wa} onClose={() => setWa(false)} />
    </section>
  );
}
