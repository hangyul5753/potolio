// 기록 관리 프로그램 화면
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const view = $('#view');
let state = null;

async function api(path, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: { 'X-Potolio': '1', ...(opts.json !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(opts.headers ?? {}) },
    body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || '요청 실패'), { issues: data.issues });
  return data;
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}
const errBox = (e) => `<div class="errors"><strong>${esc(e.message)}</strong>${e.issues ? `<ul>${e.issues.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}</div>`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const catName = (id) => state.categories.find((c) => c.id === id)?.name ?? id;
const period = (d) => (d?.start ? `${d.start.replaceAll('-', '.')}${d.ongoing ? ' ~ 진행 중' : d.end ? ` ~ ${d.end.replaceAll('-', '.')}` : ''}` : '');
const lines = (v) => String(v ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
const commas = (v) => String(v ?? '').split(',').map((s) => s.trim()).filter(Boolean);

async function load() {
  state = await api('/api/state');
  $('#vault-note').textContent = `개인 보관함: ${state.settings.vault}`;
}

// ---------- 기록 목록 ----------
function renderRecords() {
  const q = new URLSearchParams(location.hash.split('?')[1] ?? '');
  view.innerHTML = `
    <h1>기록</h1>
    <p class="desc">공개 ${state.records.filter((r) => r.place === 'repo').length}건 · 비공개 ${state.records.filter((r) => r.place === 'vault').length}건. 비공개 기록과 사진 원본은 GitHub에 올라가지 않음</p>
    <div class="row">
      <input type="search" id="q" placeholder="제목, 태그, 내용 검색" value="${esc(q.get('q') ?? '')}" style="max-width:360px" aria-label="검색" />
      <select id="fc" aria-label="카테고리" style="max-width:200px"><option value="">전체 카테고리</option>${state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
      <select id="fv" aria-label="공개 범위" style="max-width:160px"><option value="">공개·비공개</option><option value="repo">공개만</option><option value="vault">비공개만</option></select>
      <a class="btn primary" href="#new">새 기록</a>
    </div>
    <ul class="list" id="rl"></ul>`;
  const draw = () => {
    const words = $('#q').value.toLowerCase().split(/\s+/).filter(Boolean);
    const list = state.records.filter((r) => (!$('#fc').value || r.data.category === $('#fc').value) && (!$('#fv').value || r.place === $('#fv').value) && words.every((w) => JSON.stringify(r).toLowerCase().includes(w)));
    $('#rl').innerHTML = list.length
      ? list.map((r) => `<li><a href="#edit/${r.id}"><span class="t">${esc(r.data.title)}</span>
          <span class="row">${r.errors.length ? '<span class="badge err">확인 필요</span>' : ''}${r.data.featured ? '<span class="badge feat">대표</span>' : ''}<span class="badge ${r.place === 'repo' ? 'pub">공개' : 'priv">비공개'}</span></span>
          <span class="m">${esc(catName(r.data.category))} · ${esc(period(r.data.date))} · ${esc((r.data.tags ?? []).join(', '))}</span></a></li>`).join('')
      : '<li class="card">조건에 맞는 기록 없음</li>';
  };
  view.oninput = draw;
  view.onchange = draw;
  draw();
}

// ---------- 기록 편집 ----------
function emptyRecord() {
  const id = `${today().replaceAll('-', '')}-${Math.random().toString(36).slice(2, 6)}`;
  return { id, isNew: true, place: 'vault', data: { id, title: '', category: state.categories[0]?.id, date: { start: today().slice(0, 7), ongoing: false }, visibility: 'private', featured: false, tags: [], skills: [], actions: [], challenges: [], solutions: [], results: [], learnings: [], metrics: [], cases: [], media: [], links: [], related: [] }, body: '', raw: { text: '', public: false }, ai: null, errors: [] };
}

function renderEdit(rec) {
  const d = rec.data;
  const ai = rec.ai ?? {};
  const f = (name, label, value, hint = '', type = 'text') => `<label class="f">${label}${hint ? ` <small>${hint}</small>` : ''}<input type="${type}" name="${name}" value="${esc(value)}" /></label>`;
  const t = (name, label, value, hint = '', cls = '') => `<label class="f">${label}${hint ? ` <small>${hint}</small>` : ''}<textarea name="${name}" class="${cls}">${esc(value)}</textarea></label>`;
  view.innerHTML = `
    <h1>${rec.isNew ? '새 기록' : esc(d.title)}</h1>
    <p class="desc">해당하지 않는 칸은 비워 두기. 기록에 없는 내용은 AI가 만들지 않도록 사실만 입력</p>
    ${rec.errors?.length ? errBox({ message: '저장된 기록에 확인할 부분 있음', issues: rec.errors }) : ''}
    <div id="err"></div>
    <form id="ef" autocomplete="off">
      <div class="grid2">
        ${f('title', '경험 이름', d.title)}
        ${f('id', 'ID', d.id, '영문 소문자·숫자·하이픈. 주소와 파일 이름에 사용')}
      </div>
      <div class="grid3" style="margin-top:16px">
        <label class="f">카테고리<select name="category">${state.categories.map((c) => `<option value="${c.id}" ${c.id === d.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
        ${f('start', '언제 (시작)', d.date?.start, '2026, 2026-10, 2026-10-14')}
        ${f('end', '끝', d.date?.end, '하루면 비움')}
      </div>
      <div class="row" style="margin-top:8px">
        <label class="check"><input type="checkbox" name="ongoing" ${d.date?.ongoing ? 'checked' : ''} /> 진행 중</label>
        <label class="check"><input type="radio" name="visibility" value="public" ${d.visibility === 'public' ? 'checked' : ''} /> 공개 (웹사이트·GitHub)</label>
        <label class="check"><input type="radio" name="visibility" value="private" ${d.visibility !== 'public' ? 'checked' : ''} /> 비공개 (내 컴퓨터만)</label>
        <label class="check"><input type="checkbox" name="featured" ${d.featured ? 'checked' : ''} /> 대표 경험 (메인 표시)</label>
        <label class="f" style="width:120px">표시 순서<input type="number" name="featured_rank" value="${esc(d.featured_rank ?? '')}" /></label>
      </div>

      <h2>경험 기록</h2>
      <div class="grid2">
        ${t('summary', '무엇을 했는지', d.summary)}
        ${t('motivation', '왜 했는지', d.motivation)}
        ${t('actions', '내가 직접 한 일', (d.actions ?? []).join('\n'), '한 줄에 하나')}
        ${t('challenges', '어려웠던 점', (d.challenges ?? []).join('\n'), '한 줄에 하나')}
        ${t('solutions', '해결한 방법', (d.solutions ?? []).join('\n'), '한 줄에 하나')}
        ${t('results', '결과', (d.results ?? []).join('\n'), '한 줄에 하나')}
        ${t('learnings', '느낀 점이나 배운 점', (d.learnings ?? []).join('\n'), '한 줄에 하나')}
        ${t('notes', '추가로 기억나는 내용', d.notes)}
      </div>

      <h2>분류·정보</h2>
      <div class="grid3">
        ${f('organization', '기관·대회·장소', d.organization)}
        ${f('team', '팀', d.team)}
        ${f('role', '역할', d.role)}
      </div>
      <div class="grid2" style="margin-top:16px">
        ${f('tags', '태그', (d.tags ?? []).join(', '), '쉼표로 구분')}
        ${f('skills', '관련 역량 (직접 확인한 것)', (d.skills ?? []).join(', '), '쉼표로 구분. AI 추론 역량은 아래 AI 가공 칸')}
        ${t('metrics', '핵심 수치', (d.metrics ?? []).map((m) => `${m.label} | ${m.value}`).join('\n'), '“설명 | 값” 한 줄에 하나. 기록에 있는 값만')}
        ${t('links', '링크', (d.links ?? []).map((l) => `${l.label} | ${l.url}`).join('\n'), '“이름 | https://…” 한 줄에 하나')}
      </div>
      <div class="grid3" style="margin-top:16px">
        ${f('play_url', '바로 플레이 주소', d.play?.url, '웹 게임·데모 주소. 상세 페이지 안에서 실행')}
        ${f('play_ratio', '화면 비율', d.play?.ratio, '예: 16/9 (비우면 16/9)')}
        ${f('play_note', '플레이 안내', d.play?.note, '조작법 등')}
      </div>
      <label class="f" style="margin-top:16px">관련 기록 <small>Ctrl(⌘) 누른 채 여러 개 선택</small>
        <select name="related" multiple size="4">${state.records.filter((r) => r.id !== rec.id).map((r) => `<option value="${r.id}" ${(d.related ?? []).includes(r.id) ? 'selected' : ''}>${esc(r.data.title)}</option>`).join('')}</select>
      </label>
      <details class="section" ${d.location || d.book || d.course ? 'open' : ''}><summary><strong>여행·독서·수업 정보</strong></summary>
        <div class="grid3" style="margin-top:12px">
          ${f('loc_name', '장소 이름 (여행)', d.location?.name)}
          ${f('loc_lat', '위도', d.location?.lat, '지도 표시용, 예: 35.1796')}
          ${f('loc_lng', '경도', d.location?.lng, '예: 129.0756')}
          ${f('book_author', '저자 (독서)', d.book?.author)}
          ${f('book_publisher', '출판사', d.book?.publisher)}
          ${f('course_semester', '학기 (수업·과제)', d.course?.semester, '예: 2026-2학기')}
        </div>
      </details>

      <h2>문제-해결-결과 사례</h2>
      <div id="cases">${(d.cases ?? []).map(caseBox).join('')}</div>
      <button type="button" class="btn small" id="add-case">사례 추가</button>

      <h2>사진·자료</h2>
      <p class="hint">원본은 개인 보관함에 저장. ‘공개’로 표시한 자료만 웹사이트용으로 복사</p>
      <div class="row">
        <label class="btn">파일 선택<input type="file" id="upload" multiple hidden /></label>
        <button type="button" class="btn" id="browse">사진 폴더 둘러보기</button>
      </div>
      <div class="media" id="media"></div>

      <h2>상세 기록</h2>
      ${t('body', '본문 (Markdown)', rec.body, '긴 설명, 표, 이미지. 이미지는 ![설명](files/images/파일이름)', 'tall')}

      <h2>원본 기록</h2>
      ${t('raw', '정제하지 않은 원래 글', rec.raw?.text, '가져오거나 처음 적은 글 그대로 보존', 'tall')}
      <label class="check"><input type="checkbox" name="raw_public" ${rec.raw?.public ? 'checked' : ''} /> 원본 기록도 공개 (끄면 개인 보관함에만 보관)</label>

      <h2>AI 가공 내용</h2>
      <div class="ai-zone">
        <p class="hint" style="margin-top:0">AI가 다듬은 글과 추론한 역량. 사용자가 쓴 사실과 따로 보관</p>
        <div class="grid3">
          ${f('ai_by', '작성한 AI', ai.generated_by, '예: Claude, GPT, Gemini')}
          ${f('ai_at', '작성일', ai.generated_at)}
          <label class="check" style="align-self:end"><input type="checkbox" name="ai_reviewed" ${ai.reviewed ? 'checked' : ''} /> 내용 검토 완료</label>
        </div>
        <div class="grid2" style="margin-top:12px">
          ${t('ai_skills', 'AI 추론 역량', (ai.inferred_skills ?? []).map((s) => `${s.skill} | ${s.evidence}`).join('\n'), '“역량 | 근거” 한 줄에 하나')}
          ${t('ai_text', 'AI가 다듬은 글', ai.text)}
        </div>
      </div>

      <div class="sticky-bar">
        <button type="submit" class="btn primary">저장</button>
        <a class="btn" href="#records">목록</a>
        ${rec.isNew ? '' : '<button type="button" class="btn danger" id="del">삭제 (휴지통)</button>'}
        <span class="hint" style="align-self:center">${rec.place === 'repo' ? '현재 공개 기록' : '현재 비공개 기록'}</span>
      </div>
    </form>`;

  let media = [...(d.media ?? [])];
  const drawMedia = () => {
    $('#media').innerHTML = media.length
      ? media.map((m, i) => `<div class="item">
          ${m.kind === 'image' ? `<img src="/media/${esc(rec.id)}/${esc(m.path)}" alt="" />` : `<div class="file">${esc(m.path.split('.').pop().toUpperCase())}</div>`}
          <input type="text" data-mi="${i}" data-k="caption" value="${esc(m.caption ?? '')}" placeholder="설명" aria-label="자료 설명" />
          <label class="check"><input type="checkbox" data-mi="${i}" data-k="public" ${m.visibility === 'public' ? 'checked' : ''} /> 공개</label>
          ${m.kind === 'image' ? `<label class="check"><input type="radio" name="cover" data-mi="${i}" data-k="cover" ${m.cover ? 'checked' : ''} /> 대표 이미지</label>` : ''}
          <button type="button" class="btn small danger" data-mdel="${i}">목록에서 빼기</button>
        </div>`).join('')
      : '<p class="hint">자료 없음</p>';
  };
  drawMedia();
  $('#media').addEventListener('input', (e) => {
    const i = e.target.dataset.mi;
    if (i == null) return;
    const k = e.target.dataset.k;
    if (k === 'caption') media[i].caption = e.target.value;
    if (k === 'public') media[i].visibility = e.target.checked ? 'public' : 'private';
    if (k === 'cover') media.forEach((m, j) => (m.cover = String(j) === i));
  });
  $('#media').addEventListener('click', (e) => {
    if (e.target.dataset.mdel != null) { media.splice(+e.target.dataset.mdel, 1); drawMedia(); }
  });
  const currentId = () => $('[name=id]').value.trim() || rec.id;
  $('#upload').addEventListener('change', async (e) => {
    for (const file of e.target.files) {
      try {
        const m = await api(`/api/media/${currentId()}?name=${encodeURIComponent(file.name)}`, { method: 'POST', body: file });
        media.push(m);
      } catch (err) { toast(err.message); }
    }
    drawMedia();
    toast('추가됨. 저장해야 반영');
  });
  $('#browse').addEventListener('click', () => openPicker(currentId(), (added) => { media.push(...added); drawMedia(); toast(`${added.length}장 추가됨. 저장해야 반영`); }));
  $('#add-case').addEventListener('click', () => $('#cases').insertAdjacentHTML('beforeend', caseBox({})));
  $('#cases').addEventListener('click', (e) => e.target.matches('[data-case-del]') && e.target.closest('.case').remove());
  $('#del')?.addEventListener('click', async () => {
    if (!confirm(`‘${d.title}’ 삭제. 휴지통(백업·복원 메뉴)에서 복구 가능`)) return;
    await api(`/api/records/${rec.id}`, { method: 'DELETE' });
    await load();
    location.hash = '#records';
    toast('휴지통으로 이동');
  });

  $('#ef').addEventListener('submit', async (e) => {
    e.preventDefault();
    const F = Object.fromEntries(new FormData(e.target));
    const num = (v) => (v === '' || v == null ? undefined : Number(v));
    const pairs = (v) => lines(v).map((l) => l.split('|').map((s) => s.trim()));
    const data = {
      id: F.id.trim(), title: F.title.trim(), category: F.category,
      date: { start: F.start.trim(), ...(F.end.trim() ? { end: F.end.trim() } : {}), ongoing: !!F.ongoing },
      visibility: F.visibility, featured: !!F.featured, ...(num(F.featured_rank) != null ? { featured_rank: num(F.featured_rank) } : {}),
      tags: commas(F.tags), skills: commas(F.skills),
      organization: F.organization.trim() || undefined, team: F.team.trim() || undefined, role: F.role.trim() || undefined,
      summary: F.summary.trim() || undefined, motivation: F.motivation.trim() || undefined,
      actions: lines(F.actions), challenges: lines(F.challenges), solutions: lines(F.solutions), results: lines(F.results), learnings: lines(F.learnings),
      notes: F.notes.trim() || undefined,
      metrics: pairs(F.metrics).filter((p) => p[0] && p[1]).map(([label, value]) => ({ label, value })),
      links: pairs(F.links).filter((p) => p[0] && p[1]).map(([label, url]) => ({ label, url })),
      related: $$('[name=related] option:checked').map((o) => o.value),
      ...(F.play_url.trim() ? { play: { url: F.play_url.trim(), ...(F.play_ratio.trim() ? { ratio: F.play_ratio.trim() } : {}), ...(F.play_note.trim() ? { note: F.play_note.trim() } : {}) } } : {}),
      cases: $$('#cases .case').map((c) => ({ title: $('[data-c=title]', c).value.trim(), problem: $('[data-c=problem]', c).value.trim() || undefined, solution: $('[data-c=solution]', c).value.trim() || undefined, result: $('[data-c=result]', c).value.trim() || undefined })).filter((c) => c.title),
      media: media.map((m) => ({ path: m.path, ...(m.caption ? { caption: m.caption } : {}), kind: m.kind ?? 'image', cover: !!m.cover, visibility: m.visibility ?? 'public' })),
      ...(F.loc_name.trim() ? { location: { name: F.loc_name.trim(), ...(num(F.loc_lat) != null ? { lat: num(F.loc_lat) } : {}), ...(num(F.loc_lng) != null ? { lng: num(F.loc_lng) } : {}) } } : {}),
      ...(F.book_author.trim() || F.book_publisher.trim() ? { book: { ...(F.book_author.trim() ? { author: F.book_author.trim() } : {}), ...(F.book_publisher.trim() ? { publisher: F.book_publisher.trim() } : {}) } } : {}),
      ...(F.course_semester.trim() ? { course: { semester: F.course_semester.trim() } } : {}),
      source: d.source ?? { type: 'manual' },
      updated: today(),
    };
    const out = {
      id: data.id, data, body: F.body, isNew: rec.isNew,
      raw: { text: F.raw, written_at: rec.raw?.written_at, source: rec.raw?.source, public: !!F.raw_public },
      ai: F.ai_text.trim() || F.ai_skills.trim() ? { generated_by: F.ai_by.trim() || 'AI', generated_at: F.ai_at.trim() || today(), reviewed: !!F.ai_reviewed, inferred_skills: pairs(F.ai_skills).filter((p) => p[0]).map(([skill, evidence]) => ({ skill, evidence: evidence || '근거 미기재' })), text: F.ai_text } : null,
    };
    if (data.visibility === 'public' && rec.place === 'vault' && !rec.isNew && !confirm('공개로 바꾸면 다음 GitHub 반영 때 웹사이트에 올라감. 계속?')) return;
    if (data.visibility === 'private' && rec.place === 'repo' && !confirm('비공개로 바꾸면 저장소에서 빠짐. 이미 GitHub에 올라간 과거 기록은 GitHub 기록(히스토리)에 남음. 계속?')) return;
    try {
      const saved = rec.isNew ? await api('/api/records', { method: 'POST', json: out }) : await api(`/api/records/${rec.id}`, { method: 'PUT', json: out });
      await load();
      toast('저장됨');
      location.hash = `#edit/${saved.id}`;
      if (saved.id === rec.id) route();
    } catch (err) {
      $('#err').innerHTML = errBox(err);
      $('#err').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}
function caseBox(c) {
  return `<div class="case">
    <input type="text" data-c="title" value="${esc(c.title)}" placeholder="사례 제목" aria-label="사례 제목" />
    <div class="grid3">
      <textarea data-c="problem" placeholder="문제" aria-label="문제">${esc(c.problem)}</textarea>
      <textarea data-c="solution" placeholder="해결" aria-label="해결">${esc(c.solution)}</textarea>
      <textarea data-c="result" placeholder="결과" aria-label="결과">${esc(c.result)}</textarea>
    </div>
    <button type="button" class="btn small danger" data-case-del style="align-self:flex-start">사례 삭제</button>
  </div>`;
}

// ---------- 사진 폴더 둘러보기 ----------
async function openPicker(id, done) {
  const dlg = $('#picker');
  const picked = new Set();
  let cur = null;
  const go = async (dir) => {
    const r = await api(`/api/fs/list${dir ? `?dir=${encodeURIComponent(dir)}` : ''}`);
    cur = r;
    $('#pick-path').textContent = r.dir + (r.missing ? ' (없는 폴더)' : '');
    $('#pick-dirs').innerHTML = r.dirs.map((n) => `<button type="button" class="btn small" data-dir="${esc(n)}">${esc(n)}</button>`).join('') || '<span class="hint">하위 폴더 없음</span>';
    const sep = r.dir.includes('\\') ? '\\' : '/';
    $('#pick-grid').innerHTML = r.images.map((n) => { const p = `${r.dir}${sep}${n}`; return `<button type="button" data-file="${esc(p)}" aria-pressed="${picked.has(p)}"><img loading="lazy" src="/fs/file?path=${encodeURIComponent(p)}" alt="" /><span>${esc(n)}</span></button>`; }).join('') || '<p class="hint">이 폴더에 사진 없음</p>';
  };
  dlg.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.dir) go(`${cur.dir}${cur.dir.includes('\\') ? '\\' : '/'}${b.dataset.dir}`);
    else if (b.dataset.file) { const p = b.dataset.file; picked.has(p) ? picked.delete(p) : picked.add(p); b.setAttribute('aria-pressed', picked.has(p)); $('#pick-count').textContent = `${picked.size}장 선택`; }
    else if (b.hasAttribute('data-pick-up') && cur.parent) go(cur.parent);
    else if (b.hasAttribute('data-pick-close')) dlg.close();
    else if (b.hasAttribute('data-pick-add')) {
      const added = [];
      for (const file of picked) { try { added.push(await api(`/api/media-from-path/${id}`, { method: 'POST', json: { file } })); } catch (err) { toast(err.message); } }
      dlg.close();
      done(added);
    }
  };
  $('#pick-count').textContent = '0장 선택';
  dlg.showModal();
  go(null).catch((e) => toast(e.message));
}

// ---------- 카테고리·태그 ----------
function renderCategories() {
  const tags = new Map();
  state.records.forEach((r) => (r.data.tags ?? []).forEach((t) => tags.set(t, (tags.get(t) ?? 0) + 1)));
  const layouts = [['case-study', '사례 연구'], ['shelf', '서재'], ['map', '지도·사진'], ['semester', '학기별'], ['list', '목록'], ['gallery', '사진']];
  view.innerHTML = `
    <h1>카테고리·태그</h1>
    <p class="desc">카테고리는 웹사이트 메뉴와 페이지가 됨. 기록이 있는 카테고리는 삭제 불가</p>
    <div id="err"></div>
    <table class="t"><thead><tr><th>ID</th><th>이름</th><th>설명</th><th>화면 형태</th><th>순서</th><th></th></tr></thead><tbody id="ct">
    ${state.categories.map((c) => catRow(c, layouts)).join('')}</tbody></table>
    <div class="row" style="margin-top:12px"><button type="button" class="btn" id="cadd">카테고리 추가</button><button type="button" class="btn primary" id="csave">카테고리 저장</button></div>
    <h2>태그</h2>
    <p class="hint">이름을 바꾸면 모든 기록에 반영. 같은 이름으로 바꾸면 합쳐짐. 비우면 삭제</p>
    <table class="t"><tbody>${[...tags].sort((a, b) => b[1] - a[1]).map(([t, n]) => `<tr><td>${esc(t)}</td><td>${n}건</td><td><input type="text" value="${esc(t)}" data-tag="${esc(t)}" aria-label="${esc(t)} 새 이름" /></td><td><button type="button" class="btn small" data-tag-save="${esc(t)}">바꾸기</button></td></tr>`).join('')}</tbody></table>`;
  $('#cadd').onclick = () => $('#ct').insertAdjacentHTML('beforeend', catRow({ id: '', name: '', layout: 'list', order: state.categories.length + 1 }, layouts));
  $('#ct').onclick = (e) => e.target.matches('[data-cdel]') && e.target.closest('tr').remove();
  $('#csave').onclick = async () => {
    const list = $$('#ct tr').map((tr) => ({ id: $('[data-k=id]', tr).value.trim(), name: $('[data-k=name]', tr).value.trim(), ...($('[data-k=desc]', tr).value.trim() ? { description: $('[data-k=desc]', tr).value.trim() } : {}), layout: $('[data-k=layout]', tr).value, order: Number($('[data-k=order]', tr).value) || 100 }));
    try { await api('/api/categories', { method: 'PUT', json: { categories: list } }); await load(); toast('저장됨'); renderCategories(); } catch (err) { $('#err').innerHTML = errBox(err); }
  };
  view.onclick = async (e) => {
    const t = e.target.dataset.tagSave;
    if (t == null) return;
    const to = $(`[data-tag="${CSS.escape(t)}"]`).value;
    const r = await api('/api/tags/rename', { method: 'POST', json: { from: t, to } });
    await load(); toast(`${r.changed}건 변경`); renderCategories();
  };
}
const catRow = (c, layouts) => `<tr><td><input type="text" data-k="id" value="${esc(c.id)}" aria-label="ID" ${c.id ? 'readonly' : ''} /></td><td><input type="text" data-k="name" value="${esc(c.name)}" aria-label="이름" /></td><td><input type="text" data-k="desc" value="${esc(c.description ?? '')}" aria-label="설명" /></td><td><select data-k="layout" aria-label="화면 형태">${layouts.map(([v, n]) => `<option value="${v}" ${v === c.layout ? 'selected' : ''}>${n}</option>`).join('')}</select></td><td><input type="number" data-k="order" value="${esc(c.order)}" style="width:80px" aria-label="순서" /></td><td><button type="button" class="btn small danger" data-cdel>삭제</button></td></tr>`;

// ---------- 프로필 ----------
function renderProfile() {
  const p = state.profile;
  const f = (k, label, hint = '') => `<label class="f">${label}${hint ? ` <small>${hint}</small>` : ''}<input type="text" name="${k}" value="${esc(p[k] ?? '')}" /></label>`;
  view.innerHTML = `
    <h1>프로필</h1>
    <p class="desc">웹사이트 메인과 AI 데이터에 쓰임. 공개 저장소이므로 연락처 등 공개하면 안 되는 정보는 넣지 않기</p>
    <div id="err"></div>
    <form id="pf"><div class="grid2">
      ${f('name', '이름')}${f('name_en', '영문 이름')}${f('university', '대학')}${f('campus', '캠퍼스')}${f('major', '전공')}${f('year', '학년')}
      ${f('headline', '메인 제목', '첫 화면 큰 글씨')}${f('intro', '짧은 소개')}
    </div>
    <label class="f" style="margin-top:16px">링크 <small>“이름 | https://…” 한 줄에 하나</small><textarea name="links">${esc((p.links ?? []).map((l) => `${l.label} | ${l.url}`).join('\n'))}</textarea></label>
    <label class="f" style="margin-top:16px">역량 <small>“분야: 역량, 역량” 한 줄에 하나</small><textarea name="skills">${esc((p.skills ?? []).map((g) => `${g.group}: ${g.items.join(', ')}`).join('\n'))}</textarea></label>
    <div class="sticky-bar"><button class="btn primary">저장</button></div></form>`;
  $('#pf').onsubmit = async (e) => {
    e.preventDefault();
    const F = Object.fromEntries(new FormData(e.target));
    const out = { ...p };
    ['name', 'name_en', 'university', 'campus', 'major', 'year', 'headline', 'intro'].forEach((k) => { if (F[k].trim()) out[k] = F[k].trim(); else delete out[k]; });
    out.links = lines(F.links).map((l) => l.split('|').map((s) => s.trim())).filter((x) => x[0] && x[1]).map(([label, url]) => ({ label, url }));
    out.skills = lines(F.skills).map((l) => { const i = l.indexOf(':'); return { group: l.slice(0, i).trim(), items: commas(l.slice(i + 1)) }; }).filter((g) => g.group);
    out.updated = today();
    try { await api('/api/profile', { method: 'PUT', json: out }); await load(); toast('저장됨'); } catch (err) { $('#err').innerHTML = errBox(err); }
  };
}

// ---------- Notion 가져오기 ----------
function renderImport() {
  view.innerHTML = `
    <h1>Notion 가져오기</h1>
    <p class="desc">Notion에서 ‘내보내기’ → Markdown & CSV로 받은 zip의 압축을 풀고 파일 또는 폴더 선택. 가져온 기록은 모두 비공개 초안으로 저장, 원래 글은 ‘원본 기록’에 그대로 보존</p>
    <div class="card">
      <label class="f">카테고리 <small>가져온 뒤 기록마다 바꿀 수 있음</small><select id="icat">${state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
      <div class="row" style="margin-top:16px">
        <label class="btn">파일 선택 (.md, .csv)<input type="file" id="ifiles" multiple accept=".md,.csv,.txt" hidden /></label>
        <label class="btn">폴더 선택<input type="file" id="idir" webkitdirectory hidden /></label>
      </div>
      <p class="hint">Notion 속성 이름 자동 연결: 제목·이름 → 경험 이름, 내용 → 무엇을 했는지, 기간·날짜 → 언제, 비고 → 추가 기억, 학기, 태그, 역할, 저자 등. 연결되지 않은 속성은 ‘추가 기억’에 보관. 사진은 Notion이 아닌 컴퓨터 원본에서 따로 추가</p>
    </div>
    <div id="iout"></div>`;
  const go = async (fileList) => {
    const files = [];
    for (const f of fileList) if (/\.(md|csv|txt)$/i.test(f.name)) files.push({ name: f.webkitRelativePath || f.name, text: await f.text() });
    if (!files.length) return toast('.md 또는 .csv 파일 없음');
    const r = await api('/api/import', { method: 'POST', json: { files, category: $('#icat').value } });
    await load();
    $('#iout').innerHTML = `<h2>${r.saved.length}건 가져옴</h2><ul class="list">${r.saved.map((id) => { const x = state.records.find((y) => y.id === id); return `<li><a href="#edit/${id}"><span class="t">${esc(x?.data.title ?? id)}</span><span class="badge priv">비공개</span></a></li>`; }).join('')}</ul>${r.failed.length ? errBox({ message: '가져오지 못한 항목', issues: r.failed }) : ''}`;
  };
  $('#ifiles').onchange = (e) => go(e.target.files);
  $('#idir').onchange = (e) => go(e.target.files);
}

// ---------- 내보내기 ----------
function renderExport() {
  view.innerHTML = `
    <h1>내보내기</h1>
    <p class="desc">AI에게 직접 첨부하거나 다른 곳에 보관할 때 사용</p>
    <div class="grid2">
      <div class="card"><h3>공개 기록</h3><p class="hint">웹사이트와 같은 범위</p><div class="row"><a class="btn" href="/export?format=md">Markdown</a><a class="btn" href="/export?format=json">JSON</a></div></div>
      <div class="card"><h3>공개 + 비공개 기록</h3><p class="hint">개인 보관함 포함. 다른 사람과 공유 주의</p><div class="row"><a class="btn" href="/export?format=md&scope=all">Markdown</a><a class="btn" href="/export?format=json&scope=all">JSON</a></div></div>
    </div>`;
}

// ---------- 미리보기·GitHub ----------
async function renderPublish() {
  const g = await api('/api/git');
  view.innerHTML = `
    <h1>미리보기·GitHub 반영</h1>
    <p class="desc">GitHub에 올리면 자동으로 웹사이트가 갱신됨 (약 1~2분). 비공개 기록·사진은 올라가지 않음</p>
    <div class="grid2">
      <div class="card"><h3>로컬 미리보기</h3><p class="hint">내 컴퓨터에서 웹사이트 확인 (공개 기록만)</p><div class="row"><button class="btn" id="pv">미리보기 열기</button><button class="btn" id="pvs">미리보기 끄기</button></div></div>
      <div class="card"><h3>기록 검사</h3><p class="hint">형식 오류·공개 범위 확인, AI 데이터 생성</p><button class="btn" id="chk">검사 실행</button></div>
    </div>
    <h2>GitHub</h2>
    ${g.ok ? `<p>브랜치 <strong>${esc(g.branch)}</strong> · 올리지 않은 변경 ${g.changes.length}개${g.ahead ? ` · 올릴 커밋 ${g.ahead}개` : ''}${g.behind ? ` · 받을 커밋 ${g.behind}개` : ''}</p>
      <ul class="hint">${g.changes.slice(0, 30).map((c) => `<li>${esc(c.code)} ${esc(c.file)}</li>`).join('')}${g.changes.length > 30 ? `<li>외 ${g.changes.length - 30}개</li>` : ''}</ul>
      <label class="f" style="max-width:560px">변경 설명<input type="text" id="msg" value="기록 갱신 ${today()}" /></label>
      <div class="row" style="margin-top:12px"><button class="btn primary" id="pub">검사 후 GitHub에 올리기</button><button class="btn" id="pull">GitHub 변경 받기</button></div>` : `<p class="errors">${esc(g.error)}</p>`}
    <pre class="log" id="log" hidden></pre>`;
  const log = (t) => { $('#log').hidden = false; $('#log').textContent = t; };
  $('#pv').onclick = async () => { $('#pv').textContent = '여는 중…'; const r = await api('/api/preview/start', { method: 'POST' }); $('#pv').textContent = '미리보기 열기'; window.open(r.url, '_blank'); };
  $('#pvs').onclick = async () => { await api('/api/preview/stop', { method: 'POST' }); toast('미리보기 종료'); };
  $('#chk').onclick = async () => { const r = await api('/api/check', { method: 'POST' }); log(r.out); toast(r.ok ? '문제 없음' : '확인 필요'); };
  $('#pub') && ($('#pub').onclick = async () => {
    if (!confirm('공개 기록을 GitHub에 올림. 계속?')) return;
    $('#pub').disabled = true; log('진행 중…');
    const r = await api('/api/git/publish', { method: 'POST', json: { message: $('#msg').value } });
    log(r.log.join('\n\n') + (r.hint ? `\n\n${r.hint}` : ''));
    toast(r.ok ? 'GitHub 반영 완료' : '실패: 아래 기록 확인');
    $('#pub').disabled = false;
  });
  $('#pull') && ($('#pull').onclick = async () => { const r = await api('/api/git/pull', { method: 'POST' }); log(r.out); await load(); });
}

// ---------- 백업 ----------
async function renderBackup() {
  const [list, trash] = await Promise.all([api('/api/backups'), api('/api/trash')]);
  view.innerHTML = `
    <h1>백업·복원</h1>
    <p class="desc">공개 기록(content)과 개인 보관함(비공개 기록·사진 원본)을 zip 하나로 저장. 복원 전에는 현재 상태를 자동 백업</p>
    <button class="btn primary" id="bk">지금 백업</button>
    <h2>백업 목록</h2>
    <table class="t"><tbody>${list.map((b) => `<tr><td>${esc(b.name)}</td><td>${(b.size / 1048576).toFixed(1)}MB</td><td><a class="btn small" href="/backup-file?name=${encodeURIComponent(b.name)}">받기</a> <button class="btn small" data-restore="${esc(b.name)}">복원</button></td></tr>`).join('') || '<tr><td>백업 없음</td></tr>'}</tbody></table>
    <h2>휴지통</h2>
    <table class="t"><tbody>${trash.map((n) => `<tr><td>${esc(n)}</td><td><button class="btn small" data-untrash="${esc(n)}">되살리기</button></td></tr>`).join('') || '<tr><td>비어 있음</td></tr>'}</tbody></table>`;
  $('#bk').onclick = async () => { const r = await api('/api/backup', { method: 'POST' }); toast('백업 완료'); renderBackup(); };
  view.onclick = async (e) => {
    const n = e.target.dataset.restore, u = e.target.dataset.untrash;
    if (n && confirm(`${n}로 복원. 현재 상태는 먼저 자동 백업. 계속?`)) { await api('/api/restore', { method: 'POST', json: { name: n } }); await load(); toast('복원 완료'); renderBackup(); }
    if (u) { try { await api('/api/trash/restore', { method: 'POST', json: { name: u } }); await load(); toast('되살림'); renderBackup(); } catch (err) { toast(err.message); } }
  };
}

// ---------- 설정 ----------
function renderSettings() {
  view.innerHTML = `
    <h1>설정</h1>
    <div id="err"></div>
    <form id="sf" class="card">
      <label class="f">개인 보관함 위치 <small>비공개 기록과 사진 원본 저장 폴더. 저장소 폴더 밖이어야 함. 옮길 때는 기존 폴더도 직접 옮기기</small><input type="text" name="vault" value="${esc(state.settings.vault)}" /></label>
      <div class="row" style="margin-top:12px"><button class="btn primary">저장</button></div>
    </form>`;
  $('#sf').onsubmit = async (e) => {
    e.preventDefault();
    try { await api('/api/settings', { method: 'PUT', json: { vault: new FormData(e.target).get('vault').trim() } }); await load(); toast('저장됨'); } catch (err) { $('#err').innerHTML = errBox(err); }
  };
}

// ---------- 화면 전환 ----------
async function route() {
  const h = location.hash.slice(1) || 'records';
  const [name, arg] = h.split(/[/?]/);
  $$('[data-nav]').forEach((a) => a.toggleAttribute('aria-current', false));
  const nav = $(`[data-nav="${name === 'edit' ? 'records' : name}"]`);
  nav?.setAttribute('aria-current', 'page');
  view.onclick = view.oninput = view.onchange = null;
  try {
    if (name === 'edit') renderEdit(await api(`/api/records/${arg}`));
    else if (name === 'new') renderEdit(emptyRecord());
    else if (name === 'categories') renderCategories();
    else if (name === 'profile') renderProfile();
    else if (name === 'import') renderImport();
    else if (name === 'export') renderExport();
    else if (name === 'publish') await renderPublish();
    else if (name === 'backup') await renderBackup();
    else if (name === 'settings') renderSettings();
    else renderRecords();
  } catch (e) {
    view.innerHTML = errBox(e);
  }
  view.focus();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
load().then(route).catch((e) => (view.innerHTML = errBox(e)));
