// 공개 저장소의 기록(content/)을 읽고 검사하는 공통 모듈
// 웹사이트, AI 데이터 생성, 조회 도구, 관리 프로그램이 함께 사용
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import * as S from '../schema/experience.mjs';

// 저장소 루트: 이 파일 기준 → 안 되면(웹사이트 빌드 중 묶인 경우) 현재 폴더
const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = fs.existsSync(path.join(here, 'content', 'profile.yaml')) ? here : process.cwd();
export const CONTENT = path.join(ROOT, 'content');
export const EXP_DIR = path.join(CONTENT, 'experiences');

const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');

/** Markdown 앞부분(YAML)과 본문 분리 */
export function splitFrontmatter(src) {
  const m = /^﻿?---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(src);
  if (!m) return { data: {}, body: src };
  return { data: YAML.parse(m[1]) ?? {}, body: m[2] };
}

export function stringifyFrontmatter(data, body = '') {
  const y = YAML.stringify(data, { lineWidth: 0 }).trimEnd();
  return `---\n${y}\n---\n\n${body.trim()}\n`;
}

function readYaml(file) {
  return YAML.parse(fs.readFileSync(file, 'utf8'));
}

function fail(file, err) {
  const issues = err.issues?.map((i) => `  - ${i.path.join('.') || '(전체)'}: ${i.message}`).join('\n');
  return new Error(`${rel(file)}\n${issues ?? err.message}`);
}

export function loadProfile() {
  const file = path.join(CONTENT, 'profile.yaml');
  const r = S.profile.safeParse(readYaml(file));
  if (!r.success) throw fail(file, r.error);
  return { ...r.data, source_path: rel(file) };
}

export function loadCategories() {
  const file = path.join(CONTENT, 'categories.yaml');
  const r = S.categories.safeParse(readYaml(file));
  if (!r.success) throw fail(file, r.error);
  return r.data.categories.sort((a, b) => a.order - b.order);
}

function loadNote(file, schema) {
  if (!fs.existsSync(file)) return null;
  const { data, body } = splitFrontmatter(fs.readFileSync(file, 'utf8'));
  const r = schema.safeParse(data);
  if (!r.success) throw fail(file, r.error);
  return { ...r.data, body: body.trim(), source_path: rel(file) };
}

/** 기록 하나 읽기 (dir: content/experiences/<id>) */
export function loadExperience(dir) {
  const file = path.join(dir, 'index.md');
  const { data, body } = splitFrontmatter(fs.readFileSync(file, 'utf8'));
  for (const k of Object.keys(data)) if (data[k] === null) delete data[k]; // 빈 칸(키만 있는 줄) 허용
  const r = S.experience.safeParse(data);
  if (!r.success) throw fail(file, r.error);
  return {
    ...r.data,
    body: body.trim(),
    raw: loadNote(path.join(dir, 'raw.md'), S.rawNote), // 원본 기록
    ai: loadNote(path.join(dir, 'ai.md'), S.aiNote), // AI 가공 내용
    source_path: rel(file),
    folder: rel(dir),
  };
}

/** 전체 기록 읽기 + 검사. 문제가 있으면 모두 모아서 오류 */
export function loadArchive() {
  const errors = [];
  const profile = loadProfile();
  const categories = loadCategories();
  const catIds = new Set(categories.map((c) => c.id));
  const experiences = [];
  for (const name of fs.readdirSync(EXP_DIR).sort()) {
    const dir = path.join(EXP_DIR, name);
    if (!fs.statSync(dir).isDirectory() || name.startsWith('_')) continue;
    if (!fs.existsSync(path.join(dir, 'index.md'))) {
      errors.push(`${rel(dir)}: index.md 없음`);
      continue;
    }
    try {
      const e = loadExperience(dir);
      if (e.id !== name) errors.push(`${e.source_path}: id(${e.id})와 폴더 이름(${name})이 다름`);
      if (!catIds.has(e.category)) errors.push(`${e.source_path}: 없는 카테고리 ${e.category} (content/categories.yaml)`);
      // 공개 저장소에는 비공개 기록·자료가 있으면 안 됨
      if (e.visibility !== 'public') errors.push(`${e.source_path}: 비공개 기록이 공개 저장소에 있음. 관리 프로그램의 개인 보관함으로 옮길 것`);
      for (const m of e.media) {
        if (m.visibility !== 'public') errors.push(`${e.source_path}: 비공개 자료 ${m.path}가 공개 저장소에 있음`);
        if (!fs.existsSync(path.join(dir, m.path))) errors.push(`${e.source_path}: 자료 파일 없음 ${m.path}`);
      }
      experiences.push(e);
    } catch (err) {
      errors.push(err.message);
    }
  }
  const ids = new Set(experiences.map((e) => e.id));
  for (const e of experiences)
    for (const r of e.related) if (!ids.has(r)) errors.push(`${e.source_path}: related에 없는 id ${r}`);
  if (errors.length) {
    const err = new Error(`기록 검사 실패 ${errors.length}건\n${errors.join('\n')}`);
    err.list = errors;
    throw err;
  }
  experiences.sort((a, b) => b.date.start.localeCompare(a.date.start));
  return { profile, categories, experiences };
}

/** 날짜 표시: 2026.10.14 ~ 11.06 / 2026.10 ~ 진행 중 */
export function formatPeriod(d) {
  const f = (s) => s.replaceAll('-', '.');
  if (d.ongoing) return `${f(d.start)} ~ 진행 중`;
  if (!d.end || d.end === d.start) return f(d.start);
  const [sy] = d.start.split('-');
  const [ey] = d.end.split('-');
  return `${f(d.start)} ~ ${sy === ey ? f(d.end).slice(5) : f(d.end)}`;
}
