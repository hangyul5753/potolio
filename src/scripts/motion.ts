// 애니메이션 모음. 규칙: DESIGN.md "모션"
// data 속성으로 동작: data-hero-line, data-zoom, data-parallax, data-count, data-chapters
// 설정(config/site.yaml motion: false) 또는 시스템 '동작 줄이기'면 모두 끔
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let ctx: gsap.Context | null = null;
document.addEventListener('astro:before-swap', () => {
  ctx?.revert();
  ctx = null;
});

export const motionAllowed = () =>
  document.documentElement.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initMotion() {
  ctx?.revert();
  // 사례 연구 장면 전환은 동작 줄이기와 무관하게 필요 (내용 표시)
  initChapters();
  if (!motionAllowed()) return;

  ctx = gsap.context(() => {
    // 1) 첫 화면 제목: 줄 단위로 올라오는 단 한 번의 등장
    const lines = gsap.utils.toArray<HTMLElement>('[data-hero-line]');
    if (lines.length) {
      gsap.from(lines, { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.09, delay: 0.05 });
      gsap.from('[data-hero-after]', { opacity: 0, y: 12, duration: 0.8, ease: 'power2.out', delay: 0.55 });
    }

    // 2) 스크롤에 따라 커지는 대표 이미지
    gsap.utils.toArray<HTMLElement>('[data-zoom]').forEach((el) => {
      gsap.fromTo(
        el,
        { scale: 0.88, borderRadius: 48 },
        { scale: 1, borderRadius: 28, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: 0.6 } },
      );
    });

    // 3) 패럴랙스: data-parallax="0.15" (요소 높이 대비 이동 비율)
    gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
      const r = parseFloat(el.dataset.parallax || '0.12');
      gsap.fromTo(
        el,
        { yPercent: -r * 100 },
        { yPercent: r * 100, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    });

    // 4) 숫자 올라가기: 숫자만 있는 값 (예: 73%, 0.98, 606개)
    gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
      const m = /^([^\d]*)(\d+(?:\.\d+)?)(.*)$/.exec(el.textContent?.trim() ?? '');
      if (!m) return;
      const [, pre, num, post] = m;
      const dec = num.includes('.') ? num.split('.')[1].length : 0;
      const obj = { v: 0 };
      gsap.to(obj, {
        v: parseFloat(num),
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        onUpdate: () => (el.textContent = `${pre}${obj.v.toFixed(dec)}${post}`),
      });
    });
  });
  // 글꼴·이미지 로드 후 위치 재계산
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

// Sticky 사례 연구: 화면 가운데를 지나는 장면에 맞춰 고정 영역 표시 교체
function initChapters() {
  document.querySelectorAll<HTMLElement>('[data-chapters]').forEach((root) => {
    const steps = [...root.querySelectorAll<HTMLElement>('[data-chapter]')];
    const views = [...root.querySelectorAll<HTMLElement>('[data-chapter-view]')];
    if (!steps.length) return;
    const set = (i: number) => {
      steps.forEach((s, j) => s.toggleAttribute('data-active', i === j));
      views.forEach((v, j) => v.toggleAttribute('data-active', i === j));
    };
    set(0);
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && set(steps.indexOf(e.target as HTMLElement))),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    steps.forEach((s) => io.observe(s));
    document.addEventListener('astro:before-swap', () => io.disconnect(), { once: true });
  });
}
