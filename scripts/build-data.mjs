// content/ 의 기록으로 AI용 데이터와 웹사이트용 파일 생성
//   ai/            저장소에 커밋되는 AI용 데이터 (profile.json, experiences.json, index.json, archive.md, experiences/, categories/)
//   llms.txt       저장소 안내 (AI가 처음 읽는 파일)
//   public/ai, public/media, public/llms.txt  웹사이트 빌드용 복사본 (커밋하지 않음)
//   README.md      <!-- archive:start --> ~ <!-- archive:end --> 사이 목록 갱신
// 실행: npm run data
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import sharp from 'sharp';
import { ROOT, loadArchive, formatPeriod } from '../lib/archive.mjs';

const site = YAML.parse(fs.readFileSync(path.join(ROOT, 'config/site.yaml'), 'utf8'));
const SITE_URL = `${site.site}${site.base === '/' ? '' : site.base}`;
const REPO_URL = `https://github.com/${site.repo}`;
const RAW_URL = `https://raw.githubusercontent.com/${site.repo}/${site.branch}`;

let archive;
try {
  archive = loadArchive();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
const { profile, categories, experiences } = archive;
const catName = Object.fromEntries(categories.map((c) => [c.id, c.name]));

// 본문이 media에 없는 파일을 가리키면 중단 (비공개 자료 유출 방지)
const problems = [];
for (const e of experiences) {
  const listed = new Set(e.media.map((m) => m.path));
  for (const [, link] of e.body.matchAll(/\]\((?!https?:|#|\.\.\/|mailto:)([^)\s]+)\)|src="(?!https?:)([^"]+)"/g)) {
    if (link && link.startsWith('files/') && !listed.has(link)) problems.push(`${e.source_path}: 본문의 ${link}가 media 목록에 없음`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const write = (p, data) => {
  const file = path.join(ROOT, p);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n');
};

// ---------- JSON ----------
const pageUrl = (e) => `${SITE_URL}/archive/${e.id}/`;
const mediaUrl = (e, p) => `${SITE_URL}/media/${e.id}/${p}`;

function toRecord(e) {
  const { body, raw, ai, folder, ...facts } = e;
  return {
    ...facts,
    category_name: catName[e.category],
    period: formatPeriod(e.date),
    url: pageUrl(e),
    media: e.media.map((m) => ({ ...m, url: mediaUrl(e, m.path), repo_path: `${folder}/${m.path}` })),
    body_markdown: body, // 상세 기록 (사용자 기록)
    raw: raw ? { source_path: raw.source_path, written_at: raw.written_at, text: raw.body } : null, // 정제하지 않은 원본
    ai_generated: ai
      ? {
          notice: 'AI가 가공·추론한 내용. 사실 근거는 index.md의 필드와 본문',
          source_path: ai.source_path,
          generated_by: ai.generated_by,
          generated_at: ai.generated_at,
          reviewed_by_user: ai.reviewed,
          inferred_skills: ai.inferred_skills,
          text: ai.body,
        }
      : null,
  };
}

const records = experiences.map(toRecord);
const meta = {
  data_updated: experiences.map((e) => e.updated ?? e.date.start).concat(profile.updated ?? []).sort().at(-1), // 내용이 바뀔 때만 달라지도록 생성 시각 대신 최종 수정일
  schema: `${REPO_URL}/blob/${site.branch}/DATA_SCHEMA.md`,
  rules: [
    '기록에 없는 성과·수치·역할·활동을 만들지 않음',
    '답변에는 근거 기록의 id와 source_path를 함께 표시',
    'skills는 사용자가 확인한 역량, ai_generated.inferred_skills는 AI 추론 역량으로 구분',
  ],
};

const profileOut = { ...profile, site: SITE_URL, repository: REPO_URL };
const index = records.map((r) => ({
  id: r.id,
  title: r.title,
  category: r.category,
  category_name: r.category_name,
  period: r.period,
  date: r.date,
  featured: r.featured,
  tags: r.tags,
  skills: r.skills,
  summary: r.summary ?? null,
  source_path: r.source_path,
  json: `ai/experiences/${r.id}.json`,
  url: r.url,
}));

// ---------- archive.md ----------
const bullet = (label, list) => (list?.length ? `- ${label}:\n${list.map((x) => `  - ${x}`).join('\n')}\n` : '');
const line = (label, v) => (v ? `- ${label}: ${v}\n` : '');

function recordMd(r) {
  let s = `### ${r.title}\n\n`;
  s += line('ID', `\`${r.id}\``);
  s += line('근거 파일', `\`${r.source_path}\``);
  s += line('카테고리', r.category_name);
  s += line('기간', r.period);
  s += line('기관·대회', r.organization);
  s += line('팀', r.team);
  s += line('역할', r.role);
  s += line('대표 경험', r.featured ? '예' : '');
  s += line('태그', r.tags.join(', '));
  s += line('역량 (사용자 확인)', r.skills.join(', '));
  s += line('무엇을 했는지', r.summary);
  s += line('왜 했는지', r.motivation);
  s += bullet('직접 한 일', r.actions);
  s += bullet('어려웠던 점', r.challenges);
  s += bullet('해결한 방법', r.solutions);
  s += bullet('결과', r.results);
  s += bullet('느낀 점·배운 점', r.learnings);
  s += bullet(
    '문제-해결-결과 사례',
    r.cases.map((c) => `${c.title} | 문제: ${c.problem ?? '-'} | 해결: ${c.solution ?? '-'} | 결과: ${c.result ?? '-'}`),
  );
  s += line('추가 기억', r.notes);
  s += bullet('자료', r.media.map((m) => `${m.caption ?? m.path} (\`${m.repo_path}\`)`));
  s += bullet('링크', r.links.map((l) => `${l.label}: ${l.url}`));
  s += line('관련 기록', r.related.map((x) => `\`${x}\``).join(', '));
  if (r.body_markdown) s += `\n<details><summary>상세 기록</summary>\n\n${r.body_markdown.replace(/^(#{1,4}) /gm, '#$1## ').replace(/^#{7,} /gm, '###### ')}\n\n</details>\n`;
  if (r.raw) s += `\n#### 원본 기록 (\`${r.raw.source_path}\`)\n\n${r.raw.text}\n`;
  if (r.ai_generated) {
    s += `\n#### AI 가공 내용 (\`${r.ai_generated.source_path}\`, ${r.ai_generated.generated_by}, 사용자 검토 ${r.ai_generated.reviewed_by_user ? '완료' : '전'})\n\n`;
    s += bullet('AI 추론 역량', r.ai_generated.inferred_skills.map((x) => `${x.skill} (근거: ${x.evidence})`));
    if (r.ai_generated.text) s += `\n${r.ai_generated.text}\n`;
  }
  return s + '\n';
}

let archiveMd = `# ${profile.name} 경험 아카이브\n\n`;
archiveMd += `> 최종 수정 ${meta.data_updated}. 원본은 \`content/\`, 이 파일은 \`npm run data\`로 자동 생성\n\n`;
archiveMd += `## 이용 규칙\n\n${meta.rules.map((r) => `- ${r}`).join('\n')}\n\n`;
archiveMd += `## 프로필\n\n`;
archiveMd += line('이름', profile.name);
archiveMd += line('소속', [profile.university, profile.campus, profile.major, profile.year].filter(Boolean).join(' '));
archiveMd += line('소개', profile.intro);
archiveMd += profile.skills.map((g) => `- 역량 (${g.group}): ${g.items.join(', ')}`).join('\n') + '\n';
archiveMd += line('링크', profile.links.map((l) => `${l.label} ${l.url}`).join(', '));
archiveMd += `\n## 기록 목록\n\n| ID | 경험 | 카테고리 | 기간 |\n| --- | --- | --- | --- |\n`;
archiveMd += records.map((r) => `| \`${r.id}\` | ${r.title} | ${r.category_name} | ${r.period} |`).join('\n') + '\n\n';
for (const c of categories) {
  const list = records.filter((r) => r.category === c.id);
  if (!list.length) continue;
  archiveMd += `## ${c.name}\n\n${list.map(recordMd).join('')}`;
}

// ---------- llms.txt ----------
const llms = `# ${profile.name} 포트폴리오·경험 아카이브

> ${[profile.university, profile.campus, profile.major, profile.year].filter(Boolean).join(' ')} ${profile.name}의 경험 기록 저장소. 기록 ${records.length}건. 웹사이트 ${SITE_URL}/

이 저장소의 경험 기록은 사람이 직접 쓴 사실. 기록에 없는 성과·수치·역할·활동을 만들지 않고, 답변에는 근거 기록의 id와 파일 경로를 함께 표시.
작업 방법은 AGENTS.md, 데이터 형식은 DATA_SCHEMA.md, 디자인 규칙은 DESIGN.md.

## 전체 데이터
- [archive.md](${RAW_URL}/ai/archive.md): 프로필과 전체 기록을 한 번에 읽는 Markdown
- [experiences.json](${RAW_URL}/ai/experiences.json): 전체 기록 JSON (사용자 기록, 원본, AI 가공 구분)
- [profile.json](${RAW_URL}/ai/profile.json): 프로필
- [index.json](${RAW_URL}/ai/index.json): 기록 목록 (id, 카테고리, 날짜, 태그, 경로)

## 카테고리별
${categories
  .filter((c) => records.some((r) => r.category === c.id))
  .map((c) => `- [${c.name}](${RAW_URL}/ai/categories/${c.id}.json): ${records.filter((r) => r.category === c.id).length}건`)
  .join('\n')}

## 기록별
${records.map((r) => `- [${r.title}](${RAW_URL}/ai/experiences/${r.id}.json): ${r.period}, ${r.category_name}. 원본 ${r.source_path}`).join('\n')}

## 문서
- [README.md](${REPO_URL}/blob/${site.branch}/README.md)
- [AGENTS.md](${REPO_URL}/blob/${site.branch}/AGENTS.md)
- [DATA_SCHEMA.md](${REPO_URL}/blob/${site.branch}/DATA_SCHEMA.md)
- [DESIGN.md](${REPO_URL}/blob/${site.branch}/DESIGN.md)
`;

// ---------- 쓰기 ----------
fs.rmSync(path.join(ROOT, 'ai'), { recursive: true, force: true });
const outputs = {
  'ai/profile.json': profileOut,
  'ai/experiences.json': { ...meta, count: records.length, experiences: records },
  'ai/index.json': { ...meta, count: index.length, categories, experiences: index },
  'ai/archive.md': archiveMd,
  'llms.txt': llms,
};
for (const r of records) outputs[`ai/experiences/${r.id}.json`] = { ...meta, experience: r };
for (const c of categories) {
  const list = records.filter((r) => r.category === c.id);
  if (list.length) outputs[`ai/categories/${c.id}.json`] = { ...meta, category: c, count: list.length, experiences: list };
}
for (const [p, d] of Object.entries(outputs)) write(p, d);

// 웹사이트용 복사본
const pub = path.join(ROOT, 'public');
fs.rmSync(path.join(pub, 'ai'), { recursive: true, force: true });
fs.rmSync(path.join(pub, 'media'), { recursive: true, force: true });
for (const [p, d] of Object.entries(outputs)) write(path.join('public', p.startsWith('ai/') ? p : p), d);
// 사진(png·jpg)은 화면용 WebP(가로 최대 1600px)를 따로 만들고 크기를 images.json에 기록. 원본은 내려받기용으로 그대로 복사
const IMG_MAX = 1600;
const images = {};
for (const e of experiences)
  for (const m of e.media) {
    const from = path.join(ROOT, e.folder, m.path);
    const to = path.join(pub, 'media', e.id, m.path);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
    if (m.kind !== 'image' || !/\.(png|jpe?g)$/i.test(m.path)) continue;
    const webp = m.path.replace(/\.(png|jpe?g)$/i, '.webp');
    const info = await sharp(from).rotate().resize({ width: IMG_MAX, withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toFile(path.join(pub, 'media', e.id, webp));
    images[`${e.id}/${m.path}`] = { webp, width: info.width, height: info.height };
  }
fs.writeFileSync(path.join(pub, 'media', 'images.json'), JSON.stringify(images, null, 2));

// README 목록
const readmeFile = path.join(ROOT, 'README.md');
if (fs.existsSync(readmeFile)) {
  const readme = fs.readFileSync(readmeFile, 'utf8');
  const table =
    `| 경험 | 카테고리 | 기간 | 역할 | 기록 |\n| --- | --- | --- | --- | --- |\n` +
    records
      .map((r) => `| ${r.featured ? '★ ' : ''}${r.title} | ${r.category_name} | ${r.period} | ${r.role ?? r.team ?? ''} | [${r.id}](${r.source_path}) |`)
      .join('\n');
  const next = readme.replace(/(<!-- archive:start -->)[\s\S]*?(<!-- archive:end -->)/, `$1\n${table}\n$2`);
  if (next !== readme) fs.writeFileSync(readmeFile, next);
}

console.log(`기록 ${records.length}건 → ai/, llms.txt, public/ 생성`);
