# DESIGN

선택된 방향: **A 쇼룸** (2026-12-05 사용자 선택). 시안 3종 비교: [포트폴리오 디자인 시안 3종](https://claude.ai/artifact/R1hNKLMq1tKjm4vYGpCeKL)

기록(content/)과 디자인(src/)은 분리. 디자인 전체를 바꿔도 기록은 그대로 유지.

## 방향

- 제품 쇼룸처럼 경험 하나하나를 진열. 흰 바탕, 큰 고딕 제목, 크기가 다른 타일(Bento Grid)
- 강조색은 귤색 하나. 큰 숫자·대표 수치에만 사용
- 콘텐츠 종류마다 표현 방식 차이: 프로젝트·과제는 사례 연구, 독서는 서재, 여행은 지도·사진, 학습은 학기별
- 참고: apple.com/kr/store 진열대·타일, Apple 제품 페이지의 스크롤 확대와 고정 섹션, Ladvace/astro-bento-portfolio(MIT) 타일 배치. 복제 금지

## 색 (src/styles/global.css)

| 토큰 | 라이트 | 다크 | 용도 |
| --- | --- | --- | --- |
| `--bg` | #FFFFFF | #000000 | 바탕 |
| `--surface` | #F5F5F7 | #161617 | 타일·카드 |
| `--surface-2` | #E8E8ED | #232325 | 눌림·강조 면 |
| `--ink` | #1D1D1F | #F5F5F7 | 글자 |
| `--ink-2` | #6E6E73 | #A1A1A6 | 보조 글자 (바탕·타일 위 대비 4.5 이상) |
| `--line` | #D2D2D7 | #38383A | 선 |
| `--accent` | #F26B1D | #FF8A3D | 귤색. 24px 이상 숫자·장식 전용 (흰 바탕 대비 3.05) |
| `--accent-ink` | #B84A0C | #FF9A57 | 작은 귤색 글자·링크·포커스 (대비 4.7 이상) |
| `--invert-bg` / `--invert-ink` | #1D1D1F / #F5F5F7 | 반대 | 검은 타일 (결과 섹션) |
| `--tint-<카테고리>` | 연한 색 | 어두운 색 | 카테고리별 타일 바탕. 새 카테고리는 여기에 한 줄 추가 |

- 다크 모드: `html[data-theme=dark]`. 첫 방문은 시스템 설정 (config/site.yaml `theme`)
- 그라데이션 장식, 그림자 남용 금지. 그림자는 `--shadow` 하나

## 글꼴

- Pretendard Variable 한 가족 (npm `pretendard`, OFL, 자체 호스팅·동적 분할)
- 크기 단계: `.display` clamp(44px, 8vw, 104px) 900 자간 -4.5% / `.h2` clamp(32px, 4.6vw, 56px) 800 / `.h3` 21~26px 700 / 본문 17px 행간 1.6 / 보조 14~15px
- 큰 숫자: 900, 자간 -5%, `tabular-nums`
- 한국어 줄바꿈: `word-break: keep-all`, 제목 `text-wrap: balance`
- 금지: 제목 일부 단어만 색 바꾸기, 영문 대문자 라벨, 제목 위 작은 장식 라벨, 순서가 아닌 내용에 01·02 번호

## 레이아웃

- 본문 폭 최대 1200px (`.wrap`), 좌우 여백 clamp(20px, 4vw, 40px)
- 모서리: 타일 28px, 카드 20~24px, 버튼·칩 완전 둥근형
- 메인: 가운데 정렬 첫 화면 → Bento (1번 2×2, 2번 검은 2×1, 이후 1×1·2×1 반복) → 스크롤 확대 이미지 → 사례 연구 고정 섹션 → 카테고리 가로 진열대 → 프로필 → 최근 기록
- 상세: 머리말(제목·요약·정보 4칸) → 핵심 수치 → 대표 이미지 → 왼쪽 목차 고정 + 본문(직접 한 일, 어려웠던 점·해결, 문제-해결-결과, 결과(검은 타일), 배운 점(큰 인용), 상세 기록, 자료)
- 카테고리 layout별 화면: `src/pages/category/[id].astro`
- 반응형: 모바일 1열, md(768px) 이상 Bento 4열, lg(1024px) 이상 상세 목차 표시. 375·768·1280px 확인

## 모션 (src/scripts/motion.ts)

원칙: 단 한 번의 첫 화면 연출 + 스크롤에 답하는 움직임만. 카드마다 떠오르는 효과 금지.

| 이름 | 사용법 | 동작 |
| --- | --- | --- |
| 첫 화면 제목 | `data-hero-line`, `data-hero-after` | 줄 단위로 아래에서 올라옴 (expo.out 1.1s) |
| 스크롤 확대 | `data-zoom` | 0.88 → 1, 모서리 48 → 28px (scrub) |
| 패럴랙스 | `data-parallax="0.15"` | 부모 기준 위아래 이동 |
| 숫자 올라가기 | `data-count` (Metric 컴포넌트 자동) | 화면에 들어오면 0부터 증가 |
| 고정 사례 연구 | `data-chapters` 안의 `data-chapter`, `data-chapter-view` | 화면 가운데 장면 강조 |
| 필터 전환 | 아카이브 페이지 | GSAP Flip으로 카드 재배치 |
| 페이지 전환 | Astro `ClientRouter` | View Transitions, 카드 제목·이미지가 상세로 이어짐 (`transition:name`) |
| 사진 확대 | 갤러리 | 누른 위치에서 커지는 라이트박스 |
| 타임라인 | 타임라인 페이지 | 진행 선이 스크롤에 맞춰 채워짐 |

- `prefers-reduced-motion` 또는 config/site.yaml `motion: false`면 모두 끔 (내용은 최종 상태로 표시)
- transform·opacity만 움직임. 페이지 이동 전 `astro:before-swap`에서 정리

## 문구

- 사족 없음, 자체 용어 만들지 않음
- 명사형 끝맺음 선호: ‘요약’, ‘부산 여행’, ‘기록 추가 예정’ (‘~합니다’, ‘~했습니다’ 지양)
- 버튼은 동작 이름 그대로: ‘저장’, ‘복사’, ‘GitHub에 올리기’

## 디자인 바꾸는 법

- 색·글꼴: `src/styles/global.css`의 토큰만 수정
- 배치: `src/pages/*.astro`, `src/components/*`
- 모션: `src/scripts/motion.ts` (data 속성 이름 유지하면 페이지 수정 불필요)
- 전체 교체: `src/` 전체를 새로 만들어도 `content/`, `schema/`, `lib/`는 그대로 사용. 데이터는 `src/lib/site.ts`의 함수로 읽기
- 바꾼 뒤 이 문서 갱신
