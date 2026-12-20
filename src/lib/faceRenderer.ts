import type { AreaGlyph } from '../data/siteContent';
import { getFace, onFace, stage, type FaceTarget } from './stageState';

/**
 * Renderiza a gravura vetorial da face do Monólito num <canvas> 2D.
 * O mesmo canvas é usado como CanvasTexture (WebGL) ou montado no fallback CSS.
 */
export const FACE_W = 640;
export const FACE_H = 884; // proporção 1 : 1.38

const GOLD = '#C8A96E';
const GOLD_L = '#DFC592';
const PLAT = '#F2EFE9';
const TENSION = '#7A2E33';
const GREY = '#4a4a52';

type Ctx = CanvasRenderingContext2D;

const cx = FACE_W / 2;
const cy = FACE_H / 2 - 20;

function rgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function base(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, FACE_H);
  g.addColorStop(0, '#0d0d11');
  g.addColorStop(0.55, '#08080b');
  g.addColorStop(1, '#050507');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FACE_W, FACE_H);
  // vinheta
  const v = ctx.createRadialGradient(cx, cy, 80, cx, cy, FACE_H * 0.7);
  v.addColorStop(0, 'rgba(200,169,110,0.05)');
  v.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, FACE_W, FACE_H);
  // moldura interna e marcadores de canto
  ctx.strokeStyle = 'rgba(242,239,233,0.08)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(34, 34, FACE_W - 68, FACE_H - 68);
  ctx.strokeStyle = rgba(GOLD, 0.5);
  const k = 16;
  for (const [x, y, sx, sy] of [
    [34, 34, 1, 1],
    [FACE_W - 34, 34, -1, 1],
    [34, FACE_H - 34, 1, -1],
    [FACE_W - 34, FACE_H - 34, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y + sy * k);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sx * k, y);
    ctx.stroke();
  }
}

function label(ctx: Ctx, text: string, x: number, y: number, color = 'rgba(242,239,233,0.42)', align: CanvasTextAlign = 'left') {
  ctx.font = '500 15px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  // tracking manual
  const spaced = text.split('').join('\u200A');
  ctx.fillText(spaced, x, y);
}

function line(ctx: Ctx, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function footer(ctx: Ctx, left: string, right: string) {
  label(ctx, left, 60, FACE_H - 60);
  label(ctx, right, FACE_W - 60, FACE_H - 60, rgba(GOLD, 0.7), 'right');
}

/* ───────── Monograma (Ato I) ───────── */
function drawMonogram(ctx: Ctx) {
  ctx.lineCap = 'square';
  const top = cy - 170;
  const bottom = cy + 190;
  const w = 190;
  ctx.strokeStyle = rgba(GOLD, 0.9);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - w, top);
  ctx.lineTo(cx, bottom);
  ctx.lineTo(cx + w, top);
  ctx.stroke();
  ctx.strokeStyle = rgba(PLAT, 0.5);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.52, top);
  ctx.lineTo(cx, bottom - 170);
  ctx.lineTo(cx + w * 0.52, top);
  ctx.stroke();
  // eixo
  ctx.strokeStyle = rgba(GOLD, 0.28);
  ctx.setLineDash([3, 7]);
  line(ctx, cx, top - 60, cx, bottom + 50);
  ctx.setLineDash([]);
  line(ctx, cx - w - 40, top, cx + w + 40, top);
  // ponto do vértice
  ctx.fillStyle = GOLD_L;
  ctx.fillRect(cx - 4, bottom - 4, 8, 8);
  ctx.font = '300 34px "Inter Tight", Inter, sans-serif';
  ctx.fillStyle = rgba(PLAT, 0.85);
  ctx.textAlign = 'center';
  ctx.fillText('V É R T I C E', cx, bottom + 110);
  footer(ctx, 'EST. —', 'ADV. CRIMINAL');
}

/* ───────── Eixos (Ato II) ───────── */
function drawAxes(ctx: Ctx) {
  ctx.strokeStyle = 'rgba(242,239,233,0.14)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const x = 34 + ((FACE_W - 68) / 8) * i;
    line(ctx, x, 34, x, FACE_H - 34);
  }
  for (let i = 1; i < 11; i++) {
    const y = 34 + ((FACE_H - 68) / 11) * i;
    line(ctx, 34, y, FACE_W - 34, y);
  }
  ctx.strokeStyle = rgba(GOLD, 0.75);
  ctx.lineWidth = 1.6;
  line(ctx, cx, 80, cx, FACE_H - 100);
  line(ctx, 80, cy, FACE_W - 80, cy);
  ctx.beginPath();
  ctx.arc(cx, cy, 150, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = rgba(PLAT, 0.4);
  ctx.beginPath();
  ctx.arc(cx, cy, 90, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = rgba(GOLD, 0.4);
  line(ctx, cx - 210, cy - 210, cx + 210, cy + 210);
  line(ctx, cx + 210, cy - 210, cx - 210, cy + 210);
  ctx.fillStyle = GOLD_L;
  ctx.fillRect(cx - 3, cy - 3, 6, 6);
  label(ctx, 'AX · 00.000', cx + 14, cy - 14, rgba(GOLD, 0.8));
  label(ctx, 'SIMETRIA / REPOUSO', 60, 80);
  footer(ctx, 'ESCALA 1:1', '01 / ESCRITÓRIO');
}

/* ───────── Glifos das áreas (Ato III) ───────── */
const AREA_DRAW: Record<AreaGlyph, (ctx: Ctx) => void> = {
  defesa(ctx) {
    // vértice protegido por planos concêntricos
    for (let i = 0; i < 5; i++) {
      const s = 70 + i * 42;
      ctx.strokeStyle = i === 0 ? rgba(GOLD, 0.95) : rgba(PLAT, 0.42 - i * 0.06);
      ctx.beginPath();
      ctx.moveTo(cx - s, cy - s * 0.7);
      ctx.lineTo(cx, cy + s * 0.9);
      ctx.lineTo(cx + s, cy - s * 0.7);
      ctx.stroke();
    }
  },
  economicos(ctx) {
    // planos contábeis cruzados
    ctx.strokeStyle = rgba(PLAT, 0.35);
    for (let i = -5; i <= 5; i++) line(ctx, cx - 220, cy + i * 30, cx + 220, cy + i * 30);
    ctx.strokeStyle = rgba(GOLD, 0.85);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    const pts = [-220, -150, -90, -30, 40, 100, 170, 220];
    const ys = [90, 40, 70, -10, 20, -60, -40, -120];
    pts.forEach((x, i) => (i ? ctx.lineTo(cx + x, cy + ys[i]) : ctx.moveTo(cx + x, cy + ys[i])));
    ctx.stroke();
    ctx.strokeStyle = rgba(GOLD, 0.35);
    ctx.strokeRect(cx - 120, cy - 170, 240, 340);
    line(ctx, cx - 120, cy - 170, cx + 120, cy + 170);
  },
  juri(ctx) {
    // semicírculo arquitetônico (plenário)
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = i === 2 ? rgba(GOLD, 0.95) : rgba(PLAT, 0.22 + i * 0.05);
      ctx.beginPath();
      ctx.arc(cx, cy + 120, 80 + i * 40, Math.PI, 0);
      ctx.stroke();
    }
    ctx.strokeStyle = rgba(PLAT, 0.3);
    for (let a = 0; a <= 12; a++) {
      const t = Math.PI + (a / 12) * Math.PI;
      line(ctx, cx + Math.cos(t) * 80, cy + 120 + Math.sin(t) * 80, cx + Math.cos(t) * 240, cy + 120 + Math.sin(t) * 240);
    }
    ctx.strokeStyle = rgba(GOLD, 0.8);
    line(ctx, cx - 260, cy + 120, cx + 260, cy + 120);
    ctx.fillStyle = GOLD_L;
    ctx.fillRect(cx - 4, cy + 116, 8, 8);
  },
  habeas(ctx) {
    // anéis se abrindo
    for (let i = 0; i < 4; i++) {
      const r = 70 + i * 50;
      const gap = 0.25 + i * 0.22;
      ctx.strokeStyle = i === 0 ? rgba(GOLD, 0.95) : rgba(PLAT, 0.45 - i * 0.08);
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2 + gap, Math.PI * 1.5 - gap);
      ctx.stroke();
    }
    ctx.strokeStyle = rgba(GOLD, 0.6);
    ctx.setLineDash([4, 8]);
    line(ctx, cx, cy, cx, cy - 300);
    ctx.setLineDash([]);
    ctx.fillStyle = GOLD_L;
    ctx.fillRect(cx - 4, cy - 4, 8, 8);
  },
  investigacao(ctx) {
    // retícula forense
    ctx.strokeStyle = rgba(PLAT, 0.18);
    for (let i = -6; i <= 6; i++) {
      line(ctx, cx + i * 32, cy - 220, cx + i * 32, cy + 220);
      line(ctx, cx - 220, cy + i * 32, cx + 220, cy + i * 32);
    }
    ctx.strokeStyle = rgba(GOLD, 0.9);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx + 40, cy - 30, 110, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, cx + 40, cy - 170, cx + 40, cy + 110);
    line(ctx, cx - 100, cy - 30, cx + 180, cy - 30);
    ctx.strokeStyle = rgba(PLAT, 0.5);
    ctx.strokeRect(cx - 160, cy + 80, 90, 90);
    label(ctx, 'REF · 05', cx + 160, cy - 150, rgba(GOLD, 0.8));
  },
  patrimonio(ctx) {
    // volumes isométricos empilhados
    const iso = (x: number, y: number, s: number, a: number) => {
      ctx.strokeStyle = rgba(a > 0.8 ? GOLD : PLAT, a);
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.5);
      ctx.lineTo(x + s * 0.87, y);
      ctx.lineTo(x, y + s * 0.5);
      ctx.lineTo(x - s * 0.87, y);
      ctx.closePath();
      ctx.moveTo(x - s * 0.87, y);
      ctx.lineTo(x - s * 0.87, y + s * 0.6);
      ctx.lineTo(x, y + s * 1.1);
      ctx.lineTo(x + s * 0.87, y + s * 0.6);
      ctx.lineTo(x + s * 0.87, y);
      ctx.moveTo(x, y + s * 0.5);
      ctx.lineTo(x, y + s * 1.1);
      ctx.stroke();
    };
    iso(cx, cy + 60, 160, 0.35);
    iso(cx, cy - 40, 110, 0.55);
    iso(cx, cy - 120, 60, 0.95);
  },
  digitais(ctx) {
    // malha cristalina
    const pts: [number, number][] = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) pts.push([cx - 200 + c * 100 + (r % 2) * 50, cy - 250 + r * 100]);
    ctx.strokeStyle = rgba(PLAT, 0.24);
    pts.forEach(([x, y], i) => {
      pts.slice(i + 1).forEach(([x2, y2]) => {
        if (Math.hypot(x2 - x, y2 - y) < 115) line(ctx, x, y, x2, y2);
      });
    });
    ctx.strokeStyle = rgba(GOLD, 0.95);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 150);
    ctx.lineTo(cx + 130, cy);
    ctx.lineTo(cx, cy + 150);
    ctx.lineTo(cx - 130, cy);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = PLAT;
    pts.forEach(([x, y]) => ctx.fillRect(x - 1.5, y - 1.5, 3, 3));
  },
  execucao(ctx) {
    // tempo contínuo: marcadores lineares e progressão
    ctx.strokeStyle = rgba(PLAT, 0.3);
    for (let i = 0; i < 13; i++) {
      const y = cy - 240 + i * 40;
      line(ctx, cx - 160, y, cx - (i % 3 === 0 ? 100 : 130), y);
    }
    line(ctx, cx - 160, cy - 240, cx - 160, cy + 240);
    ctx.strokeStyle = rgba(GOLD, 0.9);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 100, cy + 200);
    ctx.lineTo(cx - 20, cy + 200);
    ctx.lineTo(cx - 20, cy + 80);
    ctx.lineTo(cx + 60, cy + 80);
    ctx.lineTo(cx + 60, cy - 40);
    ctx.lineTo(cx + 140, cy - 40);
    ctx.lineTo(cx + 140, cy - 160);
    ctx.lineTo(cx + 200, cy - 160);
    ctx.stroke();
    ctx.fillStyle = GOLD_L;
    ctx.fillRect(cx + 196, cy - 164, 8, 8);
  },
};

const AREA_INDEX: Record<AreaGlyph, string> = {
  defesa: '01', economicos: '02', juri: '03', habeas: '04', investigacao: '05', patrimonio: '06', digitais: '07', execucao: '08',
};

function drawArea(ctx: Ctx, area: AreaGlyph) {
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'square';
  AREA_DRAW[area](ctx);
  label(ctx, `ÁREA ${AREA_INDEX[area]} / 08`, 60, 80);
  footer(ctx, 'DIAGRAMA', 'ATUAÇÃO');
}

/* ───────── Tensão → Estratégia (Ato IV) ───────── */
function seeded(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function drawTension(ctx: Ctx, t: number) {
  const chaos = Math.max(0, 1 - t * 1.5);
  const order = Math.max(0, (t - 0.35) / 0.65);
  if (chaos > 0) {
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = i % 3 === 0 ? rgba(GREY, 0.7 * chaos) : rgba(TENSION, 0.95 * chaos);
      ctx.beginPath();
      const y0 = 90 + i * 28;
      for (let x = 50; x <= FACE_W - 50; x += 24) {
        const j = (seeded(i * 50 + x) - 0.5) * 44 * (1 - t);
        x === 50 ? ctx.moveTo(x, y0 + j) : ctx.lineTo(x, y0 + j);
      }
      ctx.stroke();
    }
  }
  // fase de contenção: anel que se fecha
  const mid = Math.max(0, 1 - Math.abs(t - 0.5) * 3);
  if (mid > 0) {
    ctx.strokeStyle = rgba(PLAT, 0.6 * mid);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 200 - mid * 40, 0, Math.PI * 2 * Math.min(1, t * 1.6));
    ctx.stroke();
  }
  if (order > 0) {
    // emblema de escudo/vértice sereno
    ctx.lineWidth = 2;
    ctx.strokeStyle = rgba(GOLD, order);
    ctx.beginPath();
    ctx.moveTo(cx - 170, cy - 170);
    ctx.lineTo(cx + 170, cy - 170);
    ctx.lineTo(cx + 170, cy + 10);
    ctx.lineTo(cx, cy + 200);
    ctx.lineTo(cx - 170, cy + 10);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = rgba(PLAT, 0.6 * order);
    ctx.beginPath();
    ctx.moveTo(cx - 100, cy - 120);
    ctx.lineTo(cx, cy + 90);
    ctx.lineTo(cx + 100, cy - 120);
    ctx.stroke();
    ctx.strokeStyle = rgba(GOLD, 0.35 * order);
    for (let i = 0; i < 7; i++) line(ctx, 60, cy + 260 + i * 12, FACE_W - 60, cy + 260 + i * 12);
  }
  const state = t < 0.34 ? 'TENSÃO' : t < 0.68 ? 'CONTENÇÃO' : 'ESTRATÉGIA ATIVA';
  const col = t < 0.34 ? 'rgba(200,110,115,0.9)' : t < 0.68 ? 'rgba(242,239,233,0.75)' : rgba(GOLD, 0.95);
  label(ctx, 'ESTADO', 60, 80);
  label(ctx, state, FACE_W - 60, 80, col, 'right');
  // barra de progresso
  ctx.fillStyle = 'rgba(242,239,233,0.1)';
  ctx.fillRect(60, FACE_H - 92, FACE_W - 120, 2);
  ctx.fillStyle = t < 0.5 ? rgba(TENSION, 1) : rgba(GOLD, 1);
  ctx.fillRect(60, FACE_H - 92, (FACE_W - 120) * t, 2);
  footer(ctx, 'CONTENÇÃO', 'ESTRATÉGIA');
}

/* ───────── Método 4 quadrantes (Ato V) ───────── */
function drawMethod(ctx: Ctx, p: number) {
  const pad = 70;
  const w = (FACE_W - pad * 2 - 20) / 2;
  const h = (FACE_H - 240 - 20) / 2;
  const names = ['ANÁLISE', 'ESTUDO', 'LINHA', 'ACOMPANH.'];
  for (let i = 0; i < 4; i++) {
    const x = pad + (i % 2) * (w + 20);
    const y = 120 + Math.floor(i / 2) * (h + 20);
    const on = Math.min(1, Math.max(0, p * 4 - i));
    ctx.fillStyle = rgba(GOLD, 0.06 * on);
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on > 0.01 ? rgba(GOLD, 0.25 + 0.65 * on) : 'rgba(242,239,233,0.16)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x, y, w, h);
    ctx.font = '300 64px "Inter Tight", Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = on > 0.5 ? rgba(PLAT, 0.9) : 'rgba(242,239,233,0.22)';
    ctx.fillText(`0${i + 1}`, x + 22, y + 80);
    label(ctx, names[i], x + 24, y + h - 26, on > 0.5 ? rgba(GOLD, 0.95) : 'rgba(242,239,233,0.3)');
    // traço de progresso
    ctx.fillStyle = rgba(GOLD, 0.9);
    ctx.fillRect(x, y + h - 2, w * on, 2);
  }
  label(ctx, 'MÉTODO', 60, 80);
  label(ctx, `${Math.min(4, Math.floor(p * 4 + 0.001))}/4`, FACE_W - 60, 80, rgba(GOLD, 0.9), 'right');
  footer(ctx, 'ABORDAGEM', '03');
}

function drawTarget(ctx: Ctx, f: FaceTarget) {
  ctx.save();
  base(ctx);
  ctx.lineWidth = 1.3;
  switch (f.mode) {
    case 'monogram': drawMonogram(ctx); break;
    case 'axes': drawAxes(ctx); break;
    case 'area': drawArea(ctx, f.area); break;
    case 'tension': drawTension(ctx, stage.tension); break;
    case 'method': drawMethod(ctx, stage.method); break;
  }
  ctx.restore();
}

export class FaceRenderer {
  readonly canvas: HTMLCanvasElement;
  private ctx: Ctx;
  private prev: HTMLCanvasElement;
  private prevCtx: Ctx;
  private target: FaceTarget = getFace();
  private fadeStart = 0;
  private fading = false;
  private dirty = true;
  private lastTension = -1;
  private lastMethod = -1;
  private unsub: () => void;
  onChange: (() => void) | null = null;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = FACE_W;
    this.canvas.height = FACE_H;
    this.ctx = this.canvas.getContext('2d')!;
    this.prev = document.createElement('canvas');
    this.prev.width = FACE_W;
    this.prev.height = FACE_H;
    this.prevCtx = this.prev.getContext('2d')!;
    this.unsub = onFace((t) => this.setTarget(t));
    // fontes carregadas depois → redesenha
    document.fonts?.ready.then(() => (this.dirty = true));
  }

  private setTarget(t: FaceTarget) {
    this.prevCtx.clearRect(0, 0, FACE_W, FACE_H);
    this.prevCtx.drawImage(this.canvas, 0, 0);
    this.target = t;
    this.fading = true;
    this.fadeStart = performance.now();
    this.dirty = true;
  }

  /** Retorna true se o canvas mudou neste frame. */
  update(now: number): boolean {
    const live = this.target.mode === 'tension' || this.target.mode === 'method';
    if (live) {
      const v = this.target.mode === 'tension' ? stage.tension : stage.method;
      const last = this.target.mode === 'tension' ? this.lastTension : this.lastMethod;
      if (Math.abs(v - last) > 0.002) {
        this.dirty = true;
        if (this.target.mode === 'tension') this.lastTension = v;
        else this.lastMethod = v;
      }
    }
    if (!this.dirty && !this.fading) return false;
    const ctx = this.ctx;
    if (this.fading) {
      const a = Math.min(1, (now - this.fadeStart) / 650);
      const e = 1 - Math.pow(1 - a, 3);
      drawTarget(ctx, this.target);
      ctx.save();
      ctx.globalAlpha = 1 - e;
      ctx.drawImage(this.prev, 0, 0);
      ctx.restore();
      if (a >= 1) this.fading = false;
    } else {
      drawTarget(ctx, this.target);
    }
    this.dirty = false;
    this.onChange?.();
    return true;
  }

  dispose() {
    this.unsub();
  }
}
