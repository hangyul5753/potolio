# DATA_SCHEMA

경험 기록·프로필·카테고리의 데이터 형식. 실제 검사 기준은 [`schema/experience.mjs`](schema/experience.mjs) 하나 (웹사이트, AI 데이터 생성, 관리 프로그램 공통).

## 폴더 구조

```
content/
  profile.yaml                 프로필
  categories.yaml              카테고리 목록
  experiences/<ID>/
    index.md                   사용자 기록 (YAML 앞부분 + Markdown 상세 기록)
    raw.md                     원본 기록: 정제하지 않은 글 (선택, 공개 선택 시에만 저장소에)
    ai.md                      AI 가공 내용: 다듬은 글, AI 추론 역량 (선택)
    files/                     공개 사진·자료 (index.md의 media에 적힌 파일만)
ai/                            자동 생성 AI용 데이터 (직접 수정하지 않음)
llms.txt                       자동 생성 저장소 안내
```

- 폴더 이름 = 기록 ID
- 저장소는 공개. 비공개 기록·사진 원본은 관리 프로그램의 개인 보관함(저장소 밖 폴더)에만 저장
- `npm run data` 실행 시 형식·공개 범위·파일 존재·관련 기록 ID 검사. 하나라도 틀리면 빌드 중단

## 사용자 기록 `index.md`

필수: `id`, `title`, `category`, `date.start`. 나머지는 해당할 때만.

| 필드 | 뜻 | 형식 |
| --- | --- | --- |
| `id` | 고유 ID, 폴더 이름과 같음 | 영문 소문자·숫자·하이픈 |
| `title` | 경험 이름 | 문자열 |
| `category` | 카테고리 ID | `categories.yaml`의 `id` |
| `date.start` / `date.end` | 언제 | `YYYY`, `YYYY-MM`, `YYYY-MM-DD` |
| `date.ongoing` | 진행 중 | true / false |
| `visibility` | 공개 여부 | `public` (저장소에는 public만) |
| `featured` / `featured_rank` | 대표 경험 여부 / 메인 표시 순서 | true / 숫자 (작을수록 앞) |
| `tags` | 태그 | 목록 |
| `skills` | 관련 역량. 사용자가 직접 확인한 것만 | 목록 |
| `organization` / `team` / `role` | 기관·대회·장소 / 팀 / 역할 | 문자열 |
| `summary` | 무엇을 했는지 | 문자열 |
| `motivation` | 왜 했는지 | 문자열 |
| `actions` | 내가 직접 한 일 | 목록 |
| `challenges` | 어려웠던 점 | 목록 |
| `solutions` | 해결한 방법 | 목록 |
| `results` | 결과 | 목록 |
| `learnings` | 느낀 점·배운 점 | 목록 |
| `notes` | 추가로 기억나는 내용 | 문자열 |
| `metrics` | 핵심 수치 (기록에 있는 값만) | `{label, value}` 목록 |
| `cases` | 문제-해결-결과 사례 | `{title, problem, solution, result}` 목록 |
| `media` | 관련 사진·자료 | `{path, caption, kind, cover, visibility}` 목록. `kind`: image, document, code, video, other |
| `links` | 링크 | `{label, url}` 목록 |
| `related` | 관련 기록 ID | 목록 |
| `play` | 페이지 안에서 바로 실행 (웹 게임·데모) | `{url, ratio, size, note}`. `ratio` 화면 비율, 기본 `16/9`. `size` 게임 원래 크기(예: `960x640`): 적으면 창 크기에 맞춰 축소·확대해 잘림·스크롤바 없음. `note` 조작법 등 짧은 안내 |
| `location` | 여행 장소 (지도 표시) | `{name, lat, lng}` |
| `book` | 책 정보 | `{author, publisher, isbn}` |
| `course` | 수업·과제 정보 | `{semester, credits, professor}` |
| `source` | 기록 출처 | `{type: manual / notion / import, ref, imported_at}` |
| `updated` | 최종 수정일 | `YYYY-MM-DD` |

본문(`---` 아래): 상세 기록. 자료는 상대 경로 `files/...`, 다른 기록은 `../<ID>/`로 연결.
본문에서 가리키는 `files/...`는 반드시 `media`에 있어야 함 (목록에 없는 파일 공개 방지).

### 예시

```yaml
---
id: koaltq
title: KoAltQ 한국어 웹 대체텍스트 품질 판정 AI
category: project
date: { start: 2026-10-14, end: 2026-11-06 }
visibility: public
featured: true
featured_rank: 1
tags: [AI, 경진대회]
skills: [Python, pandas, EDA]
role: EDA, VLM 후보 모델 조사·선정
summary: 웹 대체텍스트를 7가지 유형으로 판정하는 파이프라인 개발
results:
  - 평가 리더보드 최종 1위 (33팀)
media:
  - { path: files/images/hybrid-pipeline.png, caption: 파이프라인, cover: true }
---

## 상세 기록
...
```

새 기록 템플릿: [`templates/experience.md`](templates/experience.md)

## 원본 기록 `raw.md`

```yaml
---
written_at: 2026-11-07   # 선택
source: Notion 페이지 이름  # 선택
---
처음 적은 글 그대로 (수정·정제하지 않음)
```

## AI 가공 내용 `ai.md`

사용자가 쓴 사실(`index.md`)과 분리. AI가 만든 글과 추론은 여기에만.

```yaml
---
based_on: index.md
generated_by: Claude
generated_at: 2026-12-05
reviewed: false           # 사용자가 검토했는지
inferred_skills:          # AI 추론 역량 + 근거 (index.md의 어느 내용인지)
  - { skill: 데이터 기반 의사결정, evidence: "actions 1번: 희소 라벨 3.8% 확인 후 방향 제시" }
---
AI가 다듬은 문장 (자기소개서용 요약 등)
```

## 프로필 `content/profile.yaml`

`name`(필수), `name_en`, `university`, `campus`, `major`, `year`, `headline`(메인 제목), `intro`(짧은 소개), `links`(`{label, url}`), `skills`(`{group, items}`), `updated`.
공개 저장소이므로 연락처·주소 등 공개하면 안 되는 정보는 넣지 않음.

## 카테고리 `content/categories.yaml`

| 필드 | 뜻 |
| --- | --- |
| `id` | 영문 ID (주소 `/category/<id>/`) |
| `name` | 표시 이름 |
| `description` | 설명 |
| `layout` | 화면 형태: `case-study` 사례 연구, `shelf` 서재, `map` 지도·사진, `semester` 학기별, `list` 목록, `gallery` 사진 |
| `order` | 순서 |
| `show_in_nav` | 메뉴 표시 |

새 카테고리: 한 줄 추가 → 페이지 자동 생성. 기록이 있는 카테고리는 삭제 불가.

## 자동 생성 AI 데이터 `ai/`

| 파일 | 내용 |
| --- | --- |
| `ai/archive.md` | 프로필 + 전체 기록을 한 번에 읽는 Markdown |
| `ai/experiences.json` | 전체 기록. 기록마다 사용자 기록 필드, `body_markdown`, `raw`(원본), `ai_generated`(AI 가공), `source_path`, `url` |
| `ai/profile.json` | 프로필 |
| `ai/index.json` | 기록 목록: ID, 카테고리, 날짜, 태그, 역량, 파일 경로 |
| `ai/categories/<카테고리>.json` | 카테고리별 기록 |
| `ai/experiences/<ID>.json` | 기록 하나 |

조회 도구: `npm run query -- --category project --tag AI --from 2026-01 --to 2026-12 --featured --id koaltq --json`
