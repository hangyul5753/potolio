// 경험 기록·프로필·카테고리의 데이터 형식 (단일 기준)
// 웹사이트(src/content.config.ts), AI 데이터 생성(scripts/), 관리 프로그램(manager/)이 모두 이 파일을 사용.
// 필드 설명: DATA_SCHEMA.md
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const textList = z.array(text).default([]);
// YAML 날짜(2026-10-14)는 Date로 읽히므로 문자열로 통일
const dateStr = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'YYYY, YYYY-MM, YYYY-MM-DD 중 하나'),
);

export const visibility = z.enum(['public', 'private']);

export const media = z.object({
  path: text, // 기록 폴더 기준 상대 경로 (예: files/images/a.png)
  caption: z.string().optional(),
  kind: z.enum(['image', 'document', 'code', 'video', 'other']).default('image'),
  cover: z.boolean().default(false), // 대표 이미지
  visibility: visibility.default('public'),
});

export const experienceObject = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/, '영문 소문자·숫자·하이픈'),
    title: text, // 경험 이름
    category: text, // content/categories.yaml 의 id
    date: z.object({
      start: dateStr, // 언제 (시작)
      end: dateStr.optional(), // 끝 (없으면 하루 또는 시작일만)
      ongoing: z.boolean().default(false), // 진행 중
    }),
    visibility: visibility.default('public'), // 공개 여부
    featured: z.boolean().default(false), // 대표 경험 여부
    featured_rank: z.number().int().optional(), // 메인 표시 순서 (작을수록 앞)
    tags: textList,
    skills: textList, // 관련 역량 (사용자가 직접 확인한 것만)

    organization: z.string().optional(), // 주최·기관·장소
    team: z.string().optional(),
    role: z.string().optional(),

    summary: z.string().optional(), // 무엇을 했는지
    motivation: z.string().optional(), // 왜 했는지
    actions: textList, // 내가 직접 한 일
    challenges: textList, // 어려웠던 점
    solutions: textList, // 해결한 방법
    results: textList, // 결과
    learnings: textList, // 느낀 점·배운 점
    notes: z.string().optional(), // 추가로 기억나는 내용

    metrics: z.array(z.object({ label: text, value: text })).default([]), // 핵심 수치 (기록에 있는 값만)
    cases: z
      .array(z.object({ title: text, problem: z.string().optional(), solution: z.string().optional(), result: z.string().optional() }))
      .default([]), // 문제-해결-결과 사례
    media: z.array(media).default([]), // 관련 사진·자료
    links: z.array(z.object({ label: text, url: z.string().url() })).default([]),
    related: textList, // 관련 기록 id
    play: z
      .object({ url: z.string().url(), ratio: z.string().regex(/^\d+(\.\d+)?\/\d+(\.\d+)?$/).default('16/9'), size: z.string().regex(/^\d+x\d+$/).optional(), note: z.string().optional() })
      .optional(), // 페이지 안에서 바로 실행 (웹 게임·데모 주소)

    // 카테고리별 추가 정보 (해당할 때만)
    location: z.object({ name: text, lat: z.number().optional(), lng: z.number().optional() }).optional(), // 여행
    book: z.object({ author: z.string().optional(), publisher: z.string().optional(), isbn: z.string().optional() }).optional(), // 독서
    course: z.object({ semester: z.string().optional(), credits: z.number().optional(), professor: z.string().optional() }).optional(), // 수업·과제

    source: z
      .object({ type: z.enum(['manual', 'notion', 'import']).default('manual'), ref: z.string().optional(), imported_at: dateStr.optional() })
      .default({ type: 'manual' }), // 기록 출처
    updated: dateStr.optional(),
  })
  .strict();

// 빈 칸(키만 있고 값이 없는 줄)은 없는 것으로 처리
const dropNull = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null)) : v);
export const experience = z.preprocess(dropNull, experienceObject);

// ai.md 앞부분: AI가 가공·추론한 내용. 사용자가 쓴 사실(index.md)과 분리
export const aiNote = z
  .object({
    based_on: z.string().default('index.md'),
    generated_by: text, // 예: Claude, GPT, Gemini
    generated_at: dateStr,
    reviewed: z.boolean().default(false), // 사용자가 검토했는지
    inferred_skills: z.array(z.object({ skill: text, evidence: text })).default([]), // AI 추론 역량 + 근거
  })
  .strict();

// raw.md 앞부분: 정제하지 않은 원본 기록
export const rawNote = z.object({ written_at: dateStr.optional(), source: z.string().optional() }).strict();

export const category = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    name: text,
    description: z.string().optional(),
    layout: z.enum(['case-study', 'shelf', 'map', 'semester', 'list', 'gallery']).default('list'),
    order: z.number().int().default(100),
    show_in_nav: z.boolean().default(true),
  })
  .strict();

export const categories = z.object({ categories: z.array(category) }).strict();

export const profile = z
  .object({
    name: text,
    name_en: z.string().optional(),
    university: z.string().optional(),
    campus: z.string().optional(),
    major: z.string().optional(),
    year: z.string().optional(), // 학년
    headline: z.string().optional(), // 메인 한 줄
    intro: z.string().optional(), // 짧은 자기소개
    links: z.array(z.object({ label: text, url: z.string().url() })).default([]),
    skills: z.array(z.object({ group: text, items: textList })).default([]),
    updated: dateStr.optional(),
  })
  .strict();
