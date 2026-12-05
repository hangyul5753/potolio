// 메인 첫 화면 연결 그래프 구체 (옵시디언 그래프 보기 방식). 규칙: DESIGN.md "메인 무대"
// 데이터: [data-graph-data] JSON { nodes: [{ id, label, type, href }], edges: [[a, b]] }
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

  // 배치: 기록은 구 위에 고르게, 나머지는 연결된 기록들의 가운데 방향 + 약간 흔들기
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // 지시선 패널(c1~c4) 쪽을 향하는 방향. 나머지 기록은 뒤쪽에 고르게
  const PIN: V3[] = [norm([0.6, 0.55, -0.6]), norm([-0.75, 0.12, -0.65]), norm([0.75, -0.2, -0.62]), norm([-0.32, -0.75, -0.6])];
  const recs = g.nodes.map((n, i) => (n.type === 'rec' ? i : -1)).filter((i) => i >= 0);
  const free = recs.filter((i) => g.nodes[i].pin === undefined);
  const backPos = fib(Math.max(free.length, 2), 0.7).map((p) => norm([p[0], p[1], Math.abs(p[2]) + 0.4]));
  const pos: V3[] = g.nodes.map(() => [0, 0, 0]);
  recs.forEach((ni) => (pos[ni] = g.nodes[ni].pin !== undefined ? PIN[g.nodes[ni].pin! % 4] : backPos[free.indexOf(ni)]));
  const nb: number[][] = g.nodes.map(() => []);
  g.edges.forEach(([a, b]) => (nb[a].push(b), nb[b].push(a)));
  g.nodes.forEach((n, i) => {
    if (n.type === 'rec') return;
    const linked = nb[i].filter((j) => g.nodes[j].type === 'rec');
    let v: V3 = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
    if (linked.length) {
      v = linked.reduce<V3>((s, j) => [s[0] + pos[j][0], s[1] + pos[j][1], s[2] + pos[j][2]], [0, 0, 0]);
      const spread = n.type === 'cat' ? 0.2 : 0.42;
      v = [v[0] / linked.length + (rnd() - 0.5) * spread, v[1] / linked.length + (rnd() - 0.5) * spread, v[2] / linked.length + (rnd() - 0.5) * spread];
    }
    pos[i] = norm(v, n.type === 'cat' ? 0.7 : 0.95 + rnd() * 0.05);
  });

  const arcs: V3[][] = g.edges.map(([a, b]) => {
    const A = pos[a], B = pos[b], ra = Math.hypot(...A), rb = Math.hypot(...B);
    return Array.from({ length: 11 }, (_, s2) => {
      const t = s2 / 10;
      const m: V3 = [A[0] * (1 - t) + B[0] * t, A[1] * (1 - t) + B[1] * t, A[2] * (1 - t) + B[2] * t];
      return norm(m, ra * (1 - t) + rb * t);
    });
  });
  // 구 껍질: 장식용 격자 (가장 가까운 점 3개끼리 연결)
  const shell = fib(innerWidth < 600 ? 120 : 180);
  const shellEdges: [number, number][] = [];
  shell.forEach((p, i) => {
    const d = shell.map((q, j) => [j, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2]).sort((a, b) => a[1] - b[1]);
    for (let k = 1; k <= 3; k++) if (i < d[k][0]) shellEdges.push([i, d[k][0]]);
  });
  // 주변 먼지
  const dust: V3[] = Array.from({ length: innerWidth < 600 ? 160 : 320 }, () => norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], 1.25 + rnd() * 1.6));

  let W = 0, H = 0, dpr = 1, base = 0, rot = 0, tilt = 0.12, t0 = performance.now();
  let drag: number[] | null = null;
  let hover = -1;
  let tapped = -1;
  const moving = motionAllowed();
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
  const proj = (p: V3): V3 => {
    const c = Math.cos(rot), s = Math.sin(rot);
    const X = p[0] * c - p[2] * s, Z = p[0] * s + p[2] * c;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const Y = p[1] * ct - Z * st, Z2 = p[1] * st + Z * ct;
    const f = 3 / (3 + Z2);
    return [W * (wide() ? 0.55 : 0.5) + X * R() * f, H * 0.52 - Y * R() * f, Z2];
  };

  let screen: V3[] = [];
  const pick = (x: number, y: number) => {
    let best = -1, bd = 16 * 16;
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
  const down = (e: PointerEvent) => { drag = [e.clientX, e.clientY, rot, tilt, 0]; cv.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (drag) {
      drag[4] = Math.max(drag[4], Math.abs(e.clientX - drag[0]) + Math.abs(e.clientY - drag[1]));
      rot = drag[2] + (e.clientX - drag[0]) * 0.008;
      tilt = Math.max(-1, Math.min(1, drag[3] + (e.clientY - drag[1]) * 0.006));
    }
    const [x, y] = local(e);
    hover = pick(x, y);
    cv.style.cursor = hover >= 0 && g.nodes[hover].href ? 'pointer' : drag ? 'grabbing' : 'grab';
  };
  const up = (e: PointerEvent) => {
    const moved = drag ? drag[4] : 99;
    if (drag) (base = rot), (t0 = performance.now());
    drag = null;
    if (moved >= 6) tapped = -1;
    if (moved < 6) {
      const [x, y] = local(e);
      const i = pick(x, y);
      // 마우스: 바로 이동. 터치: 첫 번째 누름은 이름 표시, 같은 점을 한 번 더 누르면 이동
      if (i >= 0 && g.nodes[i].href && (e.pointerType === 'mouse' || tapped === i)) navigate(g.nodes[i].href!);
      tapped = i;
      hover = i;
    }
  };
  const leave = (e: PointerEvent) => { if (!drag && e.pointerType === 'mouse') hover = -1; };
  cv.addEventListener('pointerdown', down);
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointerleave', leave);

  // 연결 강조용
  const linkedTo = (i: number) => new Set([i, ...nb[i]]);
  const callIdx = [...stage.querySelectorAll<HTMLElement>('[data-callout]')].map((el) => [el, g.nodes.findIndex((n) => n.id === el.dataset.node)] as const);
  callIdx.forEach(([el, i]) => {
    el.addEventListener('mouseenter', () => (hover = i));
    el.addEventListener('mouseleave', () => (hover = -1));
  });

  let visible = true;
  const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
  io.observe(cv);
  const size3 = { rec: 5, cat: 3.6, tag: 2.4, skill: 2.4 } as const;

  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!visible || !W) return;
    if (!drag && moving && hover < 0) rot = base + Math.sin((performance.now() - t0) / 5200) * 0.55;
    const root = document.documentElement;
    const mode = root.dataset.theme || 'light';
    const css = getComputedStyle(root);
    const pt = css.getPropertyValue('--pt').trim();
    const acc = css.getPropertyValue('--accent').trim();
    const ink = (a: number) => `rgba(${pt},${a.toFixed(3)})`;
    const depth = (z: number) => Math.max(0.15, Math.min(1, 0.62 - z * 0.55));
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    cx.globalCompositeOperation = mode === 'dark' ? 'lighter' : 'source-over';

    // 먼지
    for (const d of dust) {
      const [x, y, z] = proj(d);
      cx.fillStyle = ink(0.25 * depth(z));
      cx.fillRect(x, y, 1.2, 1.2);
    }
    // 껍질 격자
    const sp = shell.map(proj);
    cx.lineWidth = 0.6;
    for (const [a, b] of shellEdges) {
      cx.strokeStyle = ink((mode === 'light' ? 0.2 : 0.3) * depth((sp[a][2] + sp[b][2]) / 2));
      cx.beginPath();
      cx.moveTo(sp[a][0], sp[a][1]);
      cx.lineTo(sp[b][0], sp[b][1]);
      cx.stroke();
    }
    sp.forEach((p, i) => {
      const r = (i % 7 === 0 ? 2.4 : i % 3 === 0 ? 1.6 : 1.1) * (3 / (3 + p[2]));
      cx.fillStyle = ink(0.5 * depth(p[2]));
      cx.beginPath();
      cx.arc(p[0], p[1], r, 0, Math.PI * 2);
      cx.fill();
    });
    // 실제 연결
    screen = pos.map(proj);
    const lit = hover >= 0 ? linkedTo(hover) : null;
    cx.lineWidth = 1;
    // 구 표면을 따라 휘는 선 (두 점 사이를 구면 보간)
    g.edges.forEach(([a, b], k) => {
      const on = lit && lit.has(a) && lit.has(b) && (a === hover || b === hover);
      cx.strokeStyle = on ? acc : ink((lit ? 0.18 : 0.6) * depth((screen[a][2] + screen[b][2]) / 2));
      cx.lineWidth = on ? 1.4 : 0.9;
      cx.beginPath();
      for (let s2 = 0; s2 <= 10; s2++) {
        const p = arcs[k][s2];
        const [x, y] = proj(p);
        s2 ? cx.lineTo(x, y) : cx.moveTo(x, y);
      }
      cx.stroke();
    });
    // 점 (뒤에서 앞으로)
    const order = screen.map((p, i) => [i, p[2]]).sort((a, b) => b[1] - a[1]);
    for (const [i] of order) {
      const [x, y, z] = screen[i];
      const n = g.nodes[i];
      const r = size3[n.type] * (3 / (3 + z));
      const on = lit?.has(i);
      cx.beginPath();
      cx.arc(x, y, r, 0, Math.PI * 2);
      if (n.type === 'rec' || n.type === 'cat') {
        cx.fillStyle = n.type === 'rec' ? acc : ink(1);
        cx.globalAlpha = lit && !on ? 0.35 : depth(z) * 0.5 + 0.5;
        cx.fill();
        cx.globalAlpha = 1;
      } else {
        cx.fillStyle = on ? acc : ink((lit ? 0.3 : 0.85) * depth(z));
        cx.fill();
      }
    }
    cx.globalCompositeOperation = 'source-over';

    // 이름표
    if (tip) {
      if (hover >= 0) {
        const n = g.nodes[hover];
        const [x, y] = screen[hover];
        tip.hidden = false;
        tip.textContent = `${{ rec: '기록', cat: '분야', tag: '태그', skill: '역량' }[n.type]} · ${n.label}`;
        const tw = tip.offsetWidth, tx = x + 12 + tw > W ? x - 12 - tw : x + 12;
        tip.style.transform = `translate(${Math.round(Math.max(0, tx))}px, ${Math.round(y - 30)}px)`;
      } else tip.hidden = true;
    }

    // 지시선: 넓은 화면에서만, 패널 → 해당 기록 점
    if (innerWidth > 1023) {
      const sr = stage.getBoundingClientRect(), cr = cv.getBoundingClientRect();
      let out = '';
      for (const [el, i] of callIdx) {
        if (i < 0) continue;
        const b = el.getBoundingClientRect();
        const px = screen[i][0] + cr.left - sr.left, py = screen[i][1] + cr.top - sr.top;
        const bx = (b.left + b.right) / 2 - sr.left < px ? b.right - sr.left : b.left - sr.left;
        const by = b.top + b.height / 2 - sr.top, mx = (bx + px) / 2;
        out += `<path d="M${bx} ${by}H${mx}L${px} ${py}"/><rect x="${bx - 3}" y="${by - 3}" width="6" height="6"/>`;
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
    cleanup = null;
  };
}
