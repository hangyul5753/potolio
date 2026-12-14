// 3D 보기: 빛 가닥 기둥(가운데) + 궤도 위 기록 점. three.js, 빛 번짐(bloom)
// 데이터: [data-core-data] JSON { nodes: [{ id, label, cat, period, summary, color, href, big }] }
// 규칙: DESIGN.md "3D 보기"
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

type CNode = { id: string; label: string; cat: string; period: string; summary: string; color: string; href: string; big: boolean };

let stop: (() => void) | null = null;
document.addEventListener('astro:before-swap', () => stop?.());

// 가닥: 아래 한 점에서 모여 올라가며 퍼졌다가 위에서 흩어지는 기둥
const strandVert = /* glsl */ `
  attribute float aT;
  attribute vec4 aSeed; // x 각도, y 반지름 비율, z 위상, w 높이 비율
  uniform float uTime;
  varying float vA;
  varying float vHot;
  vec3 strand(float t, vec4 s, float time) {
    float h = mix(-1.55, 1.75 + s.w * 0.6, t);
    float env = pow(sin(3.14159 * clamp(t * 0.92 + 0.04, 0.0, 1.0)), 0.75);
    float r = env * (0.1 + s.y * 1.45) * (1.0 + 0.22 * sin(t * 7.0 + s.z + time * 0.9));
    float a = s.x + t * (1.6 + s.y) + time * (0.12 + s.y * 0.1) + 0.35 * sin(t * 5.0 + s.z + time * 0.6);
    vec3 p = vec3(cos(a) * r, h, sin(a) * r);
    // 위쪽 끝은 바람에 날리듯 흔들림
    p.xz += vec2(sin(time * 0.7 + s.z), cos(time * 0.5 + s.z * 1.3)) * pow(t, 3.0) * 0.35;
    return p;
  }
  void main() {
    vec3 p = strand(aT, aSeed, uTime);
    vA = sin(3.14159 * aT) * (0.45 + aSeed.y * 0.35);
    vHot = (1.0 - aSeed.y) * sin(3.14159 * aT);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const strandFrag = /* glsl */ `
  uniform vec3 uCold;
  uniform vec3 uHot;
  varying float vA;
  varying float vHot;
  void main() {
    vec3 c = mix(uCold, uHot, smoothstep(0.35, 1.0, vHot));
    gl_FragColor = vec4(c, vA * 0.1);
  }
`;
// 빛 알갱이: 가닥을 따라 위로 흐름
const sparkVert = /* glsl */ `
  attribute vec4 aSeed;
  attribute float aOff;
  uniform float uTime;
  uniform float uPx;
  varying float vA;
  vec3 strand(float t, vec4 s, float time) {
    float h = mix(-1.55, 1.75 + s.w * 0.6, t);
    float env = pow(sin(3.14159 * clamp(t * 0.92 + 0.04, 0.0, 1.0)), 0.75);
    float r = env * (0.1 + s.y * 1.45) * (1.0 + 0.22 * sin(t * 7.0 + s.z + time * 0.9));
    float a = s.x + t * (1.6 + s.y) + time * (0.12 + s.y * 0.1) + 0.35 * sin(t * 5.0 + s.z + time * 0.6);
    vec3 p = vec3(cos(a) * r, h, sin(a) * r);
    p.xz += vec2(sin(time * 0.7 + s.z), cos(time * 0.5 + s.z * 1.3)) * pow(t, 3.0) * 0.35;
    return p;
  }
  void main() {
    float t = fract(aOff + uTime * (0.03 + aSeed.y * 0.03));
    vec3 p = strand(t, aSeed, uTime);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vA = sin(3.14159 * t);
    gl_PointSize = uPx * (1.4 + 2.6 * fract(aOff * 37.0)) * (6.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const sparkFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float g = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, g * g * vA * 0.7);
  }
`;

function glowTexture() {
  const s = 128, c = document.createElement('canvas');
  c.width = c.height = s;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.32, 'rgba(255,255,255,0.25)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, s, s);
  // 테두리 고리
  x.strokeStyle = 'rgba(255,255,255,0.9)';
  x.lineWidth = 3;
  x.beginPath();
  x.arc(s / 2, s / 2, s * 0.3, 0, Math.PI * 2);
  x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function initCore3d() {
  stop?.();
  const root = document.querySelector<HTMLElement>('[data-core]');
  if (!root) return;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-core-canvas]')!;
  const labels = root.querySelector<HTMLElement>('[data-core-labels]')!;
  const panel = root.querySelector<HTMLElement>('[data-core-panel]')!;
  const data: { nodes: CNode[] } = JSON.parse(root.querySelector('[data-core-data]')!.textContent || '{"nodes":[]}');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = innerWidth < 760;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    root.classList.add('core-nogl');
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.setClearColor(0x02040d, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x02040d, 0.045);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.9, 9.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 5;
  controls.maxDistance = 15;
  controls.minPolarAngle = Math.PI * 0.22;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.autoRotate = !reduce;
  controls.autoRotateSpeed = 0.35;
  controls.target.set(0, 0.15, 0);

  // ── 빛 가닥 기둥 ──
  const N = small ? 420 : 900, SEG = 48;
  const pos = new Float32Array(N * SEG * 3); // 셰이더에서 위치 계산, 값은 자리만
  const aT = new Float32Array(N * SEG);
  const aSeed = new Float32Array(N * SEG * 4);
  const idx: number[] = [];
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
  sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sGeo.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  sGeo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 4));
  sGeo.setIndex(idx);
  sGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
  const uniforms = { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() } };
  const sMat = new THREE.ShaderMaterial({
    vertexShader: strandVert,
    fragmentShader: strandFrag,
    uniforms: { ...uniforms, uCold: { value: new THREE.Color(0x1f4dff) }, uHot: { value: new THREE.Color(0xbfe9ff) } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  sMat.uniforms.uTime = uniforms.uTime;
  scene.add(new THREE.LineSegments(sGeo, sMat));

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
  const mkSparks = (color: number) =>
    new THREE.ShaderMaterial({
      vertexShader: sparkVert,
      fragmentShader: sparkFrag,
      uniforms: { uTime: uniforms.uTime, uPx: uniforms.uPx, uColor: { value: new THREE.Color(color) } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  scene.add(new THREE.Points(pGeo, mkSparks(0xdff4ff)));
  // 따뜻한 색 알갱이 (일부만)
  const warm = new THREE.Points(pGeo.clone().setDrawRange(0, Math.floor(P * 0.18)), mkSparks(0xffc27a));
  warm.rotation.y = 1.3;
  scene.add(warm);

  // 바닥 빛 웅덩이
  const tex = glowTexture();
  const pool = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0x1d5bff, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.scale.set(3.2, 1.2, 1);
  pool.position.set(0, -1.65, 0);
  scene.add(pool);

  // 먼 별
  const stars = new Float32Array(700 * 3);
  for (let i = 0; i < 700; i++) {
    const r = 18 + Math.random() * 20, a = Math.random() * Math.PI * 2, y = (Math.random() - 0.5) * 30;
    stars.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(stars, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x6f86c9, size: 0.06, transparent: true, opacity: 0.7, depthWrite: false })));

  // ── 궤도 + 기록 점 ──
  const R = 3.6, TILT = 0.08;
  const orbit = new THREE.Group();
  orbit.rotation.x = TILT;
  orbit.position.y = -0.55;
  scene.add(orbit);
  const ringPts = Array.from({ length: 181 }, (_, i) => {
    const a = (i / 180) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R);
  });
  const ringMat = new THREE.LineBasicMaterial({ color: 0x3a6dff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false });
  orbit.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts), ringMat));
  const inner = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts.map((p) => p.clone().multiplyScalar(0.55))), ringMat.clone());
  (inner.material as THREE.LineBasicMaterial).opacity = 0.18;
  orbit.add(inner);

  const nodes = data.nodes.map((n, i) => {
    const a = (i / Math.max(1, data.nodes.length)) * Math.PI * 2 + 0.4;
    const color = new THREE.Color(n.color);
    const size = n.big ? 0.8 : 0.55;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sprite.scale.setScalar(size);
    sprite.userData.i = i;
    orbit.add(sprite);
    // 중심으로 잇는 선
    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    orbit.add(line);
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'core-label mono';
    el.innerHTML = `<b></b><span></span>`;
    el.querySelector('b')!.textContent = n.label;
    el.querySelector('span')!.textContent = n.cat;
    el.style.setProperty('--c', n.color);
    el.addEventListener('click', () => select(i));
    labels.appendChild(el);
    return { n, a, size, sprite, line, el };
  });

  // ── 빛 번짐 ──
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.9, 0.35, 0.18);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const resize = () => {
    const w = root.clientWidth, h = root.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // 좁은 화면: 궤도 전체(이름표 포함)가 가로로 들어오도록 거리 조정
    const fit = (R + 1) / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
    const d = Math.max(9.2, fit);
    controls.maxDistance = Math.max(15, d * 1.3);
    camera.position.sub(controls.target).setLength(d).add(controls.target);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();

  // ── 선택·안내판 ──
  let active = -1, hover = -1;
  const title = panel.querySelector<HTMLElement>('[data-core-title]')!;
  const meta = panel.querySelector<HTMLElement>('[data-core-meta]')!;
  const sum = panel.querySelector<HTMLElement>('[data-core-sum]')!;
  const more = panel.querySelector<HTMLAnchorElement>('[data-core-more]')!;
  function select(i: number) {
    active = i;
    const n = data.nodes[i];
    panel.hidden = false;
    panel.style.setProperty('--c', n.color);
    title.textContent = n.label;
    meta.textContent = [n.cat, n.period].filter(Boolean).join(' · ');
    sum.textContent = n.summary;
    sum.hidden = !n.summary;
    more.href = n.href;
    nodes.forEach((x, j) => x.el.classList.toggle('is-on', j === i));
  }
  panel.querySelector('[data-core-close]')?.addEventListener('click', () => {
    panel.hidden = true;
    active = -1;
    nodes.forEach((x) => x.el.classList.remove('is-on'));
  });

  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let down: [number, number] | null = null;
  const pick = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(nodes.map((x) => x.sprite))[0];
    return hit ? (hit.object.userData.i as number) : -1;
  };
  const onMove = (e: PointerEvent) => {
    hover = pick(e);
    canvas.style.cursor = hover >= 0 ? 'pointer' : 'grab';
  };
  const onDown = (e: PointerEvent) => (down = [e.clientX, e.clientY]);
  const onUp = (e: PointerEvent) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) {
      const i = pick(e);
      if (i >= 0) select(i);
    }
    down = null;
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  controls.addEventListener('start', () => (controls.autoRotate = false));

  // ── 그리기 ──
  const clock = new THREE.Clock();
  const v = new THREE.Vector3(), core = new THREE.Vector3();
  let raf = 0, visible = true, t = 0;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(root);
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt * (reduce ? 0.15 : 1);
    uniforms.uTime.value = t;
    const spin = t * 0.05;
    const w = root.clientWidth, h = root.clientHeight;
    nodes.forEach((x, i) => {
      const a = x.a + spin;
      x.sprite.position.set(Math.cos(a) * R, 0, Math.sin(a) * R);
      const on = i === active || i === hover;
      const pulse = 1 + 0.06 * Math.sin(t * 2 + i);
      x.sprite.scale.setScalar(x.size * pulse * (on ? 1.35 : 1));
      // 선: 점 → 기둥 안쪽 높이
      core.set(Math.cos(a) * 0.25, 0.55 + 0.25 * Math.sin(i * 1.7), Math.sin(a) * 0.25);
      const arr = x.line.geometry.attributes.position as THREE.BufferAttribute;
      arr.setXYZ(0, x.sprite.position.x, 0, x.sprite.position.z);
      arr.setXYZ(1, core.x, core.y, core.z);
      arr.needsUpdate = true;
      (x.line.material as THREE.LineBasicMaterial).opacity = on ? 0.8 : 0.28;
      // 이름표 위치
      x.sprite.getWorldPosition(v);
      const depth = v.clone().applyMatrix4(camera.matrixWorldInverse).z;
      v.project(camera);
      x.el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
      x.el.style.opacity = String(Math.max(0.35, Math.min(1, (-depth - 4) / 6)));
      x.el.style.zIndex = String(Math.max(1, Math.round(200 + depth * 5)));
    });
    controls.update();
    composer.render();
  };
  frame();

  stop = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    controls.dispose();
    composer.dispose();
    renderer.dispose();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (m.material as THREE.Material | undefined)?.dispose?.();
    });
    tex.dispose();
    labels.replaceChildren();
    stop = null;
  };
}
