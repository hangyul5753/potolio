---
id: space-bullet-survival
title: 우주 탄막 서바이벌
category: project
date:
  start: 2026-05
  end: 2026-06-08
visibility: public
featured: true
featured_rank: 3
tags: [게임 개발, 해커톤, 웹 게임, 팀 프로젝트, 경진대회]
skills: [JavaScript, Phaser 3, HTML5 Canvas, 게임 로직 설계]
organization: DAKER 월간 해커톤 웹 미니게임 챌린지 (교외)
team: team_뉴비 (2인)
role: 게임 코드 전체 구현 (게임 로직, 무기·보스·스킬 시스템, 씬·UI). 팀원은 캐릭터·보스 스프라이트 제작 담당
summary: Phaser 3 기반 우주 배경 탄막 서바이벌 웹 게임을 2인 팀으로 개발, 게임 코드 전체 담당
motivation: 게임에 관심이 많아 게임 개발을 고민하던 중, 디벨로퍼 동아리에서 선배와 함께 게임 해커톤에 나가 보라는 말을 듣고 찾아보다가 선택
actions:
  - "씬 구성: Boot(에셋 로딩) → Title(조작·설명) → Game"
  - 플레이어 이동·저속 회피, 자동 공격, 레벨업 강화 카드 선택
  - 무기 9종을 무기별 클래스로 나눠 구현
  - 적 생성·관리(EnemyManager), 미니보스 3종과 3페이즈 메인 보스의 탄막 패턴 (Boss.js 약 1,500줄)
  - 미니보스 처치 시 스킬 흡수 시스템 (시간 슬로우·블랙홀·분신)
  - 팀원이 만든 방향별 걷기·눈 깜빡임 등 스프라이트를 애니메이션으로 연결
challenges:
  - 게임 밸런스 잡기
  - 생각보다 많은 아이디어가 필요함
  - 코드가 마음대로 되지 않고, 모르는 코드가 많았음
solutions:
  - 무기·몬스터·보스 아이디어를 내며 구성
  - 모르는 코드는 찾아보면서 구현
  - 모르는 코드와 궁금한 점은 팀원에게 물어보며 진행
results:
  - "15위 (총 336명 참가: 팀 50팀·111명, 개인 225명)"
  - 약 6,400줄의 JavaScript 코드
learnings:
  - 게임에는 많은 무기와 몬스터, 보스가 필요함
  - 코드는 한 군데만 틀려도 전체가 구동되지 않음
metrics:
  - { label: 순위, value: 15위 / 336명 }
  - { label: 무기, value: 9종 }
  - { label: 코드, value: 약 6,400줄 }
media:
  - { path: files/images/leaderboard.png, caption: "리더보드 (team_뉴비 #15)", cover: true }
  - { path: files/images/submission.png, caption: "제출 내역 (기획서 5/26, 웹 링크·시연영상 6/8)" }
links:
  - { label: 게임 플레이, url: "https://tovic-chai.github.io/Web_mini_game/" }
  - { label: 대회 페이지, url: "https://daker.ai/public/hackathons/monthly-hackathon-web-minigame-challenge" }
  - { label: GitHub 코드, url: "https://github.com/Tovic-Chai/Web_mini_game" }
play: { url: "https://tovic-chai.github.io/Web_mini_game/", ratio: "3/2", size: 960x640, note: "WASD·방향키 이동, Shift 저속 이동, Q/E/C 스킬. 키보드 필요 (PC 권장)" }
notes: 아트(픽셀아트 스프라이트 60장 이상)는 팀원 담당
source: { type: notion, ref: "Notion POTOLIO > Side project", imported_at: 2026-12-05 }
updated: 2026-12-22
---

## 게임 소개

방향키로 움직이며 쏟아지는 탄막을 피하고 살아남는 우주 배경의 탄막 서바이벌 웹 게임. 기본 공격은 자동으로 나가고, 레벨업할 때마다 강화 카드를 골라 빌드를 만든다. 미니보스를 잡으면 그 보스의 스킬을 흡수해 쓸 수 있다.

| 항목 | 내용 |
| --- | --- |
| 조작 | WASD/방향키 이동, Shift 저속 이동(정밀 회피), Q/E/C 흡수 스킬 |
| 무기 9종 | 파이어볼, 얼음, 번개, 독, 레이저, 블레이드, 궤도, 드론, 패시브 |
| 보스 | 미니보스 3종 + 3페이즈 메인 보스 |
| 흡수 스킬 | 시간 슬로우, 블랙홀, 분신 |
| 아트 (팀원 담당) | 픽셀아트 스프라이트 60장 이상 (플레이어 방향별 걷기, 보스 눈 깜빡임·패턴 등) |

## 기술 스택

- JavaScript (ES 모듈), Phaser 3.80 (Arcade 물리), HTML5 Canvas
- 구조: Boot → Title → Game 씬, Player·Enemy·Boss·EnemyManager·Skill 엔티티, 무기별 클래스 분리, 약 6,400줄
