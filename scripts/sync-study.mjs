// 공부정리 저장소(hangyul5753/-)의 과목 정리 페이지 → '대학 생활·학습'(study) 기록
// 사용: node scripts/sync-study.mjs <공부정리 저장소 폴더>
// - <폴더>/study/**/*.html 하나 = 기록 하나
//   study/<파일>.html          → study-<파일 이름>          (2026-1학기)
//   study/2026-2/<파일>.html   → study-2026-2-<파일 이름>   (폴더 이름 = 학기)
// - 학기는 course.semester('2026-2학기')에, 기록 날짜는 그 학기 시작 달(1학기 3월, 2학기 9월), 종료일은 config/site.yaml의 semester_end (없으면 비워 둠)
// - 정리 페이지 원본(+ 그림 등 자료)은 public/study/ 로 같은 폴더 구조 그대로 복사 → 사이트 주소 /study/<경로>.html 에서 열림. 맨 위에 포트폴리오로 돌아가는 링크만 추가
// - 이 스크립트가 만든 기록(source.type: import, ref가 공부정리 저장소)만 다시 씀. 직접 만든 기록은 건드리지 않음
// - 공부정리에서 지운 페이지는 기록·복사본도 지움
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import YAML from 'yaml';
import { ROOT, EXP_DIR, splitFrontmatter, stringifyFrontmatter } from '../lib/archive.mjs';

const REPO = 'hangyul5753/-';
const src = process.argv[2];
if (!src || !fs.existsSync(path.join(src, 'study'))) {
  console.error('공부정리 저장소 폴더를 지정하세요 (study/ 폴더가 있어야 함)');
  process.exit(1);
}
const site = YAML.parse(fs.readFileSync(path.join(ROOT, 'config', 'site.yaml'), 'utf8'));
const pageUrl = (f) => `${site.site.replace(/\/$/, '')}${site.base === '/' ? '' : site.base}/study/${f}`;
const PUB = path.join(ROOT, 'public', 'study');
// study/ 바로 아래 파일의 학기 (공부정리 README 기준)
const ROOT_SEMESTER = '2026-1';
const SEMESTER_DIR = /^(\d{4})-([12])$/;
const semesterOf = (rel) => {
  const dir = path.posix.dirname(rel);
  const m = SEMESTER_DIR.exec(dir === '.' ? ROOT_SEMESTER : dir.split('/')[0]);
  return m ? { label: `${m[1]}-${m[2]}학기`, start: `${m[1]}-${m[2] === '1' ? '03' : '09'}`, end: site.semester_end?.[`${m[1]}-${m[2]}`] } : null;
};

const decode = (s) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
const first = (re, html) => {
  const m = re.exec(html);
  return m ? decode(m[1]) : '';
};
// 파일이 공부정리 저장소에 처음 올라온 날 (저장소 기록이 없으면 오늘)
const addedOn = (file) => {
  try {
    const out = execFileSync('git', ['-C', src, 'log', '--diff-filter=A', '--follow', '--format=%ad', '--date=short', '--', file], { encoding: 'utf8' }).trim().split('\n');
    return out[out.length - 1] || new Date().toISOString().slice(0, 10);
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
};
const isOurs = (dir) => {
  const f = path.join(dir, 'index.md');
  if (!fs.existsSync(f)) return true;
  const { data } = splitFrontmatter(fs.readFileSync(f, 'utf8'));
  return data?.source?.type === 'import' && String(data?.source?.ref ?? '').startsWith(REPO);
};

// study/ 아래 모든 .html (하위 폴더 포함), 경로는 '/' 구분
const walk = (dir, base = '') =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name), `${base}${d.name}/`) : [`${base}${d.name}`],
  );
// 정리 페이지가 쓰는 그림 등 (html 외) 공개 가능한 자료만 같이 복사
const ASSET = /\.(webp|png|jpe?g|gif|svg|css|js)$/i;
const allFiles = walk(path.join(src, 'study')).sort();
const files = allFiles.filter((f) => f.endsWith('.html'));
const assets = allFiles.filter((f) => ASSET.test(f));
fs.mkdirSync(PUB, { recursive: true });
for (const f of assets) {
  fs.mkdirSync(path.dirname(path.join(PUB, f)), { recursive: true });
  fs.copyFileSync(path.join(src, 'study', f), path.join(PUB, f));
}
// 복사본 맨 위에 포트폴리오로 돌아가는 링크 추가 (공부정리 원본은 그대로)
const base = site.base === '/' ? '' : site.base;
const BACK_LINK = `<div style="padding:4px 20px;font-size:15px"><a href="${base}/category/study/" style="display:inline-flex;align-items:center;min-height:44px;color:inherit">← ${site.title} · 대학 생활·학습</a></div>`;
const withBackLink = (html) => html.replace(/<body[^>]*>/i, (tag) => `${tag}\n${BACK_LINK}`);
const keep = new Set();
let changed = 0;

for (const f of files) {
  const html = fs.readFileSync(path.join(src, 'study', f), 'utf8');
  // 다른 페이지로 옮겨 간 안내 페이지(meta refresh)는 파일만 복사하고 기록은 만들지 않음
  if (/<meta[^>]+http-equiv=["']refresh["']/i.test(html)) {
    fs.mkdirSync(path.dirname(path.join(PUB, f)), { recursive: true });
    fs.copyFileSync(path.join(src, 'study', f), path.join(PUB, f));
    continue;
  }
  const slug = f.replace(/\.html$/, '').replace(/\//g, '-').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  const id = `study-${slug}`;
  const dir = path.join(EXP_DIR, id);
  keep.add(id);
  fs.mkdirSync(path.dirname(path.join(PUB, f)), { recursive: true });
  fs.writeFileSync(path.join(PUB, f), withBackLink(html));
  if (!isOurs(dir)) {
    console.log(`건너뜀 (직접 고친 기록): ${id}`);
    continue;
  }
  const title = first(/<h1[^>]*>([\s\S]*?)<\/h1>/i, html) || first(/<title>([\s\S]*?)<\/title>/i, html) || f;
  const desc = first(/<meta\s+name="(?:claude:search|description)"\s+content="([^"]*)"/i, html);
  const sections = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => decode(m[1].replace(/<small[\s\S]*?<\/small>/i, ''))).filter(Boolean);
  const subject = title.replace(/\s*(기말|중간)?\s*(정리|연습문제)$/, '').replace(/\s*\d+~\d+(장|주차)$/, '').replace(/[\s·:-]+$/, '').trim();
  const added = addedOn(`study/${f}`);
  const sem = semesterOf(f);
  const data = {
    id,
    title,
    category: 'study',
    date: { start: sem ? sem.start : added.slice(0, 7), ...(sem?.end ? { end: sem.end } : {}) },
    ...(sem ? { course: { semester: sem.label } } : {}),
    visibility: 'public',
    featured: false,
    tags: ['공부 정리', subject],
    summary: desc ? desc.split(/(?<=\.)\s/)[0] : `${subject} 공부 정리`,
    links: [
      { label: '정리 페이지', url: pageUrl(f) },
    ],
    source: { type: 'import', ref: `${REPO}/study/${f}`, imported_at: added },
    updated: new Date().toISOString().slice(0, 10),
  };
  const body = [`## 다룬 내용`, '', ...sections.map((s) => `- ${s}`), '', `전체 정리는 [정리 페이지](${pageUrl(f)})에서.`].join('\n');
  const out = stringifyFrontmatter(data, body);
  const file = path.join(dir, 'index.md');
  const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  // updated 날짜만 다른 경우는 그대로 둠
  const same = before.replace(/^updated: .*$/m, '') === out.replace(/^updated: .*$/m, '');
  if (!same) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, out);
    changed++;
    console.log(`${before ? '갱신' : '추가'}: ${id} (${title})`);
  }
}

// 공부정리에서 사라진 페이지 정리
for (const d of fs.readdirSync(EXP_DIR)) {
  if (!d.startsWith('study-') || keep.has(d)) continue;
  const dir = path.join(EXP_DIR, d);
  if (!isOurs(dir)) continue;
  fs.rmSync(dir, { recursive: true });
  changed++;
  console.log(`삭제: ${d}`);
}
const copied = new Set([...files, ...assets]);
for (const f of walk(PUB)) if (!copied.has(f)) fs.rmSync(path.join(PUB, f));
// 비게 된 하위 폴더 정리 (안쪽부터)
const prune = (dir) => {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) if (d.isDirectory()) prune(path.join(dir, d.name));
  if (dir !== PUB && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
};
prune(PUB);

console.log(`공부정리 ${files.length}개 확인, 바뀐 기록 ${changed}개`);
