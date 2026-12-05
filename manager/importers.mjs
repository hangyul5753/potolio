// Notion에서 내보낸 Markdown·CSV를 기록 초안으로 변환
// 가져온 기록은 모두 '비공개'로 시작 (확인 후 공개로 변경). 원본 글은 raw(원본 기록)에 그대로 보존
import { today } from './store.mjs';

// Notion 속성 이름 → 기록 필드
const FIELD = {
  title: ['제목', '이름', 'name', 'title', '경험', '경험 이름', '활동명', '책 제목'],
  summary: ['내용', '요약', '설명', 'summary', 'description', '무엇을 했는지'],
  date: ['기간', '날짜', 'date', '일자', '언제', '활동 기간'],
  notes: ['비고', '메모', 'note', 'notes', '추가 기억'],
  semester: ['학기', 'semester'],
  tags: ['태그', 'tags', 'tag', '분류', '키워드'],
  role: ['역할', 'role', '담당'],
  organization: ['기관', '주최', '장소', '대회', 'organization'],
  author: ['저자', 'author'],
  motivation: ['계기', '왜 했는지', '동기'],
  learnings: ['느낀 점', '배운 점', '소감'],
  results: ['결과', '성과'],
};
const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
const fieldOf = (key) => Object.entries(FIELD).find(([, names]) => names.map(norm).includes(norm(key)))?.[0];

/** 2026/10/14 → 2026-10-14, "2026년 10월 8일 → 2026년 11월 6일" → {start, end} */
export function parseDate(v) {
  if (!v) return null;
  const found = [...String(v).matchAll(/(\d{4})\s*[.\-/년]\s*(\d{1,2})(?:\s*[.\-/월]\s*(\d{1,2}))?/g)].map((m) =>
    [m[1], m[2].padStart(2, '0'), m[3]?.padStart(2, '0')].filter(Boolean).join('-'),
  );
  if (!found.length) {
    // "October 8, 2026" (Notion 영어 날짜)
    const t = Date.parse(String(v).split('→')[0]);
    if (!isNaN(t)) { const d = new Date(t); found.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); }
  }
  if (!found.length) return null;
  return { start: found[0], ...(found[1] ? { end: found[1] } : {}) };
}

const newId = (i = 0) => `${today().replaceAll('-', '')}-${Math.random().toString(36).slice(2, 6)}${i}`;
const splitList = (v) => String(v).split(/[,\n;]/).map((s) => s.trim()).filter(Boolean);

function draft(props, rawText, sourceName, category, i) {
  const data = { id: newId(i), title: '제목 없음', category, date: { start: today().slice(0, 7) }, visibility: 'private', tags: [], skills: [], actions: [], challenges: [], solutions: [], results: [], learnings: [], media: [], links: [], related: [], cases: [], metrics: [] };
  const unknown = [];
  for (const [k, v] of Object.entries(props)) {
    if (v == null || String(v).trim() === '') continue;
    const f = fieldOf(k);
    if (f === 'title') data.title = String(v).trim();
    else if (f === 'summary') data.summary = String(v).trim();
    else if (f === 'date') data.date = parseDate(v) ?? data.date;
    else if (f === 'notes') data.notes = String(v).trim();
    else if (f === 'semester') data.course = { ...(data.course ?? {}), semester: String(v).trim() };
    else if (f === 'tags') data.tags = splitList(v);
    else if (f === 'role') data.role = String(v).trim();
    else if (f === 'organization') data.organization = String(v).trim();
    else if (f === 'author') data.book = { author: String(v).trim() };
    else if (f === 'motivation') data.motivation = String(v).trim();
    else if (f === 'learnings') data.learnings = [String(v).trim()];
    else if (f === 'results') data.results = [String(v).trim()];
    else unknown.push(`${k}: ${v}`);
  }
  if (unknown.length) data.notes = [data.notes, ...unknown].filter(Boolean).join('\n');
  data.source = { type: 'notion', ref: sourceName, imported_at: today() };
  return { id: data.id, data, body: '', raw: { text: rawText.trim(), written_at: '', source: `Notion: ${sourceName}`, public: false }, ai: null, isNew: true };
}

/** CSV 한 개 → 기록 초안 여러 개 */
export function fromCsv(text, sourceName, category) {
  const rows = parseCsv(text.replace(/^﻿/, ''));
  if (rows.length < 2) return [];
  const [head, ...body] = rows;
  return body
    .filter((r) => r.some((c) => c.trim()))
    .map((r, i) => {
      const props = Object.fromEntries(head.map((h, j) => [h, r[j] ?? '']));
      const raw = head.map((h, j) => `${h}: ${r[j] ?? ''}`).join('\n');
      return draft(props, raw, sourceName, category, i);
    });
}

/** Notion 페이지 Markdown → 기록 초안 (첫 # 제목, 그 아래 '속성: 값' 줄, 나머지 본문) */
export function fromMarkdown(text, sourceName, category, i = 0) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  const props = {};
  let k = 0;
  if (/^#\s+/.test(lines[0] ?? '')) props['제목'] = lines[k++].replace(/^#\s+/, '').trim();
  while (k < lines.length && !lines[k].trim()) k++;
  while (k < lines.length) {
    const m = /^([^:#\-*>|][^:]{0,30}):\s+(.+)$/.exec(lines[k]);
    if (!m) break;
    props[m[1].trim()] = m[2].trim();
    k++;
  }
  if (!props['제목']) props['제목'] = sourceName.replace(/\s+[0-9a-f]{32}$/i, '').replace(/\.md$/i, '');
  const d = draft(props, text, sourceName, category, i);
  d.body = lines.slice(k).join('\n').trim();
  return d;
}

export function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
