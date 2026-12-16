// 공통 기능: 모드 전환(light·dark·blue), 전체 메뉴, 검색(Ctrl+K), 복사 버튼
type Item = { t: string; c: string; p: string; k: string; u: string };

let keyBound = false;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function initSite() {
  const d = document.documentElement;

  // 가로 목록 이전·다음 버튼 (스크롤바 숨김 대신)
  const row = document.querySelector<HTMLElement>('[data-row]');
  const step = (dir: number) => row?.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: 'smooth' });
  document.querySelector('[data-row-prev]')?.addEventListener('click', () => step(-1));
  document.querySelector('[data-row-next]')?.addEventListener('click', () => step(1));

  document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
    const modes = ['light', 'dark', 'blue', 'paper', 'forest'];
    const next = modes[(modes.indexOf(d.dataset.theme || 'light') + 1) % modes.length];
    const apply = () => {
      d.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch {}
    };
    // 화면 전체가 부드럽게 바뀌도록 View Transitions 사용 (지원 브라우저만)
    const vt = (document as any).startViewTransition;
    if (vt && !matchMedia('(prefers-reduced-motion: reduce)').matches) vt.call(document, apply);
    else apply();
  });

  const menuBtn = document.querySelector<HTMLButtonElement>('[data-open-menu]');
  const menu = document.getElementById('site-menu');
  menuBtn?.addEventListener('click', () => {
    const open = menu!.hidden;
    menu!.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  // 검색
  const dlg = document.getElementById('search') as HTMLDialogElement | null;
  const input = document.getElementById('search-input') as HTMLInputElement | null;
  const out = document.getElementById('search-results');
  const data: Item[] = JSON.parse(document.getElementById('search-data')?.textContent || '[]');
  const render = () => {
    const q = input!.value.trim().toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    const list = data.filter((x) => words.every((w) => `${x.t} ${x.c} ${x.k}`.toLowerCase().includes(w)));
    out!.innerHTML = list.length
      ? list
          .map(
            (x) =>
              `<li><a href="${esc(x.u)}" class="flex min-h-14 flex-col justify-center px-4 py-2 hover:bg-surface focus:bg-surface"><span class="font-semibold">${esc(x.t)}</span><span class="text-[14px] text-ink-2">${esc(x.c)} · ${esc(x.p)}</span></a></li>`,
          )
          .join('')
      : `<li class="px-4 py-6 text-ink-2">‘${esc(input!.value)}’ 검색 결과 없음</li>`;
  };
  const open = () => {
    if (!dlg) return;
    dlg.showModal();
    input!.value = '';
    render();
    input!.focus();
  };
  document.querySelector('[data-open-search]')?.addEventListener('click', open);
  document.querySelector('[data-close-search]')?.addEventListener('click', () => dlg?.close());
  dlg?.addEventListener('click', (e) => e.target === dlg && dlg.close());
  input?.addEventListener('input', render);
  dlg?.addEventListener('close', () => {});
  if (!keyBound) {
    keyBound = true;
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const d2 = document.getElementById('search') as HTMLDialogElement | null;
        if (d2?.open) d2.close();
        else document.querySelector<HTMLButtonElement>('[data-open-search]')?.click();
      }
    });
  }

  // 복사 버튼: data-copy="요소 id" 또는 data-copy-text
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((b) =>
    b.addEventListener('click', async () => {
      const src = document.getElementById(b.dataset.copy!);
      const text = src instanceof HTMLTextAreaElement || src instanceof HTMLInputElement ? src.value : (src?.textContent ?? '');
      const label = b.textContent;
      try {
        await navigator.clipboard.writeText(text);
        b.textContent = '복사됨';
      } catch {
        b.textContent = '복사 실패: 직접 선택해 복사';
      }
      setTimeout(() => (b.textContent = label), 1600);
    }),
  );
}
