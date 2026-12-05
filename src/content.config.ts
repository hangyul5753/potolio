// 웹사이트가 읽는 기록 목록. 형식은 schema/experience.mjs 하나만 기준
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
// @ts-ignore 공통 형식 (JS 모듈)
import { experience } from '../schema/experience.mjs';

const experiences = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './content/experiences', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: experience,
});

export const collections = { experiences };
