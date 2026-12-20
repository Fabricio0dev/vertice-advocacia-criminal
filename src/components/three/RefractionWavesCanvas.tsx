import { useEffect, useRef } from 'react';
import { stage } from '../../lib/stageState';

/**
 * Ato IV — ondas horizontais de partículas/vetores.
 * Esquerda: ruído acusatório (vinho #7A2E33 + chumbo), denso e irregular.
 * Direita: fluxo refratado pelo Monólito, paralelo e cadenciado (champanhe + platina).
 */
interface Props {
  mobile: boolean;
  reduced: boolean;
}

interface Stream {
  base: number; // 0..1
  amp: number;
  freq: number;
  speed: number;
  phase: number;
  grey: boolean;
}

function rnd(i: number) {
  const x = Math.sin(i * 91.17 + 7.3) * 43758.5453;
  return x - Math.floor(x);
}

export default function RefractionWavesCanvas({ mobile, reduced }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio, mobile ? 1.5 : 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const nLeft = mobile ? 22 : 44;
    const nRight = mobile ? 11 : 22;
    const left: Stream[] = Array.from({ length: nLeft }, (_, i) => ({
      base: 0.2 + rnd(i) * 0.6,
      amp: 10 + rnd(i + 100) * 34,
      freq: 0.006 + rnd(i + 200) * 0.014,
      speed: 0.6 + rnd(i + 300) * 1.4,
      phase: rnd(i + 400) * Math.PI * 2,
      grey: rnd(i + 500) > 0.62,
    }));

    let raf = 0;
    let last = -1;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const k = stage.waves;
      if (!stage.visible || k < 0.005) {
        if (last !== 0) {
          ctx.clearRect(0, 0, w, h);
          last = 0;
        }
        return;
      }
      last = k;
      const t = reduced ? 0 : now * 0.001;
      ctx.clearRect(0, 0, w, h);
      const mx = w / 2 + stage.posX * w;
      const my = h / 2 - stage.posY * h;
      const band = Math.min(h * 0.16, 120);
      ctx.globalAlpha = k;
      ctx.lineCap = 'round';

      // ── Esquerda: ruído entrando no Monólito
      for (const s of left) {
        ctx.beginPath();
        const y0 = s.base * h;
        for (let x = -10; x <= mx; x += 12) {
          const p = Math.max(0, Math.min(1, x / mx));
          const conv = p * p; // converge para a faixa do Monólito
          const noise =
            Math.sin(x * s.freq + t * s.speed * 2 + s.phase) * s.amp +
            Math.sin(x * s.freq * 2.7 - t * s.speed * 3.1) * s.amp * 0.45 +
            (rnd(Math.floor(x / 12) + s.phase * 10 + Math.floor(t * 6)) - 0.5) * 6;
          const target = my + (s.base - 0.5) * band * 2;
          const y = y0 * (1 - conv) + target * conv + noise * (1 - conv * 0.7);
          x <= -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        const g = ctx.createLinearGradient(0, 0, mx, 0);
        const col = s.grey ? '74,74,82' : '122,46,51';
        g.addColorStop(0, `rgba(${col},0)`);
        g.addColorStop(0.35, `rgba(${col},${s.grey ? 0.5 : 0.75})`);
        g.addColorStop(1, `rgba(${col},0.9)`);
        ctx.strokeStyle = g;
        ctx.lineWidth = s.grey ? 0.8 : 1.1;
        ctx.stroke();
        // partículas
        for (let j = 0; j < 3; j++) {
          const px = ((t * 60 * s.speed + j * mx * 0.33 + s.phase * 100) % mx + mx) % mx;
          const p = px / mx;
          const conv = p * p;
          const y = s.base * h * (1 - conv) + (my + (s.base - 0.5) * band * 2) * conv + Math.sin(px * s.freq + t * s.speed * 2 + s.phase) * s.amp * (1 - conv * 0.7);
          ctx.fillStyle = s.grey ? 'rgba(140,140,150,0.6)' : 'rgba(176,82,88,0.85)';
          ctx.fillRect(px - 1, y - 1, 2, 2);
        }
      }

      // ── Direita: fluxo refinado emergindo do Monólito
      const span = w - mx;
      for (let i = 0; i < nRight; i++) {
        const lane = (i + 0.5) / nRight - 0.5; // -0.5..0.5
        const yStart = my + lane * band * 1.6;
        const yEnd = my + lane * h * 0.62;
        ctx.beginPath();
        for (let x = 0; x <= span + 12; x += 12) {
          const p = x / span;
          const e = 1 - Math.pow(1 - Math.min(1, p * 1.6), 3);
          const y = yStart + (yEnd - yStart) * e + Math.sin(p * 6 + t * 0.8 + i) * 1.2;
          x === 0 ? ctx.moveTo(mx + x, y) : ctx.lineTo(mx + x, y);
        }
        const gold = i % 3 !== 1;
        const g = ctx.createLinearGradient(mx, 0, w, 0);
        const col = gold ? '200,169,110' : '242,239,233';
        g.addColorStop(0, `rgba(${col},0.9)`);
        g.addColorStop(0.7, `rgba(${col},${gold ? 0.5 : 0.3})`);
        g.addColorStop(1, `rgba(${col},0)`);
        ctx.strokeStyle = g;
        ctx.lineWidth = gold ? 1 : 0.7;
        ctx.setLineDash(gold ? [] : [2, 10]);
        ctx.lineDashOffset = -t * 40;
        ctx.stroke();
        ctx.setLineDash([]);
        // pulsos cadenciados
        const px = ((t * 90 + i * 37) % span + span) % span;
        const p = px / span;
        const e = 1 - Math.pow(1 - Math.min(1, p * 1.6), 3);
        const y = yStart + (yEnd - yStart) * e;
        ctx.fillStyle = gold ? 'rgba(223,197,146,0.95)' : 'rgba(242,239,233,0.8)';
        ctx.fillRect(mx + px - 6, y - 0.5, 12, 1);
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [mobile, reduced]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
