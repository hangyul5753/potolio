# DESIGN

현재 방향: **HUD 관측 화면, 3가지 모드 전환** (2026-12-05 사용자 선택). 시안: [HUD 시안 3종](https://claude.ai/artifact/N3M1e6zUEw7bHqG94JHzrt)
이전 방향: A 쇼룸 ([디자인 시안 3종](https://claude.ai/artifact/R1hNKLMq1tKjm4vYGpCeKL)). 사용자가 보낸 참고 이미지(관측 장비 화면처럼 가운데 물체와 지시선·패널을 둔 사이트)에 맞춰 교체

기록(content/)과 디자인(src/)은 분리. 디자인 전체를 바꿔도 기록은 그대로 유지.

## 방향

- 관측 장비 화면: 가운데 점군으로 그린 탑, 대표 기록 패널에서 탑의 한 지점으로 이어지는 지시선, 네 귀퉁이 정보 패널, 배경 격자
- 사각 패널 + 1px 테두리. 둥근 모서리 없음. 마우스를 올리면 패널이 살짝 떠오르고 강조색 그림자
- 작은 라벨·날짜·수치는 고정폭 글꼴(IBM Plex Mono)
- 모드 3가지는 같은 배치, 색·제목 글꼴·탑 표현만 다름
- 참고 이미지의 사진·문구·로고는 사용하지 않음. 가운데 물체는 코드로 그린 점군

## 모드 (src/styles/global.css, `html[data-theme]`)

| 토큰 | light (흰 패널·주황) | dark (검정·민트) | blue (종이·코발트) | 용도 |
| --- | --- | --- | --- | --- |
| `--bg` | #D9D9D6 | #000000 | #ECEEF8 | 바깥 바탕 |
| `--panel` | #FFFFFF | #050807 | #FBFBFE | 페이지·패널 바탕 (Tailwind `bg-bg`) |
| `--surface` / `--surface-2` | #F2F2F0 / #E4E4E1 | #0B1310 / #12201B | #F1F2FB / #E3E6F7 | 띠 섹션·막대 바탕 |
| `--ink` | #111111 | #E8FFF6 | #2236C8 | 글자 |
| `--ink-2` | #616161 | #86AB9D | #5F6CC4 | 보조 글자 |
| `--line` | #111111 | 민트 45% | #2236C8 | 패널 테두리·지시선 (Tailwind `border-frame`) |
| `--line-soft` | #D4D4D0 | 민트 16% | #C9CFF0 | 구분선 (Tailwind `border-line`) |
| `--grid` | 검정 5.5% | 민트 6% | 코발트 7% | 배경 격자 48px |
| `--accent` / `--accent-ink` | #F26B1D / #B84A0C | #4DFFC3 | #2236C8 | 점·막대·큰 숫자 / 작은 강조 글자 |
| `--pt` | 17,17,17 | 150,255,220 | 34,54,200 | 점군 색 (r, g, b) |
| `--head` | IBM Plex Sans KR 700 | IBM Plex Sans KR 700 | Noto Serif KR 300 | 제목 글꼴 |

- 첫 방문 모드: config/site.yaml `theme` (system이면 기기 설정에 따라 light·dark). 방문자가 고른 모드는 브라우저에 저장
- 상단 `모드 전환` 버튼: light → dark → blue 순환. 버튼의 세 칸 중 현재 모드만 채움
- 그림자는 `--shadow`(강조색 4px 어긋난 면) 하나

## 글꼴 (Google Fonts, Base.astro의 link)

- 본문: IBM Plex Sans KR 400·500·700
- 라벨·날짜·수치·버튼: IBM Plex Mono (`.mono`, `.label`, `.pill`, `.chip`, `.panel-h`)
- blue 모드 제목: Noto Serif KR 300
- 크기 단계: `.display` clamp(44px, 7vw, 96px) / `.h2` clamp(30px, 4.2vw, 52px) / `.h3` 19~23px 700 / 본문 16px 행간 1.6 / 라벨 13px
- 한국어 줄바꿈: `word-break: keep-all`, 제목 `text-wrap: balance`
- 금지: 제목 일부 단어만 색 바꾸기. 01·02 번호는 대표 순서(featured_rank)에만

## 부품 (global.css)

| 클래스 | 모양 |
| --- | --- |
| `.panel`, `.tile` | 패널 바탕 + 1px 테두리. 링크인 `a.tile`은 올리면 떠오름 |
| `.panel-h` | 패널 머리띠 (글자색 바탕, 고정폭 글꼴, 양 끝 정렬) |
| `.pill` / `.pill-solid` / `.pill-line` | 사각 버튼 |
| `.chip` | 사각 태그·필터. 눌림 `aria-pressed=true` |
| `.mono`, `.label` | 고정폭 13px |
| `.hud*` | 메인 무대 배치 |

## 레이아웃

- 상단 메뉴: 화면 전체 폭, 높이 56px, 아래 테두리
- 본문 폭 최대 1200px (`.wrap`)
- 메인 첫 화면 (`.hud`, 1024px 이상): 화면 높이 한 장. 왼쪽 위 소속·제목, 오른쪽 위 현지 시각(KST), 가운데 점군 탑, 대표 기록 최대 4개 패널(c1~c4)과 지시선, 왼쪽 아래 분야별 기록 수, 오른쪽 아래 프로필
- 메인 첫 화면 (1024px 미만): 제목 → 탑 → 대표 기록 패널 → 분야별 기록 → 프로필 순서로 쌓기. 지시선 없음
- 메인 이후: 대표 경험(1번 넓게) → 대표 이미지 → 사례 연구 고정 섹션 → 카테고리 진열대 → 프로필 → 최근 기록
- 상세: 머리말 → 핵심 수치 패널 → 대표 이미지 → 왼쪽 목차 + 본문(직접 한 일 패널, 어려웠던 점·해결, 문제-해결-결과, 결과(반전 패널), 배운 점, 상세 기록, 자료)
- 카테고리 layout별 화면: `src/pages/category/[id].astro`
- 375·390·1440px, 세 모드 모두 확인

## 모션

| 이름 | 위치 | 동작 |
| --- | --- | --- |
| 점군 탑 | `src/scripts/tower.ts`, `[data-tower]` | 천천히 회전, 끌어서 회전. 모드별 표현: light 점, dark 빛나는 점, blue 층 고리·세로선 |
| 지시선 | `[data-tower-lines]`, `[data-callout][data-h]` | 패널 → 탑 높이 `data-h`(0~1) 지점. 탑 회전에 따라 끝점 이동 |
| 첫 화면 제목 | `data-hero-line`, `data-hero-after` (motion.ts) | 줄 단위로 아래에서 올라옴 |
| 스크롤 확대 | `data-zoom` | 0.88 → 1 (scrub) |
| 숫자 올라가기 | `data-count` (Metric 컴포넌트 자동) | 화면에 들어오면 0부터 증가 |
| 고정 사례 연구 | `data-chapters` | 화면 가운데 장면 강조 |
| 필터 전환 | 아카이브 | GSAP Flip |
| 페이지 전환 | Astro `ClientRouter` | View Transitions (`transition:name`) |
| 모드 전환 | site.ts | View Transitions로 화면 전체 교차 |

- `prefers-reduced-motion` 또는 config/site.yaml `motion: false`면 탑 자동 회전 포함 모두 끔 (끌어서 회전은 가능)
- 탑은 화면 밖이면 그리기 멈춤. 페이지 이동 전 `astro:before-swap`에서 정리

## 문구

- 사족 없음, 자체 용어 만들지 않음
- 명사형 끝맺음 선호: ‘요약’, ‘부산 여행’, ‘기록 추가 예정’ (‘~합니다’, ‘~했습니다’ 지양)
- 버튼은 동작 이름 그대로: ‘저장’, ‘복사’, ‘모드 전환’

## 디자인 바꾸는 법

- 색·글꼴: `src/styles/global.css`의 모드별 토큰만 수정. 새 모드 추가: 토큰 블록 + `site.ts`의 modes 배열 + Base.astro 테마 스크립트 목록 + `[data-mode-dot]`
- 탑 모양: `src/scripts/tower.ts`의 `rad()`(높이별 반지름)와 층 수 `LV`
- 배치: `src/pages/*.astro`, `src/components/*`, 메인 무대 위치는 global.css `.c1`~`.c4`, `.hud-*`
- 전체 교체: `src/` 전체를 새로 만들어도 `content/`, `schema/`, `lib/`는 그대로 사용. 데이터는 `src/lib/site.ts`의 함수로 읽기
- 바꾼 뒤 이 문서 갱신
