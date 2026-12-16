// 메인 첫 화면 3D: 빛 가닥 기둥(가운데) + 궤도 위 기록 점 + 대표 기록 패널 지시선. three.js
// 데이터: [data-core-data] JSON { years: [{ year, nodes: [{ id, label, cat, color, href, big }] }] }
// 연도 = 행성 하나(기둥 + 궤도 + 그해 기록 점). 아래로 SPACE 간격으로 놓고, 휠·스와이프·연도 버튼으로 카메라가 이동
// 모드(light·dark·blue)에 따라 색·섞는 방식·빛 번짐이 바뀜. 규칙: DESIGN.md "메인 무대"
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { navigate } from 'astro:transitions/client';

type CNode = { id: string; label: string; cat: string; color: string; href: string; big: boolean };
type CYear = { year: number; nodes: CNode[] };
type Mode = 'light' | 'dark' | 'blue' | 'paper' | 'forest';

let stop: (() => void) | null = null;
document.addEventListener('astro:before-swap', () => stop?.());

// 모드별 색. glow 모드(dark·forest)는 빛 번짐 + 더하기 섞기, 나머지는 종이 위 잉크처럼 보통 섞기
// star·starA: 뒤쪽 별 입자, grid·gridA: 궤도 아래 바닥 격자 (가운데 기둥보다 훨씬 옅게)
const THEME: Record<Mode, { cold: number; hot: number; spark: number; warm: number; ring: number; strand: number; spk: number; ringA: number; node: 'cat' | number; star: number; starA: number; grid: number; gridA: number; glow?: boolean }> = {
  dark: { cold: 0x2a6cff, hot: 0xb8fff0, spark: 0xe6fff8, warm: 0x4dffc3, ring: 0x4dffc3, strand: 0.1, spk: 0.7, ringA: 0.4, node: 'cat', star: 0xcfeaff, starA: 0.6, grid: 0x4dffc3, gridA: 0.075, glow: true },
  light: { cold: 0x111111, hot: 0xf26b1d, spark: 0xf26b1d, warm: 0x111111, ring: 0x111111, strand: 0.16, spk: 0.9, ringA: 0.35, node: 0xf26b1d, star: 0x111111, starA: 0.5, grid: 0x111111, gridA: 0.2 },
  paper: { cold: 0x141414, hot: 0xc8241b, spark: 0xc8241b, warm: 0x141414, ring: 0x141414, strand: 0.15, spk: 0.85, ringA: 0.35, node: 0xc8241b, star: 0x141414, starA: 0.45, grid: 0x141414, gridA: 0.18 },
  forest: { cold: 0x2f7a4f, hot: 0xe8ffb0, spark: 0xf4ffd8, warm: 0xc6f24e, ring: 0xc6f24e, strand: 0.1, spk: 0.7, ringA: 0.38, node: 0xc6f24e, star: 0xe8f5d0, starA: 0.5, grid: 0xc6f24e, gridA: 0.07, glow: true },
  blue: { cold: 0x2236c8, hot: 0x7d8cff, spark: 0x2236c8, warm: 0x5f6cc4, ring: 0x2236c8, strand: 0.15, spk: 0.85, ringA: 0.35, node: 0x2236c8, star: 0x2236c8, starA: 0.28, grid: 0x2236c8, gridA: 0.11 },
};

// 가닥: 아래 한 점에서 모여 올라가며 퍼졌다가 위에서 흩어지는 기둥
const STRAND = /* glsl */ `
  vec3 strand(float t, vec4 s, float time) {
    float h = mix(-1.55, 1.75 + s.w * 0.6, t);
    float env = pow(sin(3.14159 * clamp(t * 0.92 + 0.04, 0.0, 1.0)), 0.75);
    float r = env * (0.1 + s.y * 1.45) * (1.0 + 0.22 * sin(t * 7.0 + s.z + time * 0.9));
    float a = s.x + t * (1.6 + s.y) + time * (0.12 + s.y * 0.1) + 0.35 * sin(t * 5.0 + s.z + time * 0.6);
    vec3 p = vec3(cos(a) * r, h, sin(a) * r);
    p.xz += vec2(sin(time * 0.7 + s.z), cos(time * 0.5 + s.z * 1.3)) * pow(t, 3.0) * 0.35;
    return p;
  }
`;
const strandVert = /* glsl */ `
  attribute float aT;
  attribute vec4 aSeed; // x 각도, y 반지름 비율, z 위상, w 높이 비율
  uniform float uTime;
  varying float vA;
  varying float vHot;
  ${STRAND}
  void main() {
    vA = sin(3.14159 * aT) * (0.45 + aSeed.y * 0.35);
    vHot = (1.0 - aSeed.y) * sin(3.14159 * aT);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(strand(aT, aSeed, uTime), 1.0);
  }
`;
const strandFrag = /* glsl */ `
  uniform vec3 uCold;
  uniform vec3 uHot;
  uniform float uAlpha;
  varying float vA;
  varying float vHot;
  void main() {
    gl_FragColor = vec4(mix(uCold, uHot, smoothstep(0.35, 1.0, vHot)), vA * uAlpha);
  }
`;
// 빛 알갱이: 가닥을 따라 위로 흐름
const sparkVert = /* glsl */ `
  attribute vec4 aSeed;
  attribute float aOff;
  uniform float uTime;
  uniform float uPx;
  varying float vA;
  ${STRAND}
  void main() {
    float t = fract(aOff + uTime * (0.03 + aSeed.y * 0.03));
    vec4 mv = modelViewMatrix * vec4(strand(t, aSeed, uTime), 1.0);
    vA = sin(3.14159 * t);
    gl_PointSize = uPx * (1.4 + 2.6 * fract(aOff * 37.0)) * (6.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const sparkFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  varying float vA;
  void main() {
    float g = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(uColor, g * g * vA * uAlpha);
  }
`;

// 뒤쪽 별: 멀리 큰 껍질 위 작은 점, 천천히 깜박임
const starVert = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPx;
  varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vA = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.4 + aSeed * 0.8) + aSeed * 40.0));
    gl_PointSize = uPx * (0.8 + 1.8 * fract(aSeed * 13.0)) * (30.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const starFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  varying float vA;
  void main() {
    float g = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(uColor, g * vA * uAlpha);
  }
`;
// 바닥 격자: 가운데에서 멀어질수록 사라지는 선 + 가끔 퍼져 나가는 옅은 원
const gridVert = /* glsl */ `
  varying vec2 vP;
  void main() {
    vP = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const gridFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  uniform float uTime;
  varying vec2 vP;
  float lines(vec2 p, float step) {
    vec2 g = abs(fract(p / step - 0.5) - 0.5) / fwidth(p / step);
    return 1.0 - min(min(g.x, g.y), 1.0);
  }
  void main() {
    float d = length(vP);
    float fade = smoothstep(17.0, 3.0, d);
    float l = max(lines(vP, 0.8) * 0.55, lines(vP, 4.0));
    float pulse = smoothstep(0.35, 0.0, abs(d - mod(uTime * 1.6, 18.0))) * smoothstep(18.0, 4.0, d) * 0.3;
    gl_FragColor = vec4(uColor, (l + pulse) * fade * uAlpha);
  }
`;

// 점 그림: 빛 덩어리 + 고리 (dark) / 채운 원 + 고리 (light·blue)
function nodeTexture(glow: boolean) {
  const s = 128, c = document.createElement('canvas');
  c.width = c.height = s;
  const x = c.getContext('2d')!;
  if (glow) {
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.32, 'rgba(255,255,255,0.25)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, s, s);
  } else {
    x.fillStyle = 'rgba(255,255,255,1)';
    x.beginPath();
    x.arc(s / 2, s / 2, s * 0.14, 0, Math.PI * 2);
    x.fill();
  }
  x.strokeStyle = 'rgba(255,255,255,0.95)';
  x.lineWidth = glow ? 3 : 5;
  x.beginPath();
  x.arc(s / 2, s / 2, s * 0.3, 0, Math.PI * 2);
  x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function initCore3d() {
  stop?.();
  const stage = document.querySelector<HTMLElement>('[data-stage]');
  const canvas = stage?.querySelector<HTMLCanvasElement>('[data-core-canvas]');
  const raw = stage?.querySelector('[data-core-data]')?.textContent;
  if (!stage || !canvas || !raw) return;
  const box = canvas.parentElement!;
  const svg = stage.querySelector<SVGSVGElement>('[data-core-lines]');
  const tip = stage.querySelector<HTMLElement>('[data-core-tip]');
  const data: { years: CYear[] } = JSON.parse(raw);
  if (!data.years?.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = innerWidth < 760;

  // 제목: 모드마다 글꼴 폭이 달라도 항상 두 줄 (줄바꿈 없이, 넘치면 글자 크기만 줄임)
  const h1 = stage.querySelector<HTMLElement>('.hud-title .display');
  const fitTitle = () => {
    if (!h1) return;
    h1.style.fontSize = '';
    const lines = [...h1.querySelectorAll<HTMLElement>('[data-hero-line]')];
    const widest = Math.max(...lines.map((l) => l.scrollWidth));
    const avail = h1.parentElement!.clientWidth;
    if (widest > avail) h1.style.fontSize = `${(parseFloat(getComputedStyle(h1).fontSize) * avail) / widest}px`;
  };
  fitTitle();
  document.fonts?.ready.then(fitTitle);
  const titleObs = new MutationObserver(() => requestAnimationFrame(fitTitle));
  titleObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('resize', fitTitle);

  // 현지 시각
  const clk = stage.querySelector<HTMLElement>('[data-clock]');
  const fmt = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false });
  const tick = () => clk && (clk.textContent = `${fmt.format(new Date())} KST`);
  tick();
  const iv = setInterval(tick, 10000);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    stage.classList.add('core-nogl');
    stop = () => {
      clearInterval(iv);
      titleObs.disconnect();
      removeEventListener('resize', fitTitle);
      stop = null;
    };
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.9, 9.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = Math.PI * 0.22;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.autoRotate = !reduce;
  controls.autoRotateSpeed = 0.35;
  controls.target.set(0, 0.15, 0);

  const uTime = { value: 0 };
  const uPx = { value: renderer.getPixelRatio() };

  // ── 빛 가닥 기둥 ──
  const N = small ? 420 : 900, SEG = 48;
  const aT = new Float32Array(N * SEG), aSeed = new Float32Array(N * SEG * 4), idx: number[] = [];
  for (let i = 0; i < N; i++) {
    const s = [Math.random() * Math.PI * 2, Math.pow(Math.random(), 1.6), Math.random() * 10, Math.random()];
    for (let j = 0; j < SEG; j++) {
      const k = i * SEG + j;
      aT[k] = j / (SEG - 1);
      aSeed.set(s, k * 4);
      if (j < SEG - 1) idx.push(k, k + 1);
    }
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * SEG * 3), 3)); // 위치는 셰이더에서 계산
  sGeo.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  sGeo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 4));
  sGeo.setIndex(idx);
  sGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
  const mkStrand = () =>
    new THREE.ShaderMaterial({
      vertexShader: strandVert,
      fragmentShader: strandFrag,
      uniforms: { uTime, uCold: { value: new THREE.Color() }, uHot: { value: new THREE.Color() }, uAlpha: { value: 0.1 } },
      transparent: true,
      depthWrite: false,
    });

  // ── 빛 알갱이 ──
  const P = small ? 500 : 1100;
  const pSeed = new Float32Array(P * 4), pOff = new Float32Array(P);
  for (let i = 0; i < P; i++) {
    pSeed.set([Math.random() * Math.PI * 2, Math.pow(Math.random(), 1.3), Math.random() * 10, Math.random()], i * 4);
    pOff[i] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P * 3), 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 4));
  pGeo.setAttribute('aOff', new THREE.BufferAttribute(pOff, 1));
  pGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
  const mkSparks = () =>
    new THREE.ShaderMaterial({
      vertexShader: sparkVert,
      fragmentShader: sparkFrag,
      uniforms: { uTime, uPx, uColor: { value: new THREE.Color() }, uAlpha: { value: 0.7 } },
      transparent: true,
      depthWrite: false,
    });
  // 따뜻한 색 알갱이: 같은 흐름의 일부(18%)만 다른 각도로 한 겹 더
  const wGeo = pGeo.clone();
  wGeo.setDrawRange(0, Math.floor(P * 0.18));

  // ── 뒤쪽 별 (멀리, 천천히 회전) ──
  const S = small ? 320 : 900;
  const stPos = new Float32Array(S * 3), stSeed = new Float32Array(S);
  for (let i = 0; i < S; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = 16 + Math.random() * 22;
    const q = Math.sqrt(1 - u * u);
    stPos.set([Math.cos(th) * q * r, u * r * 0.7 + 2, Math.sin(th) * q * r], i * 3);
    stSeed[i] = Math.random();
  }
  const stGeo = new THREE.BufferGeometry();
  stGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
  stGeo.setAttribute('aSeed', new THREE.BufferAttribute(stSeed, 1));
  const stMat = new THREE.ShaderMaterial({
    vertexShader: starVert,
    fragmentShader: starFrag,
    uniforms: { uTime, uPx, uColor: { value: new THREE.Color() }, uAlpha: { value: 0.5 } },
    transparent: true,
    depthWrite: false,
  });
  const stars = new THREE.Points(stGeo, stMat);
  scene.add(stars);

  // ── 바닥 격자 (궤도 아래) ──
  const gMat = new THREE.ShaderMaterial({
    vertexShader: gridVert,
    fragmentShader: gridFrag,
    uniforms: { uTime, uColor: { value: new THREE.Color() }, uAlpha: { value: 0.15 } },
    transparent: true,
    depthWrite: false,
  });
  const gGeo = new THREE.PlaneGeometry(40, 40);

  // ── 궤도 + 기록 점 ──
  const R = 3.6;
  const ringPts = Array.from({ length: 181 }, (_, i) => {
    const a = (i / 180) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R);
  });
  const ringMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
  const innerMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
  const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
  const innerGeo = new THREE.BufferGeometry().setFromPoints(ringPts.map((p) => p.clone().multiplyScalar(0.55)));
  const glowTex = nodeTexture(true), flatTex = nodeTexture(false);

  // ── 연도별 행성 ──
  const SPACE = 13;
  const nodes: { n: CNode; w: number; a: number; size: number; sprite: THREE.Sprite; line: THREE.Line; cat: THREE.Color }[] = [];
  const worlds = data.years.map((y, w) => {
    const g = new THREE.Group();
    g.position.y = -w * SPACE;
    scene.add(g);
    const plume = new THREE.Group();
    plume.rotation.y = w * 1.9; // 해마다 기둥 모양이 조금 다르게 보이도록
    g.add(plume);
    const strand = new THREE.LineSegments(sGeo, mkStrand());
    const sparks = new THREE.Points(pGeo, mkSparks());
    const warm = new THREE.Points(wGeo, mkSparks());
    warm.rotation.y = 1.3;
    plume.add(strand, sparks, warm);
    const grid = new THREE.Mesh(gGeo, gMat);
    grid.rotation.x = -Math.PI / 2;
    grid.position.y = -1.85;
    g.add(grid);
    const orbit = new THREE.Group();
    orbit.rotation.x = 0.08;
    orbit.position.y = -0.55;
    g.add(orbit);
    orbit.add(new THREE.Line(ringGeo, ringMat), new THREE.Line(innerGeo, innerMat));
    y.nodes.forEach((n, i) => {
      const a = (i / Math.max(1, y.nodes.length)) * Math.PI * 2 + 0.4;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }));
      sprite.userData.i = nodes.length;
      orbit.add(sprite);
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
        new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }),
      );
      orbit.add(line);
      nodes.push({ n, w, a, size: n.big ? 0.8 : 0.55, sprite, line, cat: new THREE.Color(n.color) });
    });
    // k: 보이는 정도(지금 연도 1, 다른 연도는 옅게). 기록 없는 해는 기둥도 옅게
    return { year: y.year, empty: y.nodes.length === 0, strand, sparks, warm, k: 0 };
  });

  // 처음 연도: 한국 시각으로 올해(목록에 없으면 올해 이전 가장 가까운 해)
  const nowY = Number(new Intl.DateTimeFormat('en', { timeZone: 'Asia/Seoul', year: 'numeric' }).format(new Date()));
  let cur = 0;
  worlds.forEach((x, i) => x.year <= nowY && (cur = i));
  worlds.forEach((x, i) => (x.k = i === cur ? 1 : 0.25));
  let offY = -cur * SPACE;

  // ── 빛 번짐 (dark) ──
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.85, 0.3, 0.2));
  composer.addPass(new OutputPass());

  // ── 모드 적용 ──
  let mode: Mode | '' = '';
  const applyMode = (m: Mode) => {
    mode = m;
    const th = THEME[m];
    const glow = !!th.glow;
    const blend = glow ? THREE.AdditiveBlending : THREE.NormalBlending;
    const bg = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue('--panel').trim() || '#000');
    // dark는 빛 번짐 때문에 불투명 바탕, 나머지는 투명(뒤 격자가 보이게)
    // 빛 번짐 경로(render target)에서는 바탕색이 한 번 더 sRGB로 바뀌므로 미리 선형으로 맞춤
    renderer.setClearColor(glow ? bg.clone().convertSRGBToLinear() : bg, glow ? 1 : 0);
    scene.fog = glow ? new THREE.FogExp2(bg, 0.045) : null;
    for (const x of worlds) {
      const su = (x.strand.material as THREE.ShaderMaterial).uniforms;
      su.uCold.value.set(th.cold);
      su.uHot.value.set(th.hot);
      for (const [pts, col] of [[x.sparks, th.spark], [x.warm, th.warm]] as const) (pts.material as THREE.ShaderMaterial).uniforms.uColor.value.set(col);
    }
    stMat.uniforms.uColor.value.set(th.star);
    stMat.uniforms.uAlpha.value = th.starA;
    gMat.uniforms.uColor.value.set(th.grid);
    gMat.uniforms.uAlpha.value = th.gridA;
    ringMat.color.set(th.ring);
    ringMat.opacity = th.ringA;
    innerMat.color.set(th.ring);
    innerMat.opacity = th.ringA * 0.4;
    for (const mat of [...worlds.flatMap((x) => [x.strand.material, x.sparks.material, x.warm.material]), ringMat, innerMat, stMat, gMat] as THREE.Material[]) {
      mat.blending = blend;
      mat.needsUpdate = true;
    }
    for (const x of nodes) {
      const c = th.node === 'cat' ? x.cat : new THREE.Color(x.n.big ? th.node : th.ring);
      const sm = x.sprite.material as THREE.SpriteMaterial;
      sm.map = glow ? glowTex : flatTex;
      sm.color.copy(c);
      sm.blending = blend;
      sm.needsUpdate = true;
      const lm = x.line.material as THREE.LineBasicMaterial;
      lm.color.copy(c);
      lm.blending = blend;
      lm.needsUpdate = true;
    }
  };

  // 연도 버튼·빈 해 안내·대표 기록 패널
  const yearBtns = [...stage.querySelectorAll<HTMLButtonElement>('[data-year-btn]')];
  const emptyMsg = stage.querySelector<HTMLElement>('[data-year-empty]');
  let calls: (readonly [HTMLElement, number])[] = [];
  const showYear = () => {
    const x = worlds[cur];
    stage.dataset.year = String(x.year);
    yearBtns.forEach((b, i) => b.setAttribute('aria-current', String(i === cur)));
    if (emptyMsg) {
      emptyMsg.hidden = !x.empty;
      emptyMsg.textContent = `${x.year} · 아직 기록 없음`;
    }
    for (const [el, i] of calls) el.classList.toggle('is-off', i < 0 || nodes[i].w !== cur);
  };
  const go = (i: number) => {
    i = Math.max(0, Math.min(worlds.length - 1, i));
    if (i === cur) return;
    cur = i;
    hover = -1;
    showYear();
  };
  yearBtns.forEach((b, i) => b.addEventListener('click', () => go(i)));
  // 휠: 한 번 굴림 = 한 해. 트랙패드 관성으로 여러 해를 건너뛰지 않도록 멈출 때까지 잠금
  let acc = 0, lockUntil = 0;
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || (e.target as Element).closest?.('dialog, #site-menu')) return;
    e.preventDefault();
    const now = performance.now();
    if (now < lockUntil) {
      lockUntil = Math.max(lockUntil, now + 180);
      return;
    }
    acc += e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1); // Firefox 등은 줄 단위(deltaMode 1)로 3 정도만 옴
    if (Math.abs(acc) > 30) {
      go(cur + Math.sign(acc));
      acc = 0;
      lockUntil = now + 700;
    }
  };
  addEventListener('wheel', onWheel, { passive: false, capture: true }); // 화면 어디서 굴려도 (메인은 스크롤 없음). capture: 다른 요소가 먼저 막아도 받음
  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input, textarea, select, dialog') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') go(cur + 1);
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') go(cur - 1);
    else return;
    e.preventDefault();
  };
  document.addEventListener('keydown', onKey);

  const resize = () => {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // 좁은 화면: 궤도 전체가 가로로 들어오도록 거리 조정
    const fit = (R + 0.2) / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    camera.position.sub(controls.target).setLength(Math.max(9.2, fit)).add(controls.target);
  };
  camera.position.y += offY;
  controls.target.y += offY;
  const ro = new ResizeObserver(resize);
  ro.observe(box);
  resize();

  // ── 가리키기·누르기 ──
  let hover = -1;
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let down: [number, number] | null = null;
  const pick = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(nodes.filter((x) => x.w === cur).map((x) => x.sprite))[0];
    return hit ? (hit.object.userData.i as number) : -1;
  };
  const onMove = (e: PointerEvent) => {
    hover = pick(e);
    canvas.style.cursor = hover >= 0 ? 'pointer' : 'grab';
  };
  const onLeave = () => (hover = -1);
  const onDown = (e: PointerEvent) => (down = [e.clientX, e.clientY]);
  const onUp = (e: PointerEvent) => {
    if (down) {
      const dx = e.clientX - down[0], dy = e.clientY - down[1];
      if (Math.hypot(dx, dy) < 6) {
        const i = pick(e);
        if (i >= 0) navigate(nodes[i].n.href);
      } else if (e.pointerType !== 'mouse' && Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.5) go(cur + (dy < 0 ? 1 : -1)); // 위로 밀기 = 다음 해
    }
    down = null;
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  controls.addEventListener('start', () => (controls.autoRotate = false));

  // 대표 기록 패널 ↔ 기록 점
  calls = [...stage.querySelectorAll<HTMLElement>('[data-callout]')].map((el) => {
    const i = nodes.findIndex((x) => x.n.id === el.dataset.node);
    el.addEventListener('pointerenter', () => (hover = i));
    el.addEventListener('pointerleave', () => (hover = -1));
    return [el, i] as const;
  });
  showYear();

  // ── 그리기 ──
  const clock = new THREE.Clock();
  const v = new THREE.Vector3();
  const screen: [number, number][] = nodes.map(() => [0, 0]);
  let raf = 0, t = 0;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    const m = (document.documentElement.dataset.theme as Mode) || 'light';
    if (m !== mode && THEME[m]) applyMode(m);
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt * (reduce ? 0.15 : 1);
    uTime.value = t;
    const spin = t * 0.05;
    stars.rotation.y = t * 0.008;
    // 연도 이동: 카메라와 회전 중심을 같이 아래·위로
    const ty = -cur * SPACE;
    const ny = reduce ? ty : offY + (ty - offY) * (1 - Math.exp(-dt * 3.2));
    camera.position.y += ny - offY;
    controls.target.y += ny - offY;
    offY = ny;
    stars.position.y = offY;
    const th = mode ? THEME[mode] : THEME.light;
    worlds.forEach((x, i) => {
      x.k += ((i === cur ? 1 : 0.25) - x.k) * (reduce ? 1 : 1 - Math.exp(-dt * 3));
      const e = x.empty ? 0.5 : 1;
      (x.strand.material as THREE.ShaderMaterial).uniforms.uAlpha.value = th.strand * x.k * e;
      for (const pts of [x.sparks, x.warm]) (pts.material as THREE.ShaderMaterial).uniforms.uAlpha.value = th.spk * x.k * e;
    });
    const w = box.clientWidth, h = box.clientHeight;
    nodes.forEach((x, i) => {
      const a = x.a + spin;
      x.sprite.position.set(Math.cos(a) * R, 0, Math.sin(a) * R);
      const on = i === hover;
      x.sprite.scale.setScalar(x.size * (1 + 0.06 * Math.sin(t * 2 + i)) * (on ? 1.35 : 1));
      const arr = x.line.geometry.attributes.position as THREE.BufferAttribute;
      arr.setXYZ(0, x.sprite.position.x, 0, x.sprite.position.z);
      arr.setXYZ(1, Math.cos(a) * 0.25, 0.55 + 0.25 * Math.sin(i * 1.7), Math.sin(a) * 0.25);
      arr.needsUpdate = true;
      const k = worlds[x.w].k;
      (x.line.material as THREE.LineBasicMaterial).opacity = (on ? 0.85 : th.glow ? 0.28 : 0.22) * k;
      (x.sprite.material as THREE.SpriteMaterial).opacity = k;
      x.sprite.getWorldPosition(v).project(camera);
      screen[i] = [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
    });
    controls.update();
    if (mode && THEME[mode].glow) composer.render();
    else renderer.render(scene, camera);

    if (tip) {
      if (hover >= 0) {
        const [x, y] = screen[hover];
        tip.hidden = false;
        tip.textContent = `${nodes[hover].n.cat} · ${nodes[hover].n.label}`;
        const tw = tip.offsetWidth, tx = x + 16 + tw > w ? x - 16 - tw : x + 16;
        tip.style.transform = `translate(${Math.round(Math.max(0, tx))}px, ${Math.round(y - 34)}px)`;
      } else tip.hidden = true;
    }
    // 지시선: 넓은 화면에서만, 패널 → 해당 기록 점
    if (svg && innerWidth > 1023) {
      const sr = stage.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
      let out = '';
      for (const [el, i] of calls) {
        if (i < 0 || nodes[i].w !== cur) continue;
        const b = el.getBoundingClientRect();
        const px = screen[i][0] + cr.left - sr.left, py = screen[i][1] + cr.top - sr.top;
        const bx = (b.left + b.right) / 2 - sr.left < px ? b.right - sr.left : b.left - sr.left;
        const by = b.top + b.height / 2 - sr.top, mx = (bx + px) / 2;
        out += `<path d="M${bx} ${by}H${mx}L${px.toFixed(1)} ${py.toFixed(1)}"${i === hover ? ' class="on"' : ''}/><rect x="${bx - 3}" y="${by - 3}" width="6" height="6"/>`;
      }
      svg.innerHTML = out;
    } else if (svg?.innerHTML) svg.innerHTML = '';
  };
  frame();

  stop = () => {
    cancelAnimationFrame(raf);
    clearInterval(iv);
    removeEventListener('wheel', onWheel, { capture: true });
    titleObs.disconnect();
    removeEventListener('resize', fitTitle);
    document.removeEventListener('keydown', onKey);
    ro.disconnect();
    controls.dispose();
    composer.dispose();
    renderer.dispose();
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      (mesh.material as THREE.Material | undefined)?.dispose?.();
    });
    glowTex.dispose();
    flatTex.dispose();
    stop = null;
  };
}
