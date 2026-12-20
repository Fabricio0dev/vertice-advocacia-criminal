/** Detecta WebGL. `?fallback` na URL força o Monólito CSS (para testes). */
export function webglAvailable() {
  try {
    if (new URLSearchParams(window.location.search).has('fallback')) return false;
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}
