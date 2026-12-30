import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FaceRenderer } from '../../lib/faceRenderer';
import { ceder, criarNitidez, placaServe, type Nitidez } from '../../lib/nitidez';
import { layerAnchors, stage } from '../../lib/stageState';
import {
  basaltSealTexture,
  brushedTexture,
  buildStudioEnvironment,
  chassisCapTexture,
  contactShadowTexture,
  mineralTexture,
  plateTexture,
} from '../../lib/proceduralTextures';

/* Dimensões do Monólito (proporção ≈ 1 : 1.38 : 0.24) */
const W = 2.0;
const H = 2.76;
const D = 0.24;
/** Posição de cada camada montada, no eixo Z local (frente = +Z). */
const ASSEMBLED_Z = [0.148, 0.132, 0, 0.02, -0.165];
/** Ordem de separação na vista explodida. */
const EXPLODE_ORDER = [2, 1, 0, -1, -2];
const EXPLODE_GAP = 0.95;
/** Lado do callout por camada (âncora na borda correspondente). */
const ANCHOR_SIDE = [-1, -1, -1, 1, 1];

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function slab(w: number, h: number, depth: number, bevel: number, radius = 0.02) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, radius), {
    depth: Math.max(0.001, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 4,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g;
}

/** Mapeia UV das tampas da ExtrudeGeometry (coordenadas da forma) para 0..1. */
function normalizeCapUV(g: THREE.BufferGeometry, w: number, h: number) {
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const pos = g.attributes.position as THREE.BufferAttribute;
  const normal = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    if (Math.abs(normal.getZ(i)) > 0.5) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  }
  uv.needsUpdate = true;
}

interface EngineOpts {
  mobile: boolean;
  reduced: boolean;
  finePointer: boolean;
  /** `volta`: a placa foi tirada do site e pode ser devolvida. */
  onLost: (volta: boolean) => void;
}

export class MonolithEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  private root = new THREE.Group();
  private pivot = new THREE.Group();
  private layers: THREE.Group[] = [];
  private rods: THREE.Mesh[] = [];
  private shadow = new THREE.Mesh();
  private face: FaceRenderer;
  private faceTex: THREE.CanvasTexture;
  private envRT?: THREE.WebGLRenderTarget;
  private nitidez: Nitidez;
  private morto = false;
  private envMats: { m: THREE.MeshStandardMaterial; base: number }[] = [];
  private disposables: { dispose(): void }[] = [];
  private raf = 0;
  private visW = 1;
  private visH = 1;
  private fit = 1;
  private width = 1;
  private height = 1;
  private tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  private lastKey = '';
  private ro: ResizeObserver;
  private v3 = new THREE.Vector3();

  constructor(private container: HTMLElement, private opts: EngineOpts) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    const gl = this.renderer.getContext();
    if (!placaServe(gl)) {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      throw new Error('desenho por software');
    }
    const nitidez = Math.min(window.devicePixelRatio, opts.mobile ? 1.5 : 2);
    this.renderer.setPixelRatio(nitidez);
    this.nitidez = criarNitidez(gl, nitidez, (e) => { this.renderer.setPixelRatio(e); this.lastKey = ''; }, () => opts.onLost(false));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(0x000000, 0);
    const canvas = this.renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.opacity = '0';
    canvas.style.transition = 'opacity 0.6s ease';
    container.appendChild(canvas);
    canvas.addEventListener('webglcontextlost', this.handleLost, false);

    this.camera.position.set(0, 0, 11);
    this.scene.add(this.root);
    this.root.add(this.pivot);

    this.face = new FaceRenderer();
    this.faceTex = new THREE.CanvasTexture(this.face.canvas);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    this.faceTex.anisotropy = 4;
    this.face.onChange = () => (this.faceTex.needsUpdate = true);
    this.disposables.push(this.faceTex);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
    if (opts.finePointer && !opts.reduced) window.addEventListener('pointermove', this.onPointer, { passive: true });
    this.montar().catch((err) => {
      console.warn('[VÉRTICE] Cena 3D não montada, ativando a reserva em CSS.', err);
      if (!this.morto) opts.onLost(false);
    });
  }

  /** Monta a cena em etapas curtas: num celular lento, montar tudo de uma vez congelava a abertura. */
  private async montar() {
    for (const _etapa of this.build()) {
      await ceder();
      if (this.morto) return;
    }
    this.envRT = buildStudioEnvironment(this.renderer);
    this.scene.environment = this.envRT.texture;
    await ceder();
    if (this.morto) return;
    // A placa prepara os materiais em segundo plano, sem segurar a página.
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.morto) return;
    this.nitidez.comecar(() => this.desenhar(performance.now()));
    this.renderer.domElement.style.opacity = '1';
    this.raf = requestAnimationFrame(this.loop);
  }

  private std(params: THREE.MeshStandardMaterialParameters, envBase = 1) {
    const m = new THREE.MeshStandardMaterial(params);
    m.envMapIntensity = envBase;
    this.envMats.push({ m, base: envBase });
    this.disposables.push(m);
    return m;
  }

  private *build() {
    const brushed = brushedTexture();
    brushed.repeat.set(2, 2);
    yield;
    const mineral = mineralTexture();
    yield;
    const plateTex = plateTexture();
    const capTex = chassisCapTexture();
    yield;
    const sealTex = basaltSealTexture();
    yield;
    this.disposables.push(brushed, mineral, plateTex, capTex, sealTex);

    /* 01 — Lâmina frontal em vidro fumê óptico + face dinâmica */
    const l1 = new THREE.Group();
    const glassGeo = slab(1.86, 2.62, 0.034, 0.012, 0.012);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0c0d11'),
      metalness: 0,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.34,
      ior: 1.52,
      specularIntensity: 1,
      envMapIntensity: 1.6,
    });
    this.envMats.push({ m: glassMat, base: 1.6 });
    const glass = new THREE.Mesh(glassGeo, glassMat);
    const faceMat = new THREE.MeshBasicMaterial({ map: this.faceTex, toneMapped: false });
    const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8 * 1.38125), faceMat);
    facePlane.position.z = -0.022;
    l1.add(facePlane, glass);
    this.disposables.push(glassGeo, glassMat, faceMat, facePlane.geometry);

    /* 02 — Moldura de precisão em bronze escovado */
    const l2 = new THREE.Group();
    const outer = roundedRect(2.0, 2.76, 0.02);
    outer.holes.push(roundedRect(1.86, 2.62, 0.012) as unknown as THREE.Path);
    const frameGeo = new THREE.ExtrudeGeometry(outer, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2, curveSegments: 4 });
    frameGeo.translate(0, 0, -0.015);
    const frameMat = this.std({ color: '#b8995f', metalness: 0.92, roughness: 0.34, roughnessMap: brushed }, 1.25);
    l2.add(new THREE.Mesh(frameGeo, frameMat));
    this.disposables.push(frameGeo);

    yield;

    /* 03 — Chassi estrutural usinado com frisos fresados */
    const l3 = new THREE.Group();
    const chassisGeo = slab(W, H, D, 0.018, 0.03);
    normalizeCapUV(chassisGeo, W, H);
    const capMat = this.std({ color: '#ffffff', map: capTex, metalness: 0.75, roughness: 0.5 }, 0.9);
    const sideMat = this.std({ color: '#3a3c43', metalness: 0.85, roughness: 0.4, roughnessMap: brushed }, 1.1);
    l3.add(new THREE.Mesh(chassisGeo, [capMat, sideMat]));
    // frisos horizontais nas laterais (InstancedMesh)
    const ribGeo = new THREE.BoxGeometry(0.012, 0.014, D * 0.74);
    const ribMat = this.std({ color: '#5b5d64', metalness: 0.95, roughness: 0.22 }, 1.6);
    const ribCount = 24;
    const ribs = new THREE.InstancedMesh(ribGeo, ribMat, ribCount * 2);
    const m4 = new THREE.Matrix4();
    let k = 0;
    for (const side of [-1, 1]) {
      for (let i = 0; i < ribCount; i++) {
        m4.makeTranslation(side * (W / 2 + 0.002), -H / 2 + 0.22 + i * ((H - 0.44) / (ribCount - 1)), 0);
        ribs.setMatrixAt(k++, m4);
      }
    }
    l3.add(ribs);
    // friso vertical (canal) em cada lateral
    const channelGeo = new THREE.BoxGeometry(0.016, H - 0.3, 0.02);
    const channelMat = this.std({ color: '#0d0d10', metalness: 0.4, roughness: 0.7 }, 0.4);
    for (const side of [-1, 1]) {
      const ch = new THREE.Mesh(channelGeo, channelMat);
      ch.position.set(side * (W / 2 + 0.004), 0, D * 0.42);
      l3.add(ch);
    }
    this.disposables.push(chassisGeo, ribGeo, channelGeo);

    /* 04 — Placa interna de análise + hastes douradas */
    const l4 = new THREE.Group();
    const plateGeo = new THREE.BoxGeometry(1.8, 2.5, 0.014);
    const plateEdge = this.std({ color: '#8f7343', metalness: 0.9, roughness: 0.35 }, 1.2);
    const plateFace = this.std({ color: '#ffffff', map: plateTex, metalness: 0.6, roughness: 0.45, emissive: new THREE.Color('#c8a96e'), emissiveMap: plateTex, emissiveIntensity: 0.22 }, 0.8);
    l4.add(new THREE.Mesh(plateGeo, [plateEdge, plateEdge, plateEdge, plateEdge, plateFace, plateEdge]));
    const rodGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.75, 16);
    const rodMat = this.std({ color: '#c8a96e', metalness: 0.95, roughness: 0.3, roughnessMap: brushed }, 1.4);
    const capGeo = new THREE.SphereGeometry(0.026, 16, 12);
    for (const x of [-0.55, 0, 0.55]) {
      const rod = new THREE.Mesh(rodGeo, rodMat);
      rod.position.set(x, H / 2 - 0.4, 0);
      const cap = new THREE.Mesh(capGeo, rodMat);
      cap.position.y = 0.375;
      rod.add(cap);
      l4.add(rod);
      this.rods.push(rod);
    }
    this.disposables.push(plateGeo, rodGeo, capGeo);

    yield;

    /* 05 — Base em basalto obsidiana com selo gravado */
    const l5 = new THREE.Group();
    const baseGeo = slab(2.04, 2.8, 0.09, 0.022, 0.02);
    normalizeCapUV(baseGeo, 2.04, 2.8);
    const baseCap = this.std({ color: '#ffffff', map: sealTex, metalness: 0.1, roughness: 0.82, roughnessMap: mineral }, 0.7);
    const baseSide = this.std({ color: '#141418', metalness: 0.15, roughness: 0.78, roughnessMap: mineral }, 0.8);
    l5.add(new THREE.Mesh(baseGeo, [baseCap, baseSide]));
    this.disposables.push(baseGeo);

    this.layers = [l1, l2, l3, l4, l5];
    this.layers.forEach((l, i) => {
      l.position.z = ASSEMBLED_Z[i];
      this.pivot.add(l);
    });

    // sombra de contato
    const shTex = contactShadowTexture();
    const shMat = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: 0.6 });
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.6), shMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.shadow);
    this.disposables.push(shTex, shMat, this.shadow.geometry);
    yield;
  }

  private handleLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.opts.onLost(true);
  };

  private onPointer = (e: PointerEvent) => {
    this.tilt.ty = ((e.clientX / window.innerWidth) * 2 - 1) * THREE.MathUtils.degToRad(6);
    this.tilt.tx = ((e.clientY / window.innerHeight) * 2 - 1) * THREE.MathUtils.degToRad(4);
  };

  private resize() {
    const r = this.container.getBoundingClientRect();
    this.width = Math.max(1, r.width);
    this.height = Math.max(1, r.height);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.visH = 2 * this.camera.position.z * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.visW = this.visH * this.camera.aspect;
    // escala responsiva: o Monólito ocupa no máx. ~46% da largura e ~50% da altura
    this.fit = Math.min(1, (this.visW * 0.46) / W, (this.visH * 0.5) / H);
    this.lastKey = '';
  }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    if (!stage.visible || document.hidden) return this.nitidez.pausar();
    this.nitidez.quadro(now);
    this.desenhar(now);
  };

  private desenhar(now: number) {
    const faceChanged = this.face.update(now);

    this.tilt.x += (this.tilt.tx - this.tilt.x) * 0.06;
    this.tilt.y += (this.tilt.ty - this.tilt.y) * 0.06;
    const float = this.opts.reduced ? 0 : Math.sin(now * 0.0006) * 0.025;

    const key = [stage.intro, stage.rotX, stage.rotY, stage.rotZ, stage.posX, stage.posY, stage.scale, stage.explode, stage.rods, this.tilt.x.toFixed(4), this.tilt.y.toFixed(4), float.toFixed(4)].join('|');
    if (key === this.lastKey && !faceChanged) return;
    this.lastKey = key;

    const intro = stage.intro;
    const s = stage.scale * this.fit;
    this.root.position.set(stage.posX * this.visW, stage.posY * this.visH + float + (1 - intro) * -0.35, 0);
    this.root.rotation.set(this.tilt.x, this.tilt.y, 0);
    this.root.scale.setScalar(s);
    this.pivot.rotation.set(stage.rotX, stage.rotY, stage.rotZ, 'YXZ');

    const ex = stage.explode;
    this.layers.forEach((l, i) => {
      l.position.z = ASSEMBLED_Z[i] + EXPLODE_ORDER[i] * EXPLODE_GAP * ex;
    });
    this.rods.forEach((r, i) => {
      r.position.y = H / 2 - 0.4 + stage.rods * (0.62 + (i === 1 ? 0.12 : 0));
    });

    // acendimento progressivo das luzes de recorte
    const env = 0.12 + 0.88 * intro;
    this.envMats.forEach(({ m, base }) => (m.envMapIntensity = base * env));

    const sh = this.shadow.material as THREE.MeshBasicMaterial;
    sh.opacity = 0.55 * intro * (1 - ex) * Math.max(0, Math.cos(stage.rotX));
    this.shadow.position.set(this.root.position.x, this.root.position.y - (H / 2) * s - 0.2, 0);
    this.shadow.scale.setScalar(s);

    this.renderer.render(this.scene, this.camera);
    this.updateAnchors();
  }

  private updateAnchors() {
    if (stage.explode < 0.02) return;
    this.layers.forEach((l, i) => {
      this.v3.set(ANCHOR_SIDE[i] * 0.98, 0, 0);
      l.localToWorld(this.v3);
      this.v3.project(this.camera);
      layerAnchors[i].x = (this.v3.x * 0.5 + 0.5) * this.width;
      layerAnchors[i].y = (-this.v3.y * 0.5 + 0.5) * this.height;
    });
  }

  dispose() {
    this.morto = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    window.removeEventListener('pointermove', this.onPointer);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleLost);
    this.face.dispose();
    this.disposables.forEach((d) => d.dispose());
    this.envRT?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

interface Props {
  mobile: boolean;
  reduced: boolean;
  finePointer: boolean;
  onLost: (volta: boolean) => void;
}

export default function MonolithScene({ mobile, reduced, finePointer, onLost }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const lostRef = useRef(onLost);
  lostRef.current = onLost;

  useEffect(() => {
    if (!ref.current) return;
    let engine: MonolithEngine | null = null;
    try {
      engine = new MonolithEngine(ref.current, { mobile, reduced, finePointer, onLost: (volta) => lostRef.current(volta) });
    } catch (err) {
      console.warn('[VÉRTICE] WebGL indisponível, ativando fallback CSS.', err);
      lostRef.current(false);
    }
    return () => engine?.dispose();
  }, [mobile, reduced, finePointer]);

  return <div ref={ref} className="absolute inset-0" aria-hidden="true" />;
}
