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
  theme: 'system' | 'light' | 'dark' | 'blue'; motion: boolean; home: { featured_limit: number; recent_limit: number };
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
  return m ? { src: mediaUrl(e.id, m.path), alt: m.caption ?? e.data.title } : null;
};

export const year = (e: Exp) => e.data.date.start.slice(0, 4);
