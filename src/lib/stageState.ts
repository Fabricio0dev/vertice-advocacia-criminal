import type { AreaGlyph, FaceMode } from '../data/siteContent';

/**
 * Estado mutável compartilhado entre o timeline GSAP (escreve) e o
 * renderizador do Monólito — WebGL ou fallback CSS (lê a cada frame).
 * Evita re-renderizações React durante a rolagem.
 */
export interface StageState {
  /** 0→1 entrada do hero (luzes + subida) */
  intro: number;
  rotX: number; // radianos
  rotY: number;
  rotZ: number;
  /** posição horizontal como fração da largura visível (-0.5 … 0.5) */
  posX: number;
  /** posição vertical como fração da altura visível */
  posY: number;
  scale: number;
  /** 0→1 vista explodida das 5 camadas */
  explode: number;
  /** 0→1 elevação das 3 hastes em latão */
  rods: number;
  /** 0→1 transição tensão → estratégia (Ato IV) */
  tension: number;
  /** 0→1 progresso metodológico (Ato V, 4 etapas) */
  method: number;
  /** 0→1 intensidade das ondas (Ato IV) */
  waves: number;
  /** pausa o render quando o palco sai da tela */
  visible: boolean;
}

export const stage: StageState = {
  intro: 0,
  rotX: 0,
  rotY: 0,
  rotZ: 0,
  posX: 0,
  posY: 0,
  scale: 1,
  explode: 0,
  rods: 0,
  tension: 0,
  method: 0,
  waves: 0,
  visible: true,
};

export interface FaceTarget {
  mode: FaceMode;
  area: AreaGlyph;
}

type FaceListener = (t: FaceTarget) => void;
const faceListeners = new Set<FaceListener>();
let currentFace: FaceTarget = { mode: 'monogram', area: 'defesa' };

export function setFace(next: FaceTarget) {
  if (next.mode === currentFace.mode && next.area === currentFace.area) return;
  currentFace = next;
  faceListeners.forEach((l) => l(next));
}
export const getFace = () => currentFace;
export function onFace(l: FaceListener) {
  faceListeners.add(l);
  return () => {
    faceListeners.delete(l);
  };
}

/** Posições de tela (px, relativas ao palco) das 5 camadas — para os callouts do Ato VI. */
export const layerAnchors: { x: number; y: number }[] = Array.from({ length: 5 }, () => ({ x: 0, y: 0 }));
