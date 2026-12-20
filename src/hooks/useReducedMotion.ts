import { useMediaQuery } from './useMediaQuery';

/**
 * Política de movimento (três níveis):
 * - "completo": experiência cinematográfica inteira.
 * - "suave": o sistema pede menos movimento (ex.: Windows com "Efeitos de animação" desligado),
 *   mas o visitante não escolheu nada no site. A coreografia guiada pela rolagem continua,
 *   porque é controlada pelo próprio visitante; ficam desligados a rolagem com inércia,
 *   o cursor customizado e os botões magnéticos (eles checam a media query diretamente).
 * - "reduzido": o visitante clicou em "Reduzir movimento" no rodapé. Versão estática.
 * `?motion=full` força "completo" (testes visuais).
 */
export type NivelMovimento = 'completo' | 'suave' | 'reduzido';
const CHAVE = 'vertice-movimento';

export function escolhaSalva(): 'completo' | 'reduzido' | null {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === 'completo' || v === 'reduzido' ? v : null;
  } catch {
    return null;
  }
}

export function salvarEscolha(v: 'completo' | 'reduzido') {
  try { localStorage.setItem(CHAVE, v); } catch { /* armazenamento indisponível */ }
  window.location.reload();
}

export function nivelMovimento(sistemaReduz: boolean): NivelMovimento {
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('motion') === 'full') return 'completo';
  const salvo = escolhaSalva();
  if (salvo) return salvo;
  return sistemaReduz ? 'suave' : 'completo';
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && nivelMovimento(window.matchMedia('(prefers-reduced-motion: reduce)').matches) === 'reduzido';

/** Nível atual de movimento. */
export function useNivelMovimento(): NivelMovimento {
  return nivelMovimento(useMediaQuery('(prefers-reduced-motion: reduce)'));
}

/** true somente na versão estática (escolha explícita do visitante). */
export function useReducedMotion(): boolean {
  return useNivelMovimento() === 'reduzido';
}
