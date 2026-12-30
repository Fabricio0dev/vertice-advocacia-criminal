/**
 * O navegador tem WebGL? Criar um contexto só para testar travava a abertura em celular lento;
 * a placa é conferida quando a cena real é criada. `?fallback` na URL força o Monólito CSS (para testes).
 */
export function webglAvailable() {
  return typeof WebGL2RenderingContext !== 'undefined' && !new URLSearchParams(window.location.search).has('fallback');
}
