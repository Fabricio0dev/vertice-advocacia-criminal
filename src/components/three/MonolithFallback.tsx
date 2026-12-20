import { useEffect, useRef } from 'react';
import { FaceRenderer } from '../../lib/faceRenderer';
import { layerAnchors, stage } from '../../lib/stageState';

/**
 * Contingência sem WebGL: Monólito arquitetônico em CSS 3D multicamadas.
 * Lê o mesmo estado do palco (rotação, posição, explosão) que a cena WebGL.
 */
const VIS_H = 5.895; // altura visível equivalente da câmera WebGL (unidades de mundo)
const W = 2.0;
const H = 2.76;
const ASSEMBLED_Z = [0.148, 0.132, 0, 0.02, -0.165];
const EXPLODE_ORDER = [2, 1, 0, -1, -2];
const GAP = 0.95;
const SIDE = [-1, -1, -1, 1, 1];

const layerStyles: React.CSSProperties[] = [
  { background: 'linear-gradient(135deg, rgba(40,42,50,0.55), rgba(8,8,10,0.25) 40%, rgba(242,239,233,0.06) 60%, rgba(8,8,10,0.3))', border: '1px solid rgba(242,239,233,0.18)', inset: '2.5%' },
  { border: '5px solid #a98b55', boxShadow: 'inset 0 0 0 1px rgba(223,197,146,0.6), 0 0 0 1px rgba(143,115,67,0.8)', inset: 0 },
  { background: 'linear-gradient(180deg,#2e3036,#1a1b20 60%,#121317)', border: '1px solid rgba(242,239,233,0.12)', inset: 0 },
  { background: 'repeating-linear-gradient(90deg, rgba(242,239,233,0.06) 0 1px, transparent 1px 24px), #111115', border: '1px solid rgba(200,169,110,0.45)', inset: '5%' },
  { background: 'radial-gradient(circle at 50% 50%, rgba(200,169,110,0.18) 0 18%, transparent 19%), #0d0d10', border: '1px solid rgba(242,239,233,0.08)', inset: '-1%' },
];

export default function MonolithFallback() {
  const wrap = useRef<HTMLDivElement>(null);
  const obj = useRef<HTMLDivElement>(null);
  const faceSlot = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const anchors = useRef<(HTMLSpanElement | null)[]>([]);
  const rods = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const face = new FaceRenderer();
    face.canvas.style.cssText = 'width:100%;height:100%;display:block;';
    faceSlot.current?.appendChild(face.canvas);
    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!stage.visible) return;
      face.update(now);
      const el = wrap.current;
      const o = obj.current;
      if (!el || !o) return;
      const rect = el.getBoundingClientRect();
      const ppu = rect.height / VIS_H;
      const visW = rect.width / ppu;
      const fit = Math.min(1, (visW * 0.46) / W, (VIS_H * 0.5) / H);
      const unit = ppu * fit * stage.scale;
      o.style.width = `${W * unit}px`;
      o.style.height = `${H * unit}px`;
      const tx = stage.posX * rect.width;
      const ty = -stage.posY * rect.height + (1 - stage.intro) * 30;
      o.style.transform = `translate(-50%,-50%) translate3d(${tx}px,${ty}px,0) rotateY(${stage.rotY}rad) rotateX(${-stage.rotX}rad) rotateZ(${-stage.rotZ}rad)`;
      o.style.opacity = String(0.25 + 0.75 * stage.intro);
      layers.current.forEach((l, i) => {
        if (!l) return;
        const z = (ASSEMBLED_Z[i] + EXPLODE_ORDER[i] * GAP * stage.explode) * unit;
        l.style.transform = `translateZ(${z}px)`;
      });
      if (rods.current) {
        rods.current.style.transform = `translateY(${(1 - stage.rods) * 0.3 * unit}px)`;
        rods.current.style.opacity = String(Math.min(1, stage.rods * 1.5));
      }
      if (stage.explode > 0.02) {
        anchors.current.forEach((a, i) => {
          if (!a) return;
          const r = a.getBoundingClientRect();
          layerAnchors[i].x = r.left - rect.left;
          layerAnchors[i].y = r.top - rect.top;
        });
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      face.dispose();
      face.canvas.remove();
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" style={{ perspective: '1600px' }} aria-hidden="true">
      <div ref={obj} className="absolute left-1/2 top-1/2" style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
        {/* sombra */}
        <div className="absolute left-[-20%] right-[-20%] bottom-[-12%] h-[10%]" style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.7), transparent 70%)', transform: 'translateZ(-40px)' }} />
        {layerStyles.map((st, i) => (
          <div
            key={i}
            ref={(n) => {
              layers.current[i] = n;
            }}
            className="absolute inset-0"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div className="absolute" style={st}>
              {i === 0 && <div ref={faceSlot} className="absolute inset-[1.5%] opacity-95" />}
              {i === 3 && (
                <div ref={rods} className="absolute left-0 right-0 top-[8%] flex justify-center gap-[24%] opacity-0">
                  {[0, 1, 2].map((r) => (
                    <div key={r} className="h-[30%] w-[2px] bg-gradient-to-b from-[#DFC592] to-[#8F7343]" style={{ height: 120, marginTop: -110 }} />
                  ))}
                </div>
              )}
            </div>
            {i === 2 && (
              <>
                {/* laterais com frisos fresados */}
                {[-1, 1].map((s) => (
                  <div
                    key={s}
                    className="absolute top-0 h-full"
                    style={{
                      width: '12%',
                      left: s < 0 ? '-6%' : 'auto',
                      right: s > 0 ? '-6%' : 'auto',
                      transform: `rotateY(${s * 90}deg)`,
                      background: 'repeating-linear-gradient(180deg,#4b4d54 0 2px,#1a1b1f 2px 9px)',
                      borderLeft: '1px solid rgba(223,197,146,0.35)',
                    }}
                  />
                ))}
              </>
            )}
            <span
              ref={(n) => {
                anchors.current[i] = n;
              }}
              className="absolute top-1/2 h-px w-px"
              style={{ left: SIDE[i] < 0 ? '1%' : '99%' }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
