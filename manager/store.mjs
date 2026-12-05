// 관리 프로그램 저장소 계층
// 공개 기록: 저장소 content/experiences/<id>/ (GitHub에 올라감)
// 비공개 기록·사진 원본·비공개 자료: 개인 보관함 (저장소 밖 폴더, GitHub에 올라가지 않음)
//   <보관함>/records/<id>/index.md   비공개 기록 (raw.md, ai.md 포함)
//   <보관함>/media/<id>/...          사진·자료 원본 (공개 여부와 무관하게 항상 보관)
//   <보관함>/extras/<id>/            공개 기록의 비공개 부분 (private-media.yaml, 비공개 raw.md)
//   <보관함>/trash/                  삭제한 기록 (복구 가능)
//   <보관함>/backups/                백업 zip
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import YAML from 'yaml';
import * as S from '../schema/experience.mjs';
import { ROOT, CONTENT, EXP_DIR, splitFrontmatter, stringifyFrontmatter } from '../lib/archive.mjs';

const SETTINGS = path.join(ROOT, 'manager', '.local', 'settings.json');

export function settings() {
  let s = {};
  try { s = JSON.parse(fs.readFileSync(SETTINGS, 'utf8')); } catch {}
  return { vault: s.vault || path.join(os.homedir(), 'Documents', 'potolio-vault'), port: s.port || 4300 };
}
export function saveSettings(next) {
  const cur = settings();
  const v = { ...cur, ...next };
  if (path.resolve(v.vault).startsWith(path.resolve(ROOT))) throw new Error('개인 보관함은 저장소 폴더 밖에 있어야 함 (GitHub에 올라가지 않도록)');
  fs.mkdirSync(path.dirname(SETTINGS), { recursive: true });
  fs.writeFileSync(SETTINGS, JSON.stringify(v, null, 2));
  return v;
}

const V = () => {
  const root = settings().vault;
  const p = { root, records: path.join(root, 'records'), media: path.join(root, 'media'), extras: path.join(root, 'extras'), trash: path.join(root, 'trash'), backups: path.join(root, 'backups') };
  Object.values(p).forEach((d) => fs.mkdirSync(d, { recursive: true }));
  return p;
};

const safeId = (id) => {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw new Error(`잘못된 ID: ${id}`);
  return id;
};
export const safeName = (name) => name.normalize('NFC').replace(/[\\/:*?"<>|#%]+/g, '-').replace(/\s+/g, '-').replace(/^\.+/, '') || 'file';

function readMd(file) {
  if (!fs.existsSync(file)) return null;
  return splitFrontmatter(fs.readFileSync(file, 'utf8'));
}
const readYaml = (file, fallback) => (fs.existsSync(file) ? YAML.parse(fs.readFileSync(file, 'utf8')) ?? fallback : fallback);

/** 기록 하나를 편집용 객체로 읽기 */
function readRecord(dir, place) {
  const id = path.basename(dir);
  const main = readMd(path.join(dir, 'index.md'));
  if (!main) return null;
  const v = V();
  const extras = path.join(v.extras, id);
  const raw = readMd(path.join(dir, 'raw.md')) ?? readMd(path.join(extras, 'raw.md'));
  const ai = readMd(path.join(dir, 'ai.md')) ?? readMd(path.join(extras, 'ai.md'));
  const data = main.data;
  const privateMedia = place === 'repo' ? readYaml(path.join(extras, 'private-media.yaml'), []) : [];
  const parsed = S.experience.safeParse({ ...data, media: [...(data.media ?? []), ...privateMedia] });
  return {
    id,
    place, // repo(공개) | vault(비공개)
    data: parsed.success ? parsed.data : { ...data, media: [...(data.media ?? []), ...privateMedia] },
    errors: parsed.success ? [] : parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
    body: main.body.trim(),
    raw: raw ? { text: raw.body.trim(), written_at: raw.data.written_at ?? '', source: raw.data.source ?? '', public: place === 'repo' && fs.existsSync(path.join(dir, 'raw.md')) } : null,
    ai: ai ? { ...ai.data, text: ai.body.trim() } : null,
  };
}

export function listRecords() {
  const v = V();
  const out = [];
  for (const [base, place] of [[EXP_DIR, 'repo'], [v.records, 'vault']]) {
    if (!fs.existsSync(base)) continue;
    for (const name of fs.readdirSync(base)) {
      const dir = path.join(base, name);
      if (name.startsWith('_') || !fs.statSync(dir).isDirectory()) continue;
      const r = readRecord(dir, place);
      if (r) out.push(r);
    }
  }
  return out.sort((a, b) => String(b.data.date?.start ?? '').localeCompare(String(a.data.date?.start ?? '')));
}

export function getRecord(id) {
  safeId(id);
  const v = V();
  return readRecord(path.join(EXP_DIR, id), 'repo') ?? readRecord(path.join(v.records, id), 'vault');
}

export function idExists(id) {
  return fs.existsSync(path.join(EXP_DIR, id)) || fs.existsSync(path.join(V().records, id));
}

/** 원본 파일 위치 (보관함 우선, 없으면 저장소) */
export function mediaFile(id, rel) {
  safeId(id);
  const clean = path.normalize(rel).replace(/^(\.\.[/\\])+/, '');
  for (const base of [path.join(V().media, id), path.join(EXP_DIR, id)]) {
    const f = path.join(base, clean);
    if (f.startsWith(base) && fs.existsSync(f)) return f;
  }
  return null;
}

/** 사진·자료 추가: 원본은 보관함에 저장 */
export function addMedia(id, fileName, buffer) {
  safeId(id);
  const ext = path.extname(fileName).toLowerCase();
  const kind = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.svg'].includes(ext) ? 'image' : ['.mp4', '.webm', '.mov'].includes(ext) ? 'video' : ['.py', '.js', '.ts', '.cs', '.java', '.c', '.cpp', '.ipynb'].includes(ext) ? 'code' : 'document';
  const folder = kind === 'image' ? 'files/images' : 'files';
  let name = safeName(fileName);
  const dir = path.join(V().media, id, folder);
  fs.mkdirSync(dir, { recursive: true });
  let n = 1;
  while (fs.existsSync(path.join(dir, name))) name = `${path.basename(safeName(fileName), ext)}-${++n}${ext}`;
  fs.writeFileSync(path.join(dir, name), buffer);
  return { path: `${folder}/${name}`, kind, visibility: 'private', cover: false };
}

/**
 * 기록 저장. 공개 여부에 따라 저장소/보관함에 나눠 기록
 * rec: { id, data, body, raw: {text, written_at, source, public}, ai: {...} }
 */
export function saveRecord(rec, { previousId } = {}) {
  const id = safeId(rec.id);
  const data = { ...rec.data, id };
  const parsed = S.experience.safeParse(data);
  if (!parsed.success) {
    const e = new Error('입력 확인 필요');
    e.issues = parsed.error.issues.map((i) => `${i.path.join('.') || '전체'}: ${i.message}`);
    throw e;
  }
  const d = parsed.data;
  const v = V();
  const repoDir = path.join(EXP_DIR, id);
  const vaultDir = path.join(v.records, id);
  const extrasDir = path.join(v.extras, id);

  if (previousId && previousId !== id) renameRecord(previousId, id);
  if (!previousId && idExists(id)) {
    const cur = getRecord(id);
    if (cur && rec.isNew) throw new Error(`이미 있는 ID: ${id}`);
  }

  const clean = (o) => JSON.parse(JSON.stringify(o, (k, val) => (Array.isArray(val) && val.length === 0 ? undefined : val === '' ? undefined : val)));
  const aiMd = rec.ai && (rec.ai.text || rec.ai.inferred_skills?.length)
    ? stringifyFrontmatter(clean({ based_on: 'index.md', generated_by: rec.ai.generated_by || 'AI', generated_at: rec.ai.generated_at || today(), reviewed: !!rec.ai.reviewed, inferred_skills: rec.ai.inferred_skills ?? [] }), rec.ai.text ?? '')
    : null;
  const rawMd = rec.raw && rec.raw.text ? stringifyFrontmatter(clean({ written_at: rec.raw.written_at, source: rec.raw.source }), rec.raw.text) : null;
  const order = (o) => Object.fromEntries(Object.keys(S.experienceObject.shape).filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));

  if (d.visibility === 'public') {
    const pub = d.media.filter((m) => m.visibility === 'public');
    const priv = d.media.filter((m) => m.visibility !== 'public');
    fs.mkdirSync(repoDir, { recursive: true });
    // 공개 자료 복사, 비공개로 바뀐 자료는 저장소에서 제거
    for (const m of pub) {
      const to = path.join(repoDir, m.path);
      const from = path.join(v.media, id, m.path);
      if (fs.existsSync(from) && !fs.existsSync(to)) {
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(from, to);
      }
      if (!fs.existsSync(to)) throw new Error(`자료 파일 없음: ${m.path}`);
    }
    for (const m of priv) {
      const f = path.join(repoDir, m.path);
      if (fs.existsSync(f)) {
        // 원본이 보관함에 없으면 먼저 옮겨 둠
        const keep = path.join(v.media, id, m.path);
        if (!fs.existsSync(keep)) { fs.mkdirSync(path.dirname(keep), { recursive: true }); fs.copyFileSync(f, keep); }
        fs.rmSync(f);
      }
    }
    fs.writeFileSync(path.join(repoDir, 'index.md'), stringifyFrontmatter(clean(order({ ...d, media: pub })), rec.body ?? ''));
    fs.mkdirSync(extrasDir, { recursive: true });
    writeOrRemove(path.join(extrasDir, 'private-media.yaml'), priv.length ? YAML.stringify(priv) : null);
    // 원본 기록은 '공개' 체크 시에만 저장소에
    writeOrRemove(path.join(repoDir, 'raw.md'), rec.raw?.public ? rawMd : null);
    writeOrRemove(path.join(extrasDir, 'raw.md'), rec.raw?.public ? null : rawMd);
    writeOrRemove(path.join(repoDir, 'ai.md'), aiMd);
    fs.rmSync(vaultDir, { recursive: true, force: true });
  } else {
    fs.mkdirSync(vaultDir, { recursive: true });
    fs.writeFileSync(path.join(vaultDir, 'index.md'), stringifyFrontmatter(clean(order(d)), rec.body ?? ''));
    writeOrRemove(path.join(vaultDir, 'raw.md'), rawMd);
    writeOrRemove(path.join(vaultDir, 'ai.md'), aiMd);
    // 저장소에 있던 공개 파일을 보관함으로 옮기고 저장소에서 제거
    if (fs.existsSync(repoDir)) {
      copyDir(path.join(repoDir, 'files'), path.join(v.media, id, 'files'), false);
      fs.rmSync(repoDir, { recursive: true, force: true });
    }
    fs.rmSync(extrasDir, { recursive: true, force: true });
  }
  return getRecord(id);
}

function renameRecord(from, to) {
  safeId(from); safeId(to);
  if (idExists(to)) throw new Error(`이미 있는 ID: ${to}`);
  const v = V();
  for (const base of [EXP_DIR, v.records, v.media, v.extras]) {
    const a = path.join(base, from);
    if (fs.existsSync(a)) fs.renameSync(a, path.join(base, to));
  }
}

/** 삭제: 보관함 trash로 이동 (복구 가능) */
export function deleteRecord(id) {
  safeId(id);
  const v = V();
  const dest = path.join(v.trash, `${id}-${Date.now()}`);
  fs.mkdirSync(dest, { recursive: true });
  for (const [base, name] of [[EXP_DIR, 'repo'], [v.records, 'record'], [v.media, 'media'], [v.extras, 'extras']]) {
    const a = path.join(base, id);
    if (fs.existsSync(a)) { copyDir(a, path.join(dest, name), true); fs.rmSync(a, { recursive: true, force: true }); }
  }
  return dest;
}

export function listTrash() {
  const v = V();
  return fs.readdirSync(v.trash).filter((n) => fs.statSync(path.join(v.trash, n)).isDirectory()).sort().reverse();
}

export function restoreTrash(name) {
  const v = V();
  const src = path.join(v.trash, path.basename(name));
  const id = path.basename(name).replace(/-\d+$/, '');
  if (idExists(id)) throw new Error(`같은 ID의 기록이 이미 있음: ${id}`);
  for (const [sub, base] of [['repo', EXP_DIR], ['record', v.records], ['media', v.media], ['extras', v.extras]]) {
    const a = path.join(src, sub);
    if (fs.existsSync(a)) copyDir(a, path.join(base, id), true);
  }
  fs.rmSync(src, { recursive: true, force: true });
  return id;
}

// ---------- 프로필·카테고리·태그 ----------
export function readProfile() {
  return YAML.parse(fs.readFileSync(path.join(CONTENT, 'profile.yaml'), 'utf8'));
}
export function saveProfile(p) {
  const r = S.profile.safeParse(p);
  if (!r.success) { const e = new Error('입력 확인 필요'); e.issues = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`); throw e; }
  fs.writeFileSync(path.join(CONTENT, 'profile.yaml'), '# 프로필 (웹사이트 메인·AI 데이터에 사용). 공개 저장소이므로 공개해도 되는 정보만 기록\n' + YAML.stringify(r.data, { lineWidth: 0 }));
  return r.data;
}
export function readCategories() {
  return YAML.parse(fs.readFileSync(path.join(CONTENT, 'categories.yaml'), 'utf8')).categories;
}
export function saveCategories(list) {
  const r = S.categories.safeParse({ categories: list });
  if (!r.success) { const e = new Error('입력 확인 필요'); e.issues = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`); throw e; }
  const used = new Set(listRecords().map((x) => x.data.category));
  const ids = new Set(r.data.categories.map((c) => c.id));
  const missing = [...used].filter((u) => !ids.has(u));
  if (missing.length) throw new Error(`기록이 있는 카테고리는 삭제 불가: ${missing.join(', ')}`);
  fs.writeFileSync(path.join(CONTENT, 'categories.yaml'), '# 카테고리 목록 (DATA_SCHEMA.md 참고)\n' + YAML.stringify(r.data, { lineWidth: 0 }));
  return r.data.categories;
}
/** 태그 이름 바꾸기·합치기 (to가 비면 삭제) */
export function renameTag(from, to) {
  let n = 0;
  for (const r of listRecords()) {
    if (!r.data.tags?.includes(from)) continue;
    const tags = [...new Set(r.data.tags.map((t) => (t === from ? to : t)).filter(Boolean))];
    saveRecord({ ...r, data: { ...r.data, tags } }, { previousId: r.id });
    n++;
  }
  return n;
}

// ---------- 백업 ----------
export async function backup() {
  const { default: Zip } = await import('adm-zip');
  const v = V();
  const zip = new Zip();
  zip.addLocalFolder(CONTENT, 'content');
  for (const sub of ['records', 'media', 'extras']) if (fs.existsSync(path.join(v.root, sub))) zip.addLocalFolder(path.join(v.root, sub), `vault/${sub}`);
  const name = `potolio-backup-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}.zip`;
  const file = path.join(v.backups, name);
  zip.writeZip(file);
  return file;
}
export function listBackups() {
  const v = V();
  return fs.readdirSync(v.backups).filter((n) => n.endsWith('.zip')).sort().reverse().map((n) => ({ name: n, size: fs.statSync(path.join(v.backups, n)).size }));
}
export async function restore(name) {
  const { default: Zip } = await import('adm-zip');
  const v = V();
  const file = path.join(v.backups, path.basename(name));
  if (!fs.existsSync(file)) throw new Error('백업 파일 없음');
  const safety = await backup(); // 복원 전 현재 상태 백업
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'potolio-restore-'));
  new Zip(file).extractAllTo(tmp, true);
  if (!fs.existsSync(path.join(tmp, 'content', 'profile.yaml'))) throw new Error('올바른 백업 파일이 아님');
  fs.rmSync(CONTENT, { recursive: true, force: true });
  copyDir(path.join(tmp, 'content'), CONTENT, true);
  for (const sub of ['records', 'media', 'extras']) {
    fs.rmSync(path.join(v.root, sub), { recursive: true, force: true });
    if (fs.existsSync(path.join(tmp, 'vault', sub))) copyDir(path.join(tmp, 'vault', sub), path.join(v.root, sub), true);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return safety;
}

// ---------- 도우미 ----------
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
function writeOrRemove(file, text) {
  if (text) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); }
  else fs.rmSync(file, { force: true });
}
function copyDir(from, to, overwrite) {
  if (!fs.existsSync(from)) return;
  fs.cpSync(from, to, { recursive: true, force: overwrite, errorOnExist: false });
}
