// 메인 첫 화면 점군 탑 + 지시선. 규칙: DESIGN.md "메인 무대"
// [data-tower] 캔버스, [data-tower-lines] SVG, [data-callout][data-h] 패널(0~1 높이에 연결)
import { motionAllowed } from './motion';

let raf = 0;
let cleanup: (() => void) | null = null;
document.addEventListener('astro:before-swap', () => cleanup?.());

const LV = 12;
const rad = (h: number) => {
  const l = Math.min(LV - 1, Math.floor(h * LV));
  const f = h * LV - l;
  return (0.5 - (0.3 * l) / LV) * (1 - 0.35 * f);
};

export function initTower() {
  cleanup?.();
  const cv = document.querySelector<HTMLCanvasElement>('[data-tower]');
  const svg = document.querySelector<SVGSVGElement>('[data-tower-lines]');
  const stage = cv?.closest<HTMLElement>('[data-stage]');
  if (!cv || !svg || !stage) return;
  const cx = cv.getContext('2d')!;
  const calls = [...stage.querySelectorAll<HTMLElement>('[data-callout]')];
  const anchors = calls.map((c) => {
    const h = Number(c.dataset.h);
    return [rad(h) * 0.95, h * 1.7 - 0.85, 0];
  });

  const N = innerWidth < 600 ? 2600 : 5200;
  const P = new Float32Array(N * 3);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) {
    const h = rnd();
    const r = rad(h);
    const a = rnd() * Math.PI * 2;
    const rr = rnd() < 0.8 ? r : r * Math.sqrt(rnd());
    P[i * 3] = Math.cos(a) * rr;
    P[i * 3 + 1] = h * 1.7 - 0.85;
    P[i * 3 + 2] = Math.sin(a) * rr;
  }

  let W = 0, H = 0, dpr = 1, rot = 0.4, tilt = 0.32;
  let drag: number[] | null = null;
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
  const down = (e: PointerEvent) => { drag = [e.clientX, e.clientY, rot, tilt]; cv.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    rot = drag[2] + (e.clientX - drag[0]) * 0.008;
    tilt = Math.max(-0.2, Math.min(0.9, drag[3] + (e.clientY - drag[1]) * 0.004));
  };
  const up = () => (drag = null);
  cv.addEventListener('pointerdown', down);
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', up);

  const wide = () => W > 700;
  const proj = (x: number, y: number, z: number) => {
    const c = Math.cos(rot), s = Math.sin(rot);
    const X = x * c - z * s, Z = x * s + z * c;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const Y = y * ct - Z * st, Z2 = y * st + Z * ct;
    const sc = Math.min(W, H) * (wide() ? 0.5 : 0.6), f = 3 / (3 + Z2);
    return [W * (wide() ? 0.54 : 0.5) + X * sc * f, H * 0.52 - Y * sc * f, Z2];
  };

  let visible = true;
  const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
  io.observe(cv);

  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!visible || !W) return;
    if (!drag && moving) rot += 0.0035;
    const root = document.documentElement;
    const mode = root.dataset.theme;
    const pt = getComputedStyle(root).getPropertyValue('--pt').trim();
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    if (mode === 'blue') {
      // 청사진: 층 고리 + 세로선
      cx.strokeStyle = `rgba(${pt},.35)`;
      cx.lineWidth = 0.7;
      for (let l = 0; l <= LV * 2; l++) {
        const h = Math.min(l / (LV * 2), 0.999), r = rad(h);
        cx.beginPath();
        for (let k = 0; k <= 48; k++) {
          const a = (k / 48) * Math.PI * 2;
          const [x, y] = proj(Math.cos(a) * r, h * 1.7 - 0.85, Math.sin(a) * r);
          k ? cx.lineTo(x, y) : cx.moveTo(x, y);
        }
        cx.stroke();
      }
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        cx.beginPath();
        for (let j = 0; j <= 60; j++) {
          const h = (j / 60) * 0.999, r = rad(h);
          const [x, y] = proj(Math.cos(a) * r, h * 1.7 - 0.85, Math.sin(a) * r);
          j ? cx.lineTo(x, y) : cx.moveTo(x, y);
        }
        cx.stroke();
      }
    }
    cx.globalCompositeOperation = mode === 'dark' ? 'lighter' : 'source-over';
    const sz = mode === 'dark' ? 1.6 : mode === 'blue' ? 1 : 1.3;
    const k = mode === 'light' || !mode ? 0.8 : 0.55;
    for (let i = 0; i < N; i++) {
      const [x, y, z] = proj(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
      const al = Math.max(0.08, Math.min(1, 0.7 - z * 0.8)) * k;
      cx.fillStyle = `rgba(${pt},${al.toFixed(2)})`;
      cx.fillRect(x, y, sz, sz);
    }
    cx.globalCompositeOperation = 'source-over';

    // 지시선: 넓은 화면에서만
    if (innerWidth > 1023) {
      const sr = stage.getBoundingClientRect(), cr = cv.getBoundingClientRect();
      let out = '';
      calls.forEach((el, i) => {
        const b = el.getBoundingClientRect();
        const [ax, ay] = proj(anchors[i][0], anchors[i][1], anchors[i][2]);
        const px = ax + cr.left - sr.left, py = ay + cr.top - sr.top;
        const bx = (b.left + b.right) / 2 - sr.left < px ? b.right - sr.left : b.left - sr.left;
        const by = b.top + b.height / 2 - sr.top, mx = (bx + px) / 2;
        out += `<path d="M${bx} ${by}H${mx}L${px} ${py}"/><rect x="${bx - 3}" y="${by - 3}" width="6" height="6"/><circle cx="${px}" cy="${py}" r="3.5"/>`;
      });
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
