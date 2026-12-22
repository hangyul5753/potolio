// 웹사이트 빌드 때 쓰는 데이터 도우미
import fs from 'node:fs';
import YAML from 'yaml';
import { getCollection, type CollectionEntry } from 'astro:content';
// @ts-ignore 공통 모듈 (JS)
import { loadProfile, loadCategories, formatPeriod as fp } from '../../lib/archive.mjs';

export type Exp = CollectionEntry<'experiences'>;
export type ExpData = Exp['data'];

export const config = YAML.parse(fs.readFileSync('./config/site.yaml', 'utf8')) as {
  title: string; description: string; lang: string; site: string; base: string; repo: string; branch: string;
  theme: 'system' | 'light' | 'dark' | 'blue' | 'paper' | 'forest'; motion: boolean; home: { featured_limit: number; recent_limit: number };
  resume: { projects: { id: string; actions?: number[]; results?: number[] }[]; awards: { id: string; result: string }[] };
};

export const profile = loadProfile() as {
  name: string; university?: string; campus?: string; major?: string; year?: string; headline?: string; intro?: string;
  links: { label: string; url: string }[]; skills: { group: string; items: string[] }[];
};

export type Category = { id: string; name: string; description?: string; layout: string; order: number; show_in_nav: boolean };
export const categories = loadCategories() as Category[];
export const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? id;

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
/** 사이트 내부 주소 */
export const url = (p = '') => `${BASE}/${p.replace(/^\//, '')}`;
export const mediaUrl = (id: string, p: string) => url(`media/${id}/${p}`);
// 화면에 보여줄 사진: build-data가 만든 WebP와 크기 (없으면 원본)
const IMAGES: Record<string, { webp: string; width: number; height: number }> = fs.existsSync('./public/media/images.json')
  ? JSON.parse(fs.readFileSync('./public/media/images.json', 'utf8'))
  : {};
export const imageFor = (id: string, p: string) => {
  const i = IMAGES[`${id}/${p}`];
  return i ? { src: mediaUrl(id, i.webp), width: i.width, height: i.height } : { src: mediaUrl(id, p) };
};

export const formatPeriod = (d: ExpData['date']): string => fp(d);

export async function allExperiences() {
  const list = (await getCollection('experiences')).filter((e) => e.data.visibility === 'public');
  return list.sort((a, b) => b.data.date.start.localeCompare(a.data.date.start));
}

export async function featured() {
  return (await allExperiences())
    .filter((e) => e.data.featured)
    .sort((a, b) => (a.data.featured_rank ?? 99) - (b.data.featured_rank ?? 99));
}

export const cover = (e: Exp) => {
  const m = e.data.media.find((x) => x.cover) ?? e.data.media.find((x) => x.kind === 'image');
  return m ? { ...imageFor(e.id, m.path), alt: m.caption ?? e.data.title } : null;
};

export const year = (e: Exp) => e.data.date.start.slice(0, 4);

// 공부 정리(대학 생활·학습)는 과목마다 기록 1건이라 수가 많음.
// 메인 3D·전체 아카이브·타임라인에서는 과목별로 나누지 않고 묶어서 보여줌 (학습 페이지에서는 과목별)
export const GROUPED_CATEGORY = 'study';
export const isGrouped = (e: Exp) => e.data.category === GROUPED_CATEGORY;
export const semesterOf = (e: Exp) => e.data.course?.semester ?? `${e.data.date.start.slice(0, 4)}년`;
// 묶음의 종료일: 모든 기록에 종료일이 있을 때만 가장 늦은 날짜 (하나라도 없으면 비워 둠)
const groupEnd = (items: Exp[]) => (items.every((e) => e.data.date.end) ? items.map((e) => e.data.date.end!).sort().at(-1) : undefined);
// 학기별 묶음, 최근 학기부터. start = 그 학기 기록 중 가장 이른 시작 날짜
export function semesterGroups(list: Exp[]) {
  const map = new Map<string, Exp[]>();
  list.filter(isGrouped).forEach((e) => map.set(semesterOf(e), [...(map.get(semesterOf(e)) ?? []), e]));
  return [...map]
    .map(([semester, items]) => ({ semester, items, start: items.map((e) => e.data.date.start).sort()[0], end: groupEnd(items) }))
    .sort((a, b) => b.start.localeCompare(a.start));
}
