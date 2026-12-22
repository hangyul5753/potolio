# AGENTS

이 저장소를 읽거나 수정하는 AI(Claude, GPT, Gemini, Codex 등)를 위한 작업 안내.

## 목적

이한결의 포트폴리오 웹사이트(GitHub Pages)와 개인 경험 아카이브. 경험 기록을 계속 추가하고, AI가 기록을 근거로 자기소개서·면접 준비·경험 분석·포트폴리오 재구성을 돕는 것이 목적.

## 반드시 지킬 것

1. **지어내지 않기**: 기록에 없는 성과·수치·역할·활동·개인정보를 만들지 않음. 모르면 비워 두고 사용자에게 질문
2. **근거 표시**: 기록을 인용한 답변에는 기록 ID와 파일 경로(`content/experiences/<ID>/index.md`) 표시
3. **사실과 AI 가공 분리**: 사용자 사실은 `index.md`, 원본 글은 `raw.md`, AI가 다듬은 글·추론한 역량은 `ai.md`. AI가 `index.md`의 사실을 고쳐 쓰지 않음 (사용자가 요청한 경우 제외)
4. **공개 저장소**: 비공개 정보(연락처, 증명사진, 지원 일정, 팀 내부 자료, 비공개 저장소 링크 등)를 넣지 않음. 비공개 기록은 관리 프로그램의 개인 보관함에만
5. **기존 데이터 보존**: 기록 파일 삭제·필드 이름 변경 금지. 형식을 바꿀 때는 `schema/experience.mjs`와 모든 기록을 함께 옮기고 DATA_SCHEMA.md 갱신
6. **다른 사람 작업 표시**: 팀 프로젝트에서 사용자가 하지 않은 일(예: 우주 탄막 서바이벌의 스프라이트는 팀원 제작)을 사용자 성과로 쓰지 않음
7. **문구 규칙**: 사족 없음, 자체 용어 만들지 않음, ‘~다’보다 명사형 끝맺음 (‘요약’, ‘부산 여행’)

## 구조

| 경로 | 역할 | 수정 |
| --- | --- | --- |
| `content/` | 기록·프로필·카테고리 (원본 데이터) | 기록 추가·수정 시 |
| `schema/experience.mjs` | 데이터 형식 (단일 기준) | 형식 바꿀 때만 |
| `lib/archive.mjs` | 기록 읽기·검사 공통 모듈 | |
| `scripts/build-data.mjs` | `ai/`, `llms.txt`, README 목록 생성 | |
| `scripts/query.mjs` | 기록 조회 도구 | |
| `ai/`, `llms.txt` | 자동 생성 결과 | 직접 수정 금지 (`npm run data`) |
| `config/site.yaml` | 사이트 설정 (주소, 첫 방문 모드 light·dark·blue, 모션, 메인 표시 수) | |
| `src/` | 웹사이트 디자인 (Astro + Tailwind + GSAP) | 디자인 변경 시, DESIGN.md 따름 |
| `manager/` | 로컬 기록 관리 프로그램 | |
| `.github/workflows/deploy.yml` | 빌드·배포 | |

## 자주 하는 작업

**새 기록 추가**: `templates/experience.md`를 `content/experiences/<ID>/index.md`로 복사해 작성. 사진은 같은 폴더 `files/`에 두고 `media`에 등록. 필드: DATA_SCHEMA.md

**기록으로 자기소개서·면접 자료 작성**: `ai/archive.md` 또는 `ai/experiences.json` 읽기 → 관련 기록 선별 → 사실만 사용, 기록 ID 표시 → 부족한 정보는 질문 목록으로

**특정 분야 포트폴리오 구성**: 해당 기록의 `featured`, `featured_rank` 조정 또는 `tags` 기준으로 선별. 새 페이지가 필요하면 `src/pages/`에 추가 (기록 수정 없이)

**새 카테고리·페이지**: `content/categories.yaml`에 한 줄 추가 → `/category/<id>/` 자동 생성 (메뉴에는 기록이 1건 이상일 때 표시). 새 화면 형태가 필요하면 `schema/experience.mjs`의 `layout` 목록과 `src/pages/category/[id].astro`에 추가, `global.css`에 `--tint-<id>` 추가

**디자인 전체 변경·애니메이션 변경**: DESIGN.md 먼저 읽기. 토큰은 `src/styles/global.css`, 모션은 `src/scripts/motion.ts`. 변경 후 DESIGN.md 갱신

**프로필 변경**: `content/profile.yaml`

**프로필·이력 한 장 (`/resume/`)**: 문구는 프로필·기록에서 그대로 가져옴. 보여줄 기록과 줄 번호는 `config/site.yaml`의 `resume`. 기록의 `actions`·`results` 줄 순서를 바꾸면 번호도 확인. 바꾼 뒤 인쇄 미리보기에서 A4 한 장인지 확인

**공부 정리 반영**: 공부정리 저장소(hangyul5753/-, 공개)의 `study/**/*.html` 하나가 `content/experiences/study-<파일 이름>/` 기록 하나(category: study). `node scripts/sync-study.mjs <공부정리 폴더>`가 만들고, 원본 페이지는 `public/study/`로 복사(맨 위에 포트폴리오로 돌아가는 링크 추가). 실행: 요청할 때만 `.github/workflows/sync-study.yml` 수동 실행(Run workflow) 또는 로컬에서 스크립트 실행. 자동 실행 없음 (사용자 요청). `source.ref`가 공부정리인 기록은 다시 덮어쓰므로, 직접 고치려면 `source`를 바꿔서 자동 갱신에서 빼기

## 확인 명령

```bash
npm install
npm run data     # 기록 검사 + AI 데이터 생성 (오류 시 파일·필드 표시)
npm run build    # 웹사이트 빌드 (dist/)
npm run dev      # 로컬 미리보기 http://localhost:4321/potolio/
npm run query -- --tag AI   # 조회
```

main에 올리면 GitHub Actions가 검사 → `ai/` 갱신 커밋 → GitHub Pages 배포. 기록 검사가 실패하면 배포되지 않음.
