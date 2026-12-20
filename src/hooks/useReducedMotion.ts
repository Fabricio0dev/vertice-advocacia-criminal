import { useMediaQuery } from './useMediaQuery';

/** `?motion=full` na URL ignora prefers-reduced-motion (apenas para testes visuais). */
const forceFull = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('motion') === 'full';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !forceFull() && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useReducedMotion(): boolean {
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  return reduce && !forceFull();
}
