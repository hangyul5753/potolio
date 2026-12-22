---
id: jaematgo-buildup-2026
title: 2026 재맞고 경진대회 빌드업 부문 우수상
category: award
date:
  start: 2026-10-12
  end: 2026-11-24
visibility: public
featured: true
featured_rank: 4
tags: [수상, 교내 대회, 발표]
skills: [발표, 경력개발 로드맵]
organization: 동국대학교 WISE캠퍼스 대학일자리플러스센터 (고용노동부 지원)
role: 본선 발표
summary: 2026학년도 재맞고 경력개발로드맵 & IAP 우수활동 경진대회 빌드업 부문(1·2학년)에서 KoAltQ 활동으로 본선 발표, 우수상 수상
motivation: CEO동아리 활동의 필수 참여 대회여서 신청
actions:
  - 경력개발로드맵 작성 후 수립한 활동(KoAltQ 경진대회) 실행 및 참여수기 제출
  - "본선 발표: 이미지와 문맥으로 판정하는 한국어 웹 대체텍스트 품질 AI"
challenges:
  - 나간 경진대회 외의 경험도 설명하는 발표였는데, 준비를 많이 못 한 점이 아쉬움
  - 많이 떨려 내용을 다 전달하지 못한 점이 아쉬움
results:
  - 우수상 (부문별 6명 시상 중 대상 1, 최우수상 2, 우수상 3)
metrics:
  - { label: 결과, value: 우수상 }
media:
  - { path: files/poster.png, caption: 대회 포스터, cover: true }
  - { path: files/buildup-final-presentation.pptx, kind: document, caption: "본선 발표 자료 (PPTX, 7장)" }
related: [koaltq]
notes: "일정: 참여수기 접수 2026.10.12 ~ 11.06, 본선 진출자 공지 11.16, 본선 발표회·시상식 11.24"
source: { type: notion, ref: "Notion POTOLIO > Award, Academic Project", imported_at: 2026-12-05 }
updated: 2026-12-22
---

## 발표 내용

본선 발표 제목: **이미지와 문맥으로 판정하는 한국어 웹 대체텍스트 품질 AI** (팀 D-LAB · 발표 이한결, 컴퓨터공학과 1학년)

1. **대회 소개:** KISTI 2026 DATA·AI 분석 경진대회 문제해결 부문에 3인 팀으로 참가. 웹 이미지의 대체텍스트(alt)가 적절한지, 어떤 유형으로 부적절한지 7가지로 판정하는 AI에 도전. 시각장애인은 화면낭독기로 alt를 듣고 이미지를 이해하기 때문에 중요한 문제
2. **데이터 분석(EDA):** 7개 중 4개 라벨이 데이터의 3.8%뿐이라 희소 라벨이 핵심. 파일명형·무의미형은 간단한 규칙으로 정밀도 0.9 이상. 링크 썸네일은 이미지를 봐야 판정 가능
3. **VLM 모델:** Qwen 4B(썸네일 사실 판독, 정확도 0.942), Qwen3-VL 8B(7가지 판정과 확률), Qwen 27B(무관형·장식오용형 판독, 무관형 구분 0.51 → 0.82)로 역할 분담
4. **모델 구조:** 규칙 → VLM 판독 → 교정기 6개 결합의 세 단계. 15종 이상의 실험을 비교해 최종 구성 선택
5. **결과:** 평가 리더보드 최종 1위 (종합 0.98, 33팀). 웹페이지 점검 도구로 확장, 확신 높은 73.1%는 자동 판정(정확도 94.2%), 누구나 재현 가능하게 정리

관련 프로젝트: [KoAltQ 한국어 웹 대체텍스트 품질 판정 AI](../koaltq/)
