import * as THREE from 'three';

/** Todas as texturas são geradas em código — nenhum arquivo externo. */

function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Escovamento horizontal para roughnessMap metálico. */
export function brushedTexture(seed = 7) {
  const [c, ctx] = makeCanvas(512, 512);
  const r = rand(seed);
  ctx.fillStyle = 'rgb(120,120,120)';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const y = r() * 512;
    const v = 90 + r() * 90;
    ctx.strokeStyle = `rgba(${v},${v},${v},${0.18 + r() * 0.3})`;
    ctx.lineWidth = r() * 1.4 + 0.3;
    ctx.beginPath();
    const x = r() * 512;
    ctx.moveTo(x - 300, y);
    ctx.lineTo(x + 300, y + (r() - 0.5) * 1.2);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

/** Micro-textura mineral fosca (basalto). */
export function mineralTexture(seed = 11) {
  const [c, ctx] = makeCanvas(512, 512);
  const img = ctx.createImageData(512, 512);
  const r = rand(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 150 + (r() - 0.5) * 90 + (r() > 0.995 ? -80 : 0);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

/** Sombra de contato radial suave. */
export function contactShadowTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,0.85)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.35)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Placa interna: geometria de vértice/triângulos gravada em dourado. */
export function plateTexture() {
  const W = 512;
  const H = 708;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = '#18181d';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(200,169,110,0.7)';
  ctx.lineWidth = 1.2;
  const cx = W / 2;
  for (let i = 0; i < 7; i++) {
    const s = 40 + i * 32;
    ctx.beginPath();
    ctx.moveTo(cx - s, H / 2 - s * 0.8);
    ctx.lineTo(cx, H / 2 + s);
    ctx.lineTo(cx + s, H / 2 - s * 0.8);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(242,239,233,0.12)';
  for (let x = 32; x < W; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 20);
    ctx.lineTo(x, H - 20);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(200,169,110,0.35)';
  ctx.strokeRect(18, 18, W - 36, H - 36);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Topo do chassi: bolsões fresados (visíveis na vista explodida). */
export function chassisCapTexture() {
  const W = 512;
  const H = 708;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = '#3b3d44';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.strokeRect(44, 44, W - 88, H - 88);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(90, 110, W - 180, 180);
  ctx.fillRect(90, 330, (W - 200) / 2, 260);
  ctx.fillRect(110 + (W - 200) / 2, 330, (W - 200) / 2 - 20, 260);
  ctx.strokeStyle = 'rgba(200,169,110,0.35)';
  ctx.beginPath();
  ctx.arc(W / 2, 200, 44, 0, Math.PI * 2);
  ctx.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Base em basalto com selo VÉRTICE gravado. */
export function basaltSealTexture() {
  const W = 512;
  const H = 708;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = '#0f0f12';
  ctx.fillRect(0, 0, W, H);
  const r = rand(5);
  for (let i = 0; i < 9000; i++) {
    const v = 20 + r() * 26;
    ctx.fillStyle = `rgba(${v},${v},${v + 2},0.6)`;
    ctx.fillRect(r() * W, r() * H, 1.2, 1.2);
  }
  ctx.strokeStyle = 'rgba(200,169,110,0.42)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 98, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W / 2 - 50, H / 2 - 36);
  ctx.lineTo(W / 2, H / 2 + 50);
  ctx.lineTo(W / 2 + 50, H / 2 - 36);
  ctx.stroke();
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillStyle = 'rgba(200,169,110,0.5)';
  ctx.textAlign = 'center';
  ctx.fillText('V É R T I C E', W / 2, H / 2 + 160);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Estúdio procedural: faixas de luz (Lightformers) renderizadas via PMREMGenerator.
 * Duas faixas laterais branco-quentes (rim light), softbox superior e contraluz dourada baixa.
 */
export function buildStudioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  const disposables: { dispose(): void }[] = [];
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(24, 24, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#060607'), side: THREE.BackSide }),
  );
  env.add(room);
  disposables.push(room.geometry, room.material as THREE.Material);

  const formers: [number, number, number, number, number, string, number, [number, number, number]][] = [
    // w, h, x, y, z, color, intensidade, lookAt
    [0.55, 9, -6, 0.5, 1.5, '#fff1df', 7.5, [0, 0, 0]],
    [0.55, 9, 6, 0.5, 1.5, '#fff1df', 7.5, [0, 0, 0]],
    [0.3, 9, -5, 0, -3.5, '#ffe7c4', 4, [0, 0, 0]],
    [0.3, 9, 5, 0, -3.5, '#ffe7c4', 4, [0, 0, 0]],
    [5, 3, 0, 7, 1, '#ffffff', 2.6, [0, 0, 0]],
    [5, 1.4, 0, -1.2, -7, '#c8a96e', 1.6, [0, 0, 0]],
    [8, 4, 0, 1, 9, '#f2efe9', 0.18, [0, 0, 0]],
  ];
  for (const [w, h, x, y, z, color, intensity, look] of formers) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.lookAt(...look);
    env.add(m);
    disposables.push(m.geometry, mat);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.035);
  pmrem.dispose();
  disposables.forEach((d) => d.dispose());
  return rt;
}
