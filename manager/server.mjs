// 기록 관리 프로그램 (내 컴퓨터에서만 실행되는 웹 화면)
// 실행: npm run manager  또는  '관리 프로그램 실행' 파일 더블클릭
// 주소: http://localhost:4300  (이 컴퓨터에서만 접속 가능)
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFile } from 'node:child_process';
import { ROOT, formatPeriod } from '../lib/archive.mjs';
import * as store from './store.mjs';
import { fromCsv, fromMarkdown } from './importers.mjs';

const UI = path.join(ROOT, 'manager', 'ui');
const PORT = Number(process.env.PORT) || store.settings().port;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.pdf': 'application/pdf', '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.heic', '.svg']);

let preview = null; // 로컬 미리보기 (astro dev)

const run = (cmd, args, opts = {}) =>
  new Promise((resolve) => {
    execFile(cmd, args, { cwd: ROOT, shell: process.platform === 'win32', maxBuffer: 1 << 24, ...opts }, (err, stdout, stderr) =>
      resolve({ ok: !err, code: err?.code ?? 0, out: `${stdout}${stderr}`.trim() }),
    );
  });

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}
function sendFile(res, file, download) {
  if (!file || !fs.existsSync(file)) return send(res, 404, { error: '파일 없음' });
  const headers = { 'Content-Type': MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': 'no-store' };
  if (download) headers['Content-Disposition'] = `attachment; filename*=UTF-8''${encodeURIComponent(download)}`;
  res.writeHead(200, headers);
  fs.createReadStream(file).pipe(res);
}
async function body(req, raw = false) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const buf = Buffer.concat(chunks);
  return raw ? buf : buf.length ? JSON.parse(buf.toString('utf8')) : {};
}

// 사진 탐색은 사용자 폴더 안에서만
const HOME = os.homedir();
const inHome = (p) => path.resolve(p).startsWith(path.resolve(HOME));

async function gitStatus() {
  const branch = await run('git', ['rev-parse', '--abbrev-ref', 'HEAD']);
  if (!branch.ok) return { ok: false, error: 'Git 저장소가 아니거나 Git이 설치되지 않음' };
  const st = await run('git', ['status', '--porcelain', '-uall']);
  const ab = await run('git', ['rev-list', '--left-right', '--count', `HEAD...@{u}`]);
  const [ahead, behind] = ab.ok ? ab.out.split(/\s+/).map(Number) : [0, 0];
  return { ok: true, branch: branch.out, changes: st.out ? st.out.split('\n').map((l) => ({ code: l.slice(0, 2).trim(), file: l.slice(3) })) : [], ahead, behind };
}

function exportData(scope) {
  const records = store.listRecords().filter((r) => scope === 'all' || r.place === 'repo');
  const profile = store.readProfile();
  const cats = Object.fromEntries(store.readCategories().map((c) => [c.id, c.name]));
  const json = { exported_at: new Date().toISOString(), scope: scope === 'all' ? '공개+비공개 (개인용, 공유 주의)' : '공개', profile, experiences: records.map((r) => ({ ...r.data, visibility: r.data.visibility, body_markdown: r.body, raw: r.raw, ai_generated: r.ai, source_path: r.place === 'repo' ? `content/experiences/${r.id}/index.md` : `(개인 보관함) records/${r.id}/index.md` })) };
  const L = (k, v) => (v ? `- ${k}: ${v}\n` : '');
  const B = (k, a) => (a?.length ? `- ${k}:\n${a.map((x) => `  - ${x}`).join('\n')}\n` : '');
  let md = `# ${profile.name} 경험 기록 (${json.scope})\n\n`;
  for (const r of records) {
    const d = r.data;
    md += `## ${d.title}\n` + L('ID', d.id) + L('공개', d.visibility === 'public' ? '공개' : '비공개') + L('카테고리', cats[d.category]) + L('기간', d.date?.start ? formatPeriod(d.date) : '') + L('역할', d.role) + L('무엇을 했는지', d.summary) + L('왜 했는지', d.motivation) + B('직접 한 일', d.actions) + B('어려웠던 점', d.challenges) + B('해결한 방법', d.solutions) + B('결과', d.results) + B('느낀 점·배운 점', d.learnings) + L('추가 기억', d.notes);
    if (r.body) md += `\n${r.body}\n`;
    if (r.raw?.text) md += `\n### 원본 기록\n\n${r.raw.text}\n`;
    md += '\n';
  }
  return { json, md };
}

const routes = [
  ['GET', /^\/api\/state$/, async () => ({ settings: store.settings(), home: HOME, profile: store.readProfile(), categories: store.readCategories(), records: store.listRecords(), git: await gitStatus(), preview: preview ? `http://localhost:4321${baseUrl()}` : null })],
  ['GET', /^\/api\/records\/([a-z0-9-]+)$/, async (m) => store.getRecord(m[1]) ?? Promise.reject(Object.assign(new Error('기록 없음'), { status: 404 }))],
  ['POST', /^\/api\/records$/, async (m, req) => { const r = await body(req); if (store.idExists(r.id)) throw new Error(`이미 있는 ID: ${r.id}`); return store.saveRecord(r); }],
  ['PUT', /^\/api\/records\/([a-z0-9-]+)$/, async (m, req) => { const r = await body(req); return store.saveRecord(r, { previousId: m[1] }); }],
  ['DELETE', /^\/api\/records\/([a-z0-9-]+)$/, async (m) => ({ trash: store.deleteRecord(m[1]) })],
  ['GET', /^\/api\/trash$/, async () => store.listTrash()],
  ['POST', /^\/api\/trash\/restore$/, async (m, req) => ({ id: store.restoreTrash((await body(req)).name) })],
  ['POST', /^\/api\/media\/([a-z0-9-]+)$/, async (m, req, url) => store.addMedia(m[1], url.searchParams.get('name') || 'file', await body(req, true))],
  ['POST', /^\/api\/media-from-path\/([a-z0-9-]+)$/, async (m, req) => {
    const { file } = await body(req);
    if (!inHome(file) || !fs.statSync(file).isFile()) throw new Error('사용자 폴더 안의 파일만 선택 가능');
    return store.addMedia(m[1], path.basename(file), fs.readFileSync(file));
  }],
  ['GET', /^\/api\/fs\/list$/, async (m, req, url) => {
    const dir = path.resolve(url.searchParams.get('dir') || path.join(HOME, 'Pictures'));
    if (!inHome(dir)) throw new Error('사용자 폴더 안만 탐색 가능');
    if (!fs.existsSync(dir)) return { dir, parent: path.dirname(dir), dirs: [], images: [], missing: true };
    const items = fs.readdirSync(dir, { withFileTypes: true }).filter((d) => !d.name.startsWith('.'));
    return {
      dir,
      parent: inHome(path.dirname(dir)) ? path.dirname(dir) : null,
      dirs: items.filter((d) => d.isDirectory()).map((d) => d.name).sort(),
      images: items.filter((d) => d.isFile() && IMAGE_EXT.has(path.extname(d.name).toLowerCase())).map((d) => d.name).sort().slice(0, 400),
    };
  }],
  ['PUT', /^\/api\/profile$/, async (m, req) => store.saveProfile(await body(req))],
  ['PUT', /^\/api\/categories$/, async (m, req) => store.saveCategories((await body(req)).categories)],
  ['POST', /^\/api\/tags\/rename$/, async (m, req) => { const { from, to } = await body(req); return { changed: store.renameTag(from, (to ?? '').trim()) }; }],
  ['POST', /^\/api\/import$/, async (m, req) => {
    const { files, category } = await body(req);
    const drafts = [];
    files.forEach((f, i) => {
      if (/\.csv$/i.test(f.name)) drafts.push(...fromCsv(f.text, f.name, category));
      else if (/\.(md|markdown|txt)$/i.test(f.name)) drafts.push(fromMarkdown(f.text, f.name, category, i));
    });
    const saved = [], failed = [];
    for (const d of drafts) {
      try { saved.push(store.saveRecord(d).id); } catch (e) { failed.push(`${d.data.title}: ${e.issues?.join(', ') ?? e.message}`); }
    }
    return { saved, failed };
  }],
  ['POST', /^\/api\/check$/, async () => run(process.execPath, [path.join(ROOT, 'scripts', 'build-data.mjs')])],
  ['POST', /^\/api\/preview\/start$/, async () => {
    if (!preview) {
      await run(process.execPath, [path.join(ROOT, 'scripts', 'build-data.mjs')]);
      preview = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['astro', 'dev', '--port', '4321'], { cwd: ROOT, shell: process.platform === 'win32', stdio: 'ignore' });
      preview.on('exit', () => (preview = null));
      await new Promise((r) => setTimeout(r, 4000));
    }
    return { url: `http://localhost:4321${baseUrl()}` };
  }],
  ['POST', /^\/api\/preview\/stop$/, async () => { preview?.kill(); preview = null; return { ok: true }; }],
  ['GET', /^\/api\/git$/, async () => gitStatus()],
  ['POST', /^\/api\/git\/publish$/, async (m, req) => {
    const { message } = await body(req);
    const log = [];
    const step = async (label, cmd, args) => { const r = await run(cmd, args); log.push(`$ ${label}\n${r.out}`); return r; };
    const check = await step('기록 검사·AI 데이터 생성', process.execPath, [path.join(ROOT, 'scripts', 'build-data.mjs')]);
    if (!check.ok) return { ok: false, log };
    await step('변경 추가', 'git', ['add', 'content', 'ai', 'llms.txt', 'README.md', 'config']);
    const diff = await run('git', ['diff', '--cached', '--quiet']);
    if (!diff.ok) {
      const c = await step('커밋', 'git', ['commit', '-m', message || `기록 갱신 ${store.today()}`]);
      if (!c.ok) return { ok: false, log };
    }
    const pull = await step('GitHub 변경 받기', 'git', ['pull', '--no-rebase', '--no-edit']);
    if (!pull.ok) return { ok: false, log, hint: '충돌 발생. 다른 곳(GitHub, 다른 AI)에서 같은 파일이 바뀜' };
    const push = await step('GitHub에 올리기', 'git', ['push']);
    return { ok: push.ok, log };
  }],
  ['POST', /^\/api\/git\/pull$/, async () => run('git', ['pull', '--no-rebase', '--no-edit'])],
  ['POST', /^\/api\/backup$/, async () => ({ file: await store.backup() })],
  ['GET', /^\/api\/backups$/, async () => store.listBackups()],
  ['POST', /^\/api\/restore$/, async (m, req) => ({ safety: await store.restore((await body(req)).name) })],
  ['PUT', /^\/api\/settings$/, async (m, req) => store.saveSettings(await body(req))],
];

function baseUrl() {
  try { return (fs.readFileSync(path.join(ROOT, 'config', 'site.yaml'), 'utf8').match(/^base:\s*(\S+)/m)?.[1] ?? '') + '/'; } catch { return '/'; }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  // 다른 사이트에서의 요청 차단
  const host = req.headers.host ?? '';
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return send(res, 403, { error: '허용되지 않은 주소' });
  if (req.method !== 'GET' && req.headers['x-potolio'] !== '1') return send(res, 403, { error: '허용되지 않은 요청' });

  try {
    if (url.pathname.startsWith('/api/')) {
      for (const [method, re, fn] of routes) {
        const m = re.exec(url.pathname);
        if (m && method === req.method) return send(res, 200, await fn(m, req, url));
      }
      return send(res, 404, { error: '없는 기능' });
    }
    // 자료 미리보기: /media/<id>/<path>
    const mm = /^\/media\/([a-z0-9-]+)\/(.+)$/.exec(url.pathname);
    if (mm) return sendFile(res, store.mediaFile(mm[1], decodeURIComponent(mm[2])));
    if (url.pathname === '/fs/file') {
      const f = url.searchParams.get('path');
      if (!f || !inHome(f)) return send(res, 403, { error: '허용되지 않은 경로' });
      return sendFile(res, f);
    }
    if (url.pathname === '/export') {
      const { json, md } = exportData(url.searchParams.get('scope') === 'all' ? 'all' : 'public');
      const fmt = url.searchParams.get('format');
      res.writeHead(200, { 'Content-Type': fmt === 'json' ? MIME['.json'] : MIME['.md'], 'Content-Disposition': `attachment; filename="potolio-export-${store.today()}.${fmt === 'json' ? 'json' : 'md'}"` });
      return res.end(fmt === 'json' ? JSON.stringify(json, null, 2) : md);
    }
    if (url.pathname === '/backup-file') {
      const name = path.basename(url.searchParams.get('name') ?? '');
      return sendFile(res, path.join(store.settings().vault, 'backups', name), name);
    }
    const file = path.join(UI, url.pathname === '/' ? 'index.html' : path.normalize(url.pathname));
    if (!file.startsWith(UI)) return send(res, 403, { error: '허용되지 않은 경로' });
    return sendFile(res, file);
  } catch (e) {
    send(res, e.status ?? 400, { error: e.message, issues: e.issues });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  const link = `http://localhost:${PORT}`;
  console.log(`\n기록 관리 프로그램 실행 중: ${link}\n개인 보관함: ${store.settings().vault}\n끝내려면 이 창에서 Ctrl+C\n`);
  if (!process.env.NO_OPEN) {
    const opener = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', link]] : process.platform === 'darwin' ? ['open', [link]] : ['xdg-open', [link]];
    spawn(opener[0], opener[1], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
  }
});
const stop = () => { preview?.kill(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
