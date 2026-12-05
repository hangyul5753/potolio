// 메인 첫 화면 연결 그래프 구체 (옵시디언 그래프 보기 방식). 규칙: DESIGN.md "메인 무대"
// 데이터: [data-graph-data] JSON { nodes: [{ id, label, type, href, pin }], edges: [[a, b]] }
// type: rec(기록) | cat(분야) | tag(태그) | skill(역량). 기록 점은 [data-callout][data-node] 패널과 지시선으로 연결
import { navigate } from 'astro:transitions/client';
import { motionAllowed } from './motion';

type GNode = { id: string; label: string; type: 'rec' | 'cat' | 'tag' | 'skill'; href?: string; pin?: number };
type Graph = { nodes: GNode[]; edges: [number, number][] };
type V3 = [number, number, number];

let raf = 0;
let cleanup: (() => void) | null = null;
document.addEventListener('astro:before-swap', () => cleanup?.());

const norm = (v: V3, r = 1): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [(v[0] / l) * r, (v[1] / l) * r, (v[2] / l) * r];
};
// 구 위에 고르게 n개 (피보나치 배치)
const fib = (n: number, off = 0): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - y * y), a = (i + off) * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);
const TYPE_NAME = { rec: '기록', cat: '분야', tag: '태그', skill: '역량' } as const;

// 빛 번짐용 원형 그라데이션 그림 (색이 바뀔 때만 다시 만듦)
function glowSprite(rgb: string, size = 64) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, `rgba(${rgb},0.9)`);
  g.addColorStop(0.25, `rgba(${rgb},0.35)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g;
  x.fillRect(0, 0, size, size);
  return c;
}
const hexToRgb = (hex: string) => {
  const m = hex.trim().replace('#', '');
  const n = parseInt(m.length === 3 ? m.replace(/./g, (c) => c + c) : m, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

export function initGraph() {
  cleanup?.();
  const cv = document.querySelector<HTMLCanvasElement>('[data-graph]');
  const svg = document.querySelector<SVGSVGElement>('[data-graph-lines]');
  const stage = cv?.closest<HTMLElement>('[data-stage]');
  const raw = document.querySelector('[data-graph-data]')?.textContent;
  if (!cv || !svg || !stage || !raw) return;
  const g: Graph = JSON.parse(raw);
  const cx = cv.getContext('2d')!;
  const tip = stage.querySelector<HTMLElement>('[data-graph-tip]');
  const small = innerWidth < 600;

  // ── 배치 ──────────────────────────────────────────────
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // 대표 1~4번 기록은 각 패널(c1~c4) 쪽 방향, 나머지 기록은 뒤쪽에 고르게
  const PIN: V3[] = [norm([0.6, 0.55, -0.6]), norm([-0.75, 0.12, -0.65]), norm([0.75, -0.2, -0.62]), norm([-0.32, -0.75, -0.6])];
  const recs = g.nodes.map((n, i) => (n.type === 'rec' ? i : -1)).filter((i) => i >= 0);
  const free = recs.filter((i) => g.nodes[i].pin === undefined);
  const backPos = fib(Math.max(free.length, 2), 0.7).map((p) => norm([p[0], p[1], Math.abs(p[2]) + 0.4]));
  const pos: V3[] = g.nodes.map(() => [0, 0, 0]);
  recs.forEach((ni) => (pos[ni] = g.nodes[ni].pin !== undefined ? PIN[g.nodes[ni].pin! % 4] : backPos[free.indexOf(ni)]));
  const nb: number[][] = g.nodes.map(() => []);
  g.edges.forEach(([a, b]) => (nb[a].push(b), nb[b].push(a)));
  // 분야·태그·역량: 연결된 기록들의 가운데 방향 + 약간 흔들기
  g.nodes.forEach((n, i) => {
    if (n.type === 'rec') return;
    const linked = nb[i].filter((j) => g.nodes[j].type === 'rec');
    let v: V3 = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
    if (linked.length) {
      v = linked.reduce<V3>((s, j) => [s[0] + pos[j][0], s[1] + pos[j][1], s[2] + pos[j][2]], [0, 0, 0]);
      const spread = n.type === 'cat' ? 0.2 : 0.62;
      v = [v[0] / linked.length + (rnd() - 0.5) * spread, v[1] / linked.length + (rnd() - 0.5) * spread, v[2] / linked.length + (rnd() - 0.5) * spread];
    }
    pos[i] = norm(v, n.type === 'cat' ? 0.7 : 0.95 + rnd() * 0.05);
  });
  // 선: 구 표면을 따라 휘는 곡선 (두 점 사이 구면 보간)
  const SEG = 14;
  const arcs: V3[][] = g.edges.map(([a, b]) => {
    const A = pos[a], B = pos[b], ra = Math.hypot(...A), rb = Math.hypot(...B);
    return Array.from({ length: SEG + 1 }, (_, s) => {
      const t = s / SEG;
      return norm([A[0] * (1 - t) + B[0] * t, A[1] * (1 - t) + B[1] * t, A[2] * (1 - t) + B[2] * t], (ra * (1 - t) + rb * t) * (1 + Math.sin(t * Math.PI) * 0.04));
    });
  });
  // 선 위를 흐르는 신호 (선마다 하나, 출발 시각·속도 다르게)
  const pulses = g.edges.map(() => ({ off: rnd(), speed: 0.00018 + rnd() * 0.00022 }));

  // 장식: 바깥 격자 (가장 가까운 점 3개끼리 연결)
  const shell = fib(small ? 150 : 240);
  const shellSize = shell.map(() => (rnd() < 0.12 ? 2.6 : rnd() < 0.4 ? 1.7 : 1.1));
  const shellEdges: [number, number][] = [];
  shell.forEach((p, i) => {
    const d = shell.map((q, j) => [j, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2]).sort((a, b) => a[1] - b[1]);
    for (let k = 1; k <= 3; k++) if (i < d[k][0]) shellEdges.push([i, d[k][0]]);
  });
  // 장식: 가운데에서 바깥으로 퍼지는 빛줄기 (화면 좌표, 극좌표)
  const streaks = Array.from({ length: small ? 70 : 150 }, () => ({ a: rnd() * Math.PI * 2, d: rnd(), v: 0.6 + rnd() * 1.4, w: 0.5 + rnd() * 1.2 }));
  // 장식: 행성 주변 별자리 (화면 기준, 행성 반지름 R 단위). 별 4~7개를 이어 그린 무리
  const constel = Array.from({ length: small ? 5 : 8 }, (_, ci, arr = small ? 5 : 8) => {
    const a = (ci / arr) * Math.PI * 2 + (rnd() - 0.5) * 0.5;
    const d = small ? 1.1 + rnd() * 0.25 : 1.45 + rnd() * 0.9;
    const k = 0.35 + rnd() * 0.5; // 깊이: 클수록 마우스·회전에 많이 움직임
    const n = 4 + Math.floor(rnd() * 4);
    const stars: { x: number; y: number; m: number; tw: number }[] = [];
    let x = 0, y = 0, dir = rnd() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      stars.push({ x, y, m: rnd() < 0.3 ? 1 : 0.55 + rnd() * 0.3, tw: rnd() * Math.PI * 2 });
      dir += (rnd() - 0.5) * 1.6;
      const step = 0.1 + rnd() * 0.16;
      x += Math.cos(dir) * step;
      y += Math.sin(dir) * step;
    }
    const lines: [number, number][] = stars.slice(1).map((_, i) => [i, i + 1]);
    if (n > 4 && rnd() < 0.6) lines.push([Math.floor(n / 2), n - 1]);
    return { a, d, k, stars, lines, delay: 600 + ci * 260 };
  });
  // 장식: 먼 별
  const far = Array.from({ length: small ? 90 : 200 }, () => ({ x: rnd(), y: rnd(), m: 0.3 + rnd() * 0.7, tw: rnd() * Math.PI * 2, k: 0.1 + rnd() * 0.2 }));
  // 첫 등장: 흩어진 위치에서 모여듦
  const scatter: V3[] = g.nodes.map(() => norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], 1.6 + rnd() * 0.9));
  const shellScatter: V3[] = shell.map(() => norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], 1.5 + rnd() * 1.2));

  // ── 상태 ──────────────────────────────────────────────
  const moving = motionAllowed();
  let W = 0, H = 0, dpr = 1;
  let phase = 0; // 좌우 흔들림 진행 (멈출 땐 이 값만 멈춤 → 다시 움직여도 끊김 없음)
  let spd = 1; // 0~1, 마우스를 올리면 부드럽게 0으로
  let base = 0, rot = 0, tilt = 0.12, tiltBase = 0.12;
  let vel = 0; // 끌기를 놓은 뒤 남는 회전 관성
  let drag: number[] | null = null;
  let hover = -1, tapped = -1;
  let mx = 0, my = 0, pmx = 0, pmy = 0; // 마우스 위치 (-1~1)와 부드럽게 따라가는 값
  let last = performance.now();
  const born = performance.now();
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
  };
  const ro = new ResizeObserver(size);
  ro.observe(cv);

  const wide = () => W > 700;
  const R = () => Math.min(W, H) * (wide() ? 0.34 : 0.42);
  const CX = () => W * (wide() ? 0.55 : 0.5);
  const CY = () => H * 0.52;
  const proj = (p: V3): V3 => {
    const rr = rot + pmx * 0.3, tt = tilt + pmy * 0.18;
    const c = Math.cos(rr), s = Math.sin(rr);
    const X = p[0] * c - p[2] * s, Z = p[0] * s + p[2] * c;
    const ct = Math.cos(tt), st = Math.sin(tt);
    const Y = p[1] * ct - Z * st, Z2 = p[1] * st + Z * ct;
    const f = 3 / (3 + Math.max(-1.8, Z2));
    return [CX() + X * R() * f, CY() - Y * R() * f, Z2];
  };

  // ── 입력 ──────────────────────────────────────────────
  let screen: V3[] = [];
  const pick = (x: number, y: number) => {
    let best = -1, bd = 18 * 18;
    screen.forEach((p, i) => {
      const d = (p[0] - x) ** 2 + (p[1] - y) ** 2;
      if (d < bd) (bd = d), (best = i);
    });
    return best;
  };
  const local = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  let lastX = 0, lastT = 0;
  const down = (e: PointerEvent) => {
    drag = [e.clientX, e.clientY, rot, tilt, 0];
    lastX = e.clientX;
    lastT = performance.now();
    vel = 0;
    cv.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (drag) {
      drag[4] = Math.max(drag[4], Math.abs(e.clientX - drag[0]) + Math.abs(e.clientY - drag[1]));
      // 앞면이 손가락·마우스를 그대로 따라오도록 화면 1px = 1/R 라디안
      const k = 1 / Math.max(80, R());
      rot = drag[2] + (e.clientX - drag[0]) * k;
      tilt = Math.max(-1, Math.min(1, drag[3] + (e.clientY - drag[1]) * k));
      const now = performance.now();
      vel = ((e.clientX - lastX) * k) / Math.max(8, now - lastT);
      lastX = e.clientX;
      lastT = now;
    }
    const [x, y] = local(e);
    hover = pick(x, y);
    cv.style.cursor = hover >= 0 && g.nodes[hover].href ? 'pointer' : drag ? 'grabbing' : 'grab';
  };
  const up = (e: PointerEvent) => {
    const moved = drag ? drag[4] : 99;
    if (drag) {
      // 놓은 자리에서 그대로 이어서 흔들리도록 기준점 다시 잡기
      base = rot - Math.sin(phase) * 0.55;
      tiltBase = tilt;
    }
    drag = null;
    if (moved >= 6) tapped = -1;
    else {
      vel = 0;
      const [x, y] = local(e);
      const i = pick(x, y);
      // 마우스: 바로 이동. 터치: 첫 번째 누름은 이름 표시, 같은 점을 한 번 더 누르면 이동
      if (i >= 0 && g.nodes[i].href && (e.pointerType === 'mouse' || tapped === i)) navigate(g.nodes[i].href!);
      tapped = i;
      hover = i;
    }
  };
  const leave = (e: PointerEvent) => {
    if (!drag && e.pointerType === 'mouse') hover = -1;
  };
  cv.addEventListener('pointerdown', down);
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointerleave', leave);
  // 마우스 위치에 따라 행성·별자리가 살짝 기울어짐 (무대 전체에서 감지, 마우스만)
  const look = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = stage.getBoundingClientRect();
    mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
  };
  const unlook = () => ((mx = 0), (my = 0));
  stage.addEventListener('pointermove', look);
  stage.addEventListener('pointerleave', unlook);

  const callIdx = [...stage.querySelectorAll<HTMLElement>('[data-callout]')].map((el) => [el, g.nodes.findIndex((n) => n.id === el.dataset.node)] as const);
  callIdx.forEach(([el, i]) => {
    el.addEventListener('mouseenter', () => (hover = i));
    el.addEventListener('mouseleave', () => (hover = -1));
  });

  let visible = true;
  const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
  io.observe(cv);

  // ── 그리기 ────────────────────────────────────────────
  const R3 = { rec: 5.5, cat: 4, tag: 2.6, skill: 2.6 } as const;
  let spriteKey = '';
  let inkGlow: HTMLCanvasElement, accGlow: HTMLCanvasElement;
  let lit: Set<number> | null = null;
  let litAmt = 0; // 강조 정도 0~1 (부드럽게 바뀜)
  let litFor = -1;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(50, now - last);
    last = now;
    if (!visible || !W) return;

    // 움직임: 마우스를 올리면 감속, 떼면 재가속 (위치는 그대로 이어짐)
    const target = hover >= 0 || !moving ? 0 : 1;
    spd += (target - spd) * Math.min(1, dt * 0.004);
    const ease = Math.min(1, dt * 0.004);
    pmx += ((moving ? mx : 0) - pmx) * ease;
    pmy += ((moving ? my : 0) - pmy) * ease;
    if (!drag) {
      phase += (dt / 5200) * spd;
      base += vel * dt;
      vel *= Math.pow(0.94, dt / 16);
      rot = base + Math.sin(phase) * 0.55;
      tilt += (tiltBase + Math.sin(phase * 0.7) * 0.06 * spd - tilt) * Math.min(1, dt * 0.003);
    }

    const root = document.documentElement;
    const mode = root.dataset.theme || 'light';
    const css = getComputedStyle(root);
    const pt = css.getPropertyValue('--pt').trim();
    const accHex = css.getPropertyValue('--accent').trim();
    const acc = hexToRgb(accHex);
    if (spriteKey !== pt + acc) {
      spriteKey = pt + acc;
      inkGlow = glowSprite(pt);
      accGlow = glowSprite(acc);
    }
    const dark = mode === 'dark';
    const glowK = dark ? 1 : mode === 'blue' ? 0.55 : 0.35;
    const ink = (a: number) => `rgba(${pt},${a.toFixed(3)})`;
    const accA = (a: number) => `rgba(${acc},${a.toFixed(3)})`;
    const depth = (z: number) => Math.max(0.08, Math.min(1, 0.6 - z * 0.6));
    const intro = moving ? easeOut((now - born) / 1800) : 1;
    const at = (p: V3, from: V3): V3 => (intro >= 1 ? p : [from[0] + (p[0] - from[0]) * intro, from[1] + (p[1] - from[1]) * intro, from[2] + (p[2] - from[2]) * intro]);

    // 강조 대상이 바뀌면 부드럽게 넘어가기
    if (hover >= 0 && hover !== litFor) (litFor = hover), (lit = new Set([hover, ...nb[hover]]));
    litAmt += ((hover >= 0 ? 1 : 0) - litAmt) * Math.min(1, dt * 0.01);
    if (litAmt < 0.01 && hover < 0) (lit = null), (litFor = -1);

    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    const r0 = R();

    // 0) 먼 별 + 별자리
    cx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
    const starA = dark ? 1 : mode === 'blue' ? 0.75 : 0.6;
    for (const f2 of far) {
      const x = f2.x * W - pmx * 40 * f2.k, y = f2.y * H - pmy * 30 * f2.k;
      const tw = moving ? 0.55 + 0.45 * Math.sin(now / 900 + f2.tw) : 0.8;
      cx.fillStyle = ink(0.35 * f2.m * tw * starA * intro);
      cx.fillRect(x, y, f2.m * 1.6, f2.m * 1.6);
    }
    const rotOff = (rot - base) * 0.25 + pmx * 0.12;
    for (const c of constel) {
      const ang = c.a + rotOff * c.k;
      const ox = CX() + Math.cos(ang) * c.d * r0 - pmx * 60 * c.k;
      const oy = CY() + Math.sin(ang) * c.d * r0 * 0.82 - pmy * 40 * c.k;
      const show = moving ? easeOut((now - born - c.delay) / 1400) : 1;
      if (show <= 0) continue;
      const pts = c.stars.map((st2) => [ox + st2.x * r0, oy + st2.y * r0] as const);
      // 선: 하나씩 그려짐
      cx.lineWidth = 0.8;
      cx.strokeStyle = ink((dark ? 0.4 : 0.32) * starA);
      c.lines.forEach(([a, b], li) => {
        const t = Math.min(1, Math.max(0, show * c.lines.length - li));
        if (t <= 0) return;
        const [x1, y1] = pts[a], [x2, y2] = pts[b];
        cx.beginPath();
        cx.moveTo(x1, y1);
        cx.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
        cx.stroke();
      });
      // 별: 반짝임 + 밝은 별은 십자 빛
      c.stars.forEach((st2, si) => {
        const [x, y] = pts[si];
        const tw = moving ? 0.6 + 0.4 * Math.sin(now / 700 + st2.tw) : 0.85;
        const a = Math.min(1, show * 2) * tw * starA;
        const rs = 1.4 + st2.m * 1.4;
        const gs = rs * 8;
        cx.globalAlpha = a * (dark ? 0.8 : 0.5);
        cx.drawImage(inkGlow, x - gs / 2, y - gs / 2, gs, gs);
        cx.globalAlpha = 1;
        cx.fillStyle = ink(a);
        cx.beginPath();
        cx.arc(x, y, rs, 0, Math.PI * 2);
        cx.fill();
        if (st2.m === 1) {
          const L = 7 + 3 * tw;
          cx.strokeStyle = ink(a * 0.7);
          cx.lineWidth = 0.8;
          cx.beginPath();
          cx.moveTo(x - L, y); cx.lineTo(x + L, y);
          cx.moveTo(x, y - L); cx.lineTo(x, y + L);
          cx.stroke();
        }
      });
    }

    // 1) 빛줄기
    cx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
    const maxD = Math.hypot(W, H) * 0.6;
    for (const s of streaks) {
      if (moving) s.d = (s.d + dt * 0.00004 * s.v * (0.4 + spd * 0.6)) % 1;
      const d0 = r0 * 0.95 + s.d * s.d * maxD;
      const len = 8 + s.d * 60 * s.v;
      const ca = Math.cos(s.a), sa = Math.sin(s.a);
      cx.strokeStyle = ink((dark ? 0.26 : 0.14) * Math.sin(s.d * Math.PI) * intro);
      cx.lineWidth = s.w;
      cx.beginPath();
      cx.moveTo(CX() + ca * d0, CY() + sa * d0);
      cx.lineTo(CX() + ca * (d0 + len), CY() + sa * (d0 + len));
      cx.stroke();
    }

    // 2) 구 뒤쪽 은은한 빛
    const halo = cx.createRadialGradient(CX(), CY(), r0 * 0.2, CX(), CY(), r0 * 1.25);
    halo.addColorStop(0, ink(dark ? 0.1 : 0.05));
    halo.addColorStop(1, ink(0));
    cx.fillStyle = halo;
    cx.fillRect(0, 0, W, H);

    // 3) 바깥 격자
    const sp = shell.map((p, i) => proj(at(p, shellScatter[i])));
    const dim = 1 - litAmt * 0.4;
    cx.lineWidth = 0.6;
    for (const [a, b] of shellEdges) {
      cx.strokeStyle = ink((dark ? 0.32 : 0.22) * depth((sp[a][2] + sp[b][2]) / 2) * dim);
      cx.beginPath();
      cx.moveTo(sp[a][0], sp[a][1]);
      cx.lineTo(sp[b][0], sp[b][1]);
      cx.stroke();
    }
    sp.forEach((p, i) => {
      const dz = depth(p[2]);
      const r = shellSize[i] * (3 / (3 + Math.max(-1.8, p[2])));
      if (shellSize[i] > 2 && glowK > 0.4) {
        const gs = r * 7;
        cx.globalAlpha = dz * 0.5 * glowK * dim;
        cx.drawImage(inkGlow, p[0] - gs / 2, p[1] - gs / 2, gs, gs);
        cx.globalAlpha = 1;
      }
      cx.fillStyle = ink((dark ? 0.75 : 0.5) * dz * dim);
      cx.beginPath();
      cx.arc(p[0], p[1], r, 0, Math.PI * 2);
      cx.fill();
    });

    // 4) 실제 연결선 + 흐르는 신호
    screen = pos.map((p, i) => proj(at(p, scatter[i])));
    const arcPts = arcs.map((arc) => arc.map((p) => proj(p)));
    g.edges.forEach(([a, b], k) => {
      const on = lit && (a === litFor || b === litFor);
      const pts = arcPts[k];
      const dz = depth((screen[a][2] + screen[b][2]) / 2);
      cx.strokeStyle = on ? accA(0.35 + 0.65 * litAmt) : ink((0.65 - 0.45 * litAmt) * dz * intro);
      cx.lineWidth = on ? 1 + litAmt * 0.8 : 1;
      cx.beginPath();
      pts.forEach(([x, y], s) => (s ? cx.lineTo(x, y) : cx.moveTo(x, y)));
      cx.stroke();
      if (moving && intro >= 1) {
        const pl = pulses[k];
        const t = (now * pl.speed + pl.off) % 1;
        const f = t * SEG, s0 = Math.floor(f), s1 = Math.min(SEG, s0 + 1), u = f - s0;
        const x = pts[s0][0] + (pts[s1][0] - pts[s0][0]) * u, y = pts[s0][1] + (pts[s1][1] - pts[s0][1]) * u;
        const gs = (on ? 22 : 14) * (dark ? 1 : 0.8);
        cx.globalAlpha = (on ? 1 : 0.75) * dz * Math.sin(t * Math.PI);
        cx.drawImage(on || dark ? accGlow : inkGlow, x - gs / 2, y - gs / 2, gs, gs);
        cx.globalAlpha = 1;
      }
    });

    // 5) 점 (뒤에서 앞으로)
    const order = screen.map((p, i) => [i, p[2]]).sort((a, b) => b[1] - a[1]);
    for (const [i] of order) {
      const [x, y, z] = screen[i];
      const n = g.nodes[i];
      const dz = depth(z);
      const on = lit?.has(i);
      const fade = lit && !on ? 1 - litAmt * 0.65 : 1;
      let r = R3[n.type] * (3 / (3 + Math.max(-1.8, z)));
      if (i === litFor) r *= 1 + litAmt * 0.5;
      const isRec = n.type === 'rec';
      // 빛 번짐
      const gk = (isRec ? 1 : n.type === 'cat' ? 0.7 : 0.45) * glowK * fade;
      if (gk > 0.05) {
        const gs = r * (isRec ? 9 : 7);
        cx.globalAlpha = Math.min(1, gk * (0.4 + dz * 0.6));
        cx.drawImage(isRec || on ? accGlow : inkGlow, x - gs / 2, y - gs / 2, gs, gs);
        cx.globalAlpha = 1;
      }
      // 기록 점: 퍼지는 고리
      if (isRec && moving) {
        const ph = ((now / 2400 + i * 0.37) % 1);
        cx.strokeStyle = accA((1 - ph) * 0.6 * fade * dz);
        cx.lineWidth = 1;
        cx.beginPath();
        cx.arc(x, y, r + ph * 16, 0, Math.PI * 2);
        cx.stroke();
      }
      cx.globalAlpha = fade * (0.45 + dz * 0.55);
      cx.fillStyle = isRec || (on && litAmt > 0.3) ? `rgb(${acc})` : ink(1);
      cx.beginPath();
      cx.arc(x, y, r, 0, Math.PI * 2);
      cx.fill();
      if (n.type === 'cat') {
        cx.strokeStyle = ink(1);
        cx.lineWidth = 1;
        cx.beginPath();
        cx.arc(x, y, r + 3, 0, Math.PI * 2);
        cx.stroke();
      }
      cx.globalAlpha = 1;
    }
    cx.globalCompositeOperation = 'source-over';

    // 6) 이름표: 가리킨 점은 상자, 연결된 점은 작은 글씨
    if (lit && litAmt > 0.05) {
      cx.font = '500 11px "IBM Plex Mono", "IBM Plex Sans KR", monospace';
      cx.textBaseline = 'middle';
      for (const j of lit) {
        if (j === litFor) continue;
        const [x, y] = screen[j];
        const left = x < CX();
        cx.textAlign = left ? 'right' : 'left';
        const label = g.nodes[j].label.length > 18 ? g.nodes[j].label.slice(0, 17) + '…' : g.nodes[j].label;
        cx.lineWidth = 3;
        cx.strokeStyle = css.getPropertyValue('--panel').trim();
        cx.globalAlpha = litAmt;
        cx.strokeText(label, x + (left ? -8 : 8), y);
        cx.fillStyle = ink(0.95);
        cx.fillText(label, x + (left ? -8 : 8), y);
        cx.globalAlpha = 1;
      }
    }
    if (tip) {
      if (hover >= 0) {
        const n = g.nodes[hover];
        const [x, y] = screen[hover];
        tip.hidden = false;
        tip.textContent = `${TYPE_NAME[n.type]} · ${n.label}`;
        const tw = tip.offsetWidth, tx = x + 14 + tw > W ? x - 14 - tw : x + 14;
        tip.style.transform = `translate(${Math.round(Math.max(0, tx))}px, ${Math.round(y - 32)}px)`;
      } else tip.hidden = true;
    }

    // 7) 지시선: 넓은 화면에서만, 패널 → 해당 기록 점
    if (innerWidth > 1023) {
      const sr = stage.getBoundingClientRect(), cr = cv.getBoundingClientRect();
      let out = '';
      for (const [el, i] of callIdx) {
        if (i < 0) continue;
        const b = el.getBoundingClientRect();
        const px = screen[i][0] + cr.left - sr.left, py = screen[i][1] + cr.top - sr.top;
        const bx = (b.left + b.right) / 2 - sr.left < px ? b.right - sr.left : b.left - sr.left;
        const by = b.top + b.height / 2 - sr.top, mx = (bx + px) / 2;
        out += `<path d="M${bx} ${by}H${mx}L${px} ${py}" opacity="${intro.toFixed(2)}"/><rect x="${bx - 3}" y="${by - 3}" width="6" height="6"/>`;
      }
      svg.innerHTML = out;
    } else if (svg.innerHTML) svg.innerHTML = '';
  };
  raf = requestAnimationFrame(frame);

  // 현지 시각
  const clk = stage.querySelector<HTMLElement>('[data-clock]');
  const fmt = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false });
  const tick = () => clk && (clk.textContent = `${fmt.format(new Date())} KST`);
  tick();
  const iv = setInterval(tick, 10000);

  cleanup = () => {
    cancelAnimationFrame(raf);
    clearInterval(iv);
    ro.disconnect();
    io.disconnect();
    stage.removeEventListener('pointermove', look);
    stage.removeEventListener('pointerleave', unlook);
    cleanup = null;
  };
}
