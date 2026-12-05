// 필요한 기록만 조회해 Markdown 또는 JSON으로 출력
// 예) npm run query -- --category project --tag AI --from 2026-01 --to 2026-12
//     npm run query -- --id koaltq --json
//     npm run query -- --featured
import { loadArchive, formatPeriod } from '../lib/archive.mjs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
const all = (k) => args.flatMap((a, i) => (a === `--${k}` ? [args[i + 1]] : []));
if (args.includes('--help')) {
  console.log('옵션: --id <ID> --category <ID> --tag <태그>(여러 번) --skill <역량> --from YYYY-MM --to YYYY-MM --featured --q <검색어> --json');
  process.exit(0);
}
const { experiences, categories } = loadArchive();
const name = Object.fromEntries(categories.map((c) => [c.id, c.name]));
const ids = all('id'), tags = all('tag'), skills = all('skill');
const list = experiences.filter((e) =>
  (!ids.length || ids.includes(e.id)) &&
  (!opt('category') || e.category === opt('category')) &&
  tags.every((t) => e.tags.includes(t)) &&
  skills.every((s) => e.skills.includes(s)) &&
  (!opt('from') || e.date.start.slice(0, 7) >= opt('from')) &&
  (!opt('to') || e.date.start.slice(0, 7) <= opt('to')) &&
  (!args.includes('--featured') || e.featured) &&
  (!opt('q') || JSON.stringify(e).toLowerCase().includes(opt('q').toLowerCase())),
);
if (args.includes('--json')) {
  console.log(JSON.stringify(list, null, 2));
} else {
  console.log(`# 조회 결과 ${list.length}건\n`);
  for (const e of list) {
    console.log(`## ${e.title}\n- ID: ${e.id}\n- 근거 파일: ${e.source_path}\n- 카테고리: ${name[e.category]}\n- 기간: ${formatPeriod(e.date)}`);
    if (e.role) console.log(`- 역할: ${e.role}`);
    if (e.summary) console.log(`- 무엇을 했는지: ${e.summary}`);
    for (const [k, v] of [['직접 한 일', e.actions], ['어려웠던 점', e.challenges], ['해결한 방법', e.solutions], ['결과', e.results], ['느낀 점·배운 점', e.learnings]])
      if (v.length) console.log(`- ${k}:\n${v.map((x) => `  - ${x}`).join('\n')}`);
    console.log('');
  }
}
