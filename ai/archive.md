# 이한결 경험 아카이브

> 최종 수정 2026-12-22. 원본은 `content/`, 이 파일은 `npm run data`로 자동 생성

## 이용 규칙

- 기록에 없는 성과·수치·역할·활동을 만들지 않음
- 답변에는 근거 기록의 id와 source_path를 함께 표시
- skills는 사용자가 확인한 역량, ai_generated.inferred_skills는 AI 추론 역량으로 구분

## 프로필

- 이름: 이한결
- 소속: 동국대학교 WISE캠퍼스 컴퓨터공학과 1학년
- 소개: AI 경진대회, 웹 게임 해커톤, 1인 모바일 게임 개발 기록
- 역량 (AI·데이터): Python, pandas, VLM(Qwen3-VL), 규칙 기반 분류, 앙상블·교정기
- 역량 (게임): Unity, C#, UI Toolkit, Live2D, BACKND, JavaScript, Phaser 3
- 역량 (도구): Git, AI 협업(Unity MCP 등)
- 링크: GitHub https://github.com/hangyul5753

## 기록 목록

| ID | 경험 | 카테고리 | 기간 |
| --- | --- | --- | --- |
| `koaltq` | KoAltQ 한국어 웹 대체텍스트 품질 판정 AI | 프로젝트 | 2026.10.14 ~ 11.06 |
| `jaematgo-buildup-2026` | 2026 재맞고 경진대회 빌드업 부문 우수상 | 대회·수상 | 2026.10.12 ~ 11.24 |
| `cheontap` | 천탑: 유니티 모바일 탑 RPG | 프로젝트 | 2026.10.08 ~ 진행 중 |
| `study-2026-2-c-programming` | 컴퓨터 프로그래밍(C) 정리 | 대학 생활·학습 | 2026.09 ~ 12.14 |
| `study-2026-2-english-comm2` | English Communication 2 정리 | 대학 생활·학습 | 2026.09 ~ 12.14 |
| `study-2026-2-physics-ch15-20` | 일반물리학 15~20장 정리 | 대학 생활·학습 | 2026.09 ~ 12.14 |
| `study-2026-2-physics-mech` | 일반물리학 1~7장 정리 | 대학 생활·학습 | 2026.09 ~ 12.14 |
| `study-2026-2-selfdev2` | 자기계발과 미래설계2 정리 | 대학 생활·학습 | 2026.09 ~ 12.14 |
| `study-2026-2-statistics` | 일반통계학 1~6장 정리 | 대학 생활·학습 | 2026.09 ~ 12.14 |
| `study-2026-2-writing2-w1-7` | 의사소통과 글쓰기2 1~7주차 정리 | 대학 생활·학습 | 2026.09 ~ 12.14 |
| `study-2026-2-writing2-w9-14` | 의사소통과 글쓰기2 9~14주차 정리 | 대학 생활·학습 | 2026.09 ~ 12.14 |
| `space-bullet-survival` | 우주 탄막 서바이벌 | 프로젝트 | 2026.05 ~ 06.08 |
| `study-arduino-final` | 컴퓨터공학 입문 기말 정리 | 대학 생활·학습 | 2026.03 |
| `study-english-comm` | English Communication 정리 | 대학 생활·학습 | 2026.03 |
| `study-math-final` | 일반수학 기말 정리 | 대학 생활·학습 | 2026.03 |
| `study-selfdev` | 자기계발과 미래설계 정리 | 대학 생활·학습 | 2026.03 |
| `study-web-final` | 웹프로그래밍 기말 정리 | 대학 생활·학습 | 2026.03 |
| `study-writing1-w1-4` | 의사소통과 글쓰기1 1~4주차 정리 | 대학 생활·학습 | 2026.03 |

## 프로젝트

### KoAltQ 한국어 웹 대체텍스트 품질 판정 AI

- ID: `koaltq`
- 근거 파일: `content/experiences/koaltq/index.md`
- 카테고리: 프로젝트
- 기간: 2026.10.14 ~ 11.06
- 기관·대회: KISTI 2026 DATA·AI 분석 경진대회 (문제해결 부문)
- 팀: D-LAB (3인)
- 역할: EDA(데이터 분석), VLM 후보 모델 조사·선정
- 대표 경험: 예
- 태그: AI, 데이터 분석, 경진대회, 팀 프로젝트, 웹 접근성
- 역량 (사용자 확인): Python, pandas, EDA, VLM, Qwen3-VL, 규칙 기반 분류, 모델 비교·선정
- 무엇을 했는지: 이미지·alt·페이지 문맥으로 웹 대체텍스트를 7가지 유형으로 판정하는 규칙 → VLM 판독 → 교정기 결합 파이프라인 개발
- 왜 했는지: 나갈 대회를 고민하던 중 CEO동아리와 함께할 수 있고, 인공지능을 만드는 방법을 알 수 있을 것 같아 선택
- 직접 한 일:
  - EDA: 7개 라벨 중 4개 희소 라벨 비중이 3.8%임을 확인하고, 이 소수 클래스가 승부처라는 방향 제시
  - EDA: 파일명형·무의미형은 규칙만으로 정밀도 0.9 이상이 나옴을 확인해 규칙/VLM 역할 분리 근거 제시
  - EDA: 링크 썸네일은 이미지를 봐야 판정 가능하다는 점을 확인해 VLM 도입 필요성 제시
  - VLM 후보 5종(Qwen3-VL 8B·2B/4B, HyperCLOVAX-SEED-Vision, VARCO-VISION, Gemma 3) 조사·비교
- 어려웠던 점:
  - 7개 라벨 중 4개 희소 라벨이 전체의 3.8%뿐인 심한 불균형, 평가지표(macro-F1)에서는 각 유형이 1/7 비중
  - 링크 썸네일은 텍스트 문맥만으로 아이콘 그래픽인지 실제 사진인지 구분 불가
  - test 데이터는 train과 사이트 구성이 크게 다름
- 해결한 방법:
  - 확실한 유형(파일명형·무의미형)은 정규식·휴리스틱 규칙으로 바로 판정
  - VLM 3종에 역할 분담 (Qwen 4B 사실 판독, Qwen3-VL 8B 메인 판정, Qwen 27B 희소 라벨 판독)
  - 교정기 6개 확률 평균으로 최종 판정, 확신도가 낮은 사례만 검수자에게 전달
  - StratifiedGroupKFold로 같은 이미지·비슷한 페이지를 한쪽에만 두어 공정하게 검증
- 결과:
  - 평가 리더보드 최종 1위 (33팀 참가), 종합 0.98 = 이진 F1 0.9818 + 7범주 macro-F1 0.9782 (2위 0.9688)
  - 확신도 높은 73.1% 자동 판정 (정확도 94.2%), 나머지 26.9%는 검수자에게 전달
  - 썸네일 사실 판독(Qwen 4B) 정확도 0.942, 무관형 구분(Qwen 27B) 0.51 → 0.82
  - 15종 이상의 구성을 비교해 최종 구성 선택
  - 본선 진출은 못 함. 평가에 창의성 점수가 있었고, 창의성이 낮았던 것이 이유로 보임
  - 이 활동으로 교내 재맞고 경진대회 본선 발표, 우수상 수상
- 느낀 점·배운 점:
  - AI 모델은 종류가 많고, 모델마다 크기·사용량·용도가 다름
  - 모델마다 언어를 받아들이는 방식이 다름
  - 처음 해 본 데이터 분석, EDA를 하면서 여러 장점과 정보를 알게 됨
- 자료:
  - 하이브리드 파이프라인: 규칙 → VLM 판독 → 교정기 결합 (`content/experiences/koaltq/files/images/hybrid-pipeline.png`)
  - 최종 리더보드 (마감일 11/6, D-LAB 1위 · 종합 0.98) (`content/experiences/koaltq/files/images/leaderboard-final.png`)
  - 평가 리더보드 (중간 기준, D-LAB 1위) (`content/experiences/koaltq/files/images/leaderboard.png`)
  - 중간 설계안: 규칙 + LightGBM 특징 모델 + Qwen3-VL-8B 스태킹 (`content/experiences/koaltq/files/images/stacking-draft.png`)
  - 하네스 구조 (`content/experiences/koaltq/files/images/harness.png`)
  - EDA 1: 기본 통계, train/test 비교 (`content/experiences/koaltq/files/code/eda1.py`)
  - EDA 2: 도메인 가설 검증, 이미지 형식·크기 (`content/experiences/koaltq/files/code/eda2.py`)
  - EDA 3: 규칙만으로 예측했을 때 train 성적 (`content/experiences/koaltq/files/code/eda3.py`)
- 관련 기록: `jaematgo-buildup-2026`

<details><summary>상세 기록</summary>

##### 문제 정의

웹 이미지에 이미 쓰인 대체텍스트(alt)가 올바른지 **분류**하는 문제. 시각장애인은 화면낭독기로 alt를 듣고 이미지를 이해하기 때문에 alt 품질이 웹 접근성의 핵심이다.

- **입력:** 이미지(image_file·image_url), alt_text, 주변 글(page_title·heading_path·context_text), 링크 정보(in_link·link_dest)
- **출력:** 7개 유형 중 하나: 적절, 파일명형, 무의미형, 불충분형, 중복형, 장식오용형, 무관형
- **평가:** 7개 유형별 F1의 평균(macro-F1)과 적절/부적절 이진 F1. 데이터가 적은 유형도 1/7 비중이라 희소 라벨을 잘 잡는 것이 관건

<details>
<summary>기초지식: train / test</summary>

- train 데이터는 정답(label)이 붙어 있어서 모델을 학습시키고 점수를 미리 재보는 데 쓴다
- test 데이터는 정답이 숨겨져 있고, 우리가 예측한 정답(label)을 제출하면 대회가 채점한다
- 이 대회는 최종 채점용 데이터가 비공개라서 train을 다시 학습용과 검증용으로 나눠 스스로 채점해야 한다

</details>

##### 접근 방법: 하이브리드 파이프라인

**규칙 → VLM 판독 → 교정기 결합**, 세 단계로 판정

![하이브리드 파이프라인](files/images/hybrid-pipeline.png)

1. **규칙:** 파일명형·무의미형처럼 확실한 경우를 정규식·휴리스틱으로 바로 판정 (정밀도 0.9 이상)
2. **VLM 판독:** 세 VLM이 이미지를 읽고 정보를 숫자(특징)로 변환
3. **교정기 결합:** 모델 6개를 학습해 확률을 평균, 최종 판정. 확신도가 낮은 사례만 검수자에게 넘김

| VLM | 역할 | 성과 |
| --- | --- | --- |
| Qwen 4B | 사실 판독: 링크 썸네일이 사진인지 그래픽인지 판독 | 정확도 0.942 |
| Qwen3-VL 8B | 판정: 가이드라인에 따라 7가지 중 판정과 확률 계산 | 메인 판정 모델 |
| Qwen 27B | 희소 라벨: 무관형·장식오용형 판독 | 무관형 구분 0.51 → 0.82 |

<details>
<summary>방식: 중간 설계안 (규칙 + LightGBM 특징 모델 + Qwen3-VL-8B 스태킹)</summary>

![방식](files/images/stacking-draft.png)

</details>

<details>
<summary>실험 설계 (A~D 비교)</summary>

| 실험 | 방식 | 알고 싶은 것 |
| --- | --- | --- |
| A | 기본 VLM이 직접 7범주 판정 | 기준이 되는 성능 |
| B | VLM + 문맥·규칙 하네스 | 하네스만으로 개선되는가 |
| C | 확정 라벨로 VLM LoRA 학습 | 학습만으로 개선되는가 |
| D | VLM + 하네스 + SLM 교정 | 별도 교정기가 추가 가치를 만드는가 |

공정한 비교를 위한 원칙

- 정답은 전문가 확정 라벨만 사용 (하네스가 고친 예측을 정답으로 쓰지 않음)
- 교정기는 out-of-fold 예측으로 학습 (VLM이 이미 본 데이터의 예측은 분포가 다름)
- 같은 이미지·비슷한 페이지는 한쪽에만: StratifiedGroupKFold로 분할
- 규칙도 정답 데이터로 정밀도를 실측해서 검증

</details>

<details>
<summary>하네스</summary>

하네스(harness)는 모델을 감싸서 일을 시키고 결과를 검사하는 틀. 말에 채우는 마구처럼 모델 자체는 그대로 두고, 바깥에서 입력 정리·프롬프트·출력 형식 검사·재시도·채점을 코드로 자동화한 것.

![하네스](files/images/harness.png)

하네스가 VLM의 판단을 다시 검사하는 6가지 관점

1. 이미지 역할: 정보 전달용·기능성·장식용 중 무엇인가
2. 시각적 일치: alt 내용이 이미지에 실제로 있는가
3. 정보 충족: 이미지가 전달해야 할 핵심 정보가 빠졌는가
4. 문맥 중복: 주변 글이 같은 정보를 이미 설명하는가
5. 링크 목적: alt가 링크의 기능과 목적을 전달하는가
6. 형식적 오류: 파일명이나 의미 없는 일반 표현인가

</details>

##### EDA (담당)

> 🔍 **내가 맡은 일: 데이터를 먼저 뜯어보고 방향을 정했다**
>
> 무작정 큰 AI 모델을 학습시키기 전에 데이터를 먼저 뜯어보았고, 세 가지 결정적인 통찰을 얻었습니다.
>
> 1. **극심한 데이터 불균형:** 전체 7개 라벨 중 4개의 희소 라벨이 차지하는 비중이 고작 3.8%에 불과했습니다. 평가지표에 7범주가 포함되기 때문에, 결국 이 3.8%의 소수 클래스를 얼마나 정확히 잡아내느냐가 1위와 2위를 가르는 핵심 승부처였습니다.
> 2. **선택과 집중의 필요성:** .jpg 같은 확장자가 포함된 '파일명형'이나 공백·특수문자 위주의 '무의미형'은 복잡한 딥러닝 없이 정교한 규칙 기반 필터링만으로도 0.9 이상의 높은 정밀도를 낼 수 있음을 확인했습니다.
> 3. **시각 정보의 필수성:** 예를 들어 링크 썸네일 이미지의 경우, 텍스트 문맥만 봐서는 이게 단순 아이콘 그래픽인지 실제 현장 사진인지 알 수 없어 대체텍스트의 적절성을 판단할 수 없습니다. 따라서 이미지를 직접 보고 해석하는 VLM(Vision-Language Model) 도입이 필수적이라고 결론 내렸습니다.

수치 요약

1. 클래스가 심하게 불균형 (적절 67%, 불충분형 24%, 나머지 5개 합쳐 9%)
2. 파일명형·무의미형은 규칙만으로 정밀도 0.9 이상으로 잡힌다
3. 승부처는 링크 안 썸네일의 중복형과 불충분형 구분. 이미지를 봐야 갈리고, test는 train과 사이트 구성이 크게 다르다

<details>
<summary>데이터셋 구성</summary>

| 위치 | 내용 |
| --- | --- |
| `koaltq_train.zip` | records.jsonl·records.csv 2,400건(라벨 있음), images/ 2,400장, README, 가이드라인 |
| `koaltq_test_public.zip` | records.jsonl·records.csv 600건(라벨 없음), images/ 600장, sample_submission.csv |
| 문서/ | README_학습데이터, README_평가데이터_참가자용, 라벨링-가이드라인-v1.1, 베이스라인_20261013 |
| `경계사례_20261013.md` / `.csv` | 전문가끼리도 판정이 갈린 126건과 그 이유 |
| CHANGELOG, 변경내역_20261007.csv | 라벨 정정 이력 (10/07 36건, 10/13 28건) |
| sample_submission.csv, SHA256SUMS.txt | 제출 예시(전부 "적절"), 파일 검증용 해시 |

</details>

###### EDA 코드

대회 데이터는 저장소에 포함하지 않았어요. `data_261014.zip`을 풀고, 안의 `koaltq_train.zip`과 `koaltq_test_public.zip`도 같은 폴더에 풀어 둔 뒤 실행합니다. 필요 패키지: pandas, pillow

```bash
python files/code/eda1.py "<공개_데이터셋_20260917 폴더 경로>"   # 기본 통계, train/test 비교 (tr.pkl, te.pkl 저장)
python files/code/eda2.py "<같은 경로>"                          # 도메인 가설 검증, 이미지 형식·크기
python files/code/eda3.py "<같은 경로>"                          # 규칙만으로 예측했을 때 train 성적
```

- [`eda/eda1.py`](files/code/eda1.py)
- [`eda/eda2.py`](files/code/eda2.py)
- [`eda/eda3.py`](files/code/eda3.py)

##### VLM 후보 모델 비교 (담당)

| 모델 | 크기 | 라이선스 | 강점 | 약점 | 역할 |
| --- | --- | --- | --- | --- | --- |
| Qwen3-VL-8B-Instruct | 8.8B | Apache 2.0 | OCR 32개 언어, 문서·레이아웃 이해, 생태계(LoRA 도구) 풍부 | 한국어 특화는 아님 | 메인 후보, 제로샷 베이스라인 + 파인튜닝 |
| Qwen3-VL 2B / 4B | 2~4B | Apache 2.0 | 빠르고 무료 GPU로도 파인튜닝 가능 | 어려운 클래스에서 성능 한계 | 빠른 실험용 |
| HyperCLOVAX-SEED-Vision-Instruct-3B (네이버) | 3.7B | 자체 라이선스 (조건 확인 필요) | 한국어 최적화, 차트·다이어그램 해석 | 생태계가 작음 | 한국어 비교군 |
| VARCO-VISION (NC) | 14B (1.7B 버전도 있음) | 확인 필요 | 한국어-영어 이중언어, OCR 지원 | 14B는 파인튜닝에 큰 GPU 필요 | 한국어 비교군 |
| Gemma 3 4B / 12B (Google) | 4~12B | Gemma 라이선스 | 다국어 성능 안정적 | OCR은 Qwen보다 약한 편 | 보조 비교군 |

<details>
<summary>Qwen3-VL-8B-Instruct 상세</summary>

| 항목 | 내용 |
| --- | --- |
| 공개 | 2025-10-15, Qwen(알리바바) |
| 크기 | 약 8.77B (dense). 같은 계열에 2B·4B·8B·32B dense와 30B-A3B·235B-A22B MoE가 있음 |
| 라이선스 | Apache 2.0 (코드·가중치 모두, 상업적 사용 허용) |
| 입력 / 출력 | 이미지·영상 + 텍스트 → 텍스트 |
| 컨텍스트 | 기본 256K 토큰, 1M까지 확장 가능 |
| 구조적 특징 | 비전 특징을 여러 층에서 섞는 DeepStack, 영상 타임스탬프 정렬 |
| OCR | 32개 언어 OCR, 문서 레이아웃 분석 |
| 벤치마크 | DocVQA 96.1, MMMU 69.6 |
| Instruct vs Thinking | Instruct는 바로 답하고, Thinking은 생각 과정을 길게 쓴 뒤 답함. 분류에는 빠르고 형식이 안정적인 Instruct가 맞음 |
| 권장 샘플링 (Instruct) | temperature 0.7, top_p 0.8, top_k 20, presence penalty 1.5. 단, 라벨 하나를 뽑는 작업은 temperature 0(greedy)이 재현성에 좋음 |
| 파인튜닝 도구 | Unsloth가 8B용 무료 Colab 노트북(SFT, GRPO)을 제공. NVIDIA NeMo도 8B 파인튜닝 지원 |

</details>

<details>
<summary>Qwen3-VL 2B / 4B 상세</summary>

| 항목 | 4B | 2B |
| --- | --- | --- |
| 공개 | 2025-10-15 | 2025-10-22 |
| 크기 | 4B dense | 약 2B dense |
| 라이선스 | Apache 2.0, 상업 사용 허용 | Apache 2.0 |
| 컨텍스트 | 256K | 256K |
| 성능 | DocVQA 95.3, MMMU 67.4 (8B: 96.1 / 69.6) | 출처에 수치 없음 |
| 장점 | 글자 읽기 성능이 8B와 거의 같고 절반 크기 | 가장 빠름, 프롬프트 실험용 |
| 약점 | 추론·판단력(MMMU)은 8B보다 조금 낮음 | 불충분형처럼 판단이 필요한 클래스에서 한계 예상 |
| GPU (대략치) | 4비트 QLoRA 학습 약 10~12GB, 무료 Colab T4 가능 | 추론 4~6GB |

</details>

<details>
<summary>HyperCLOVAX-SEED-Vision-Instruct (네이버) 상세</summary>

| 항목 | 내용 |
| --- | --- |
| 공개 | 2025-04-22 |
| 구조 | LLaVA 기반. LLM 3.2B + SigLIP 비전 인코더 0.43B, C-Abstractor 커넥터(AnyRes) |
| 이미지 입력 | 그리드당 378×378px, 최대 9그리드(총 약 129만 픽셀) |
| 컨텍스트 | 16K (모델 카드 기준) |
| 학습 | HyperCLOVAX-SEED-Text-Base-3B에서 SFT + GRPO 기반 RLHF, 비전용 V-RLHF |
| 한국어 성능 | KoNet 69.2 (Qwen2.5-VL-3B 58.3, Gemma-3-4B 25.0). 단 Korean VisIT-Bench는 37.0으로 Qwen2.5-VL-3B(81.5)보다 낮음 |
| 영어 성능 | MMBench 81.8, TextVQA 79.2 (Qwen2.5-VL-3B 84.3 / 79.6) |
| 라이선스 | HyperCLOVA X SEED 라이선스. 사용 허용, 월 사용자 1,000만 명 초과 시 별도 허가, 파생 모델 배포 시 "HyperCLOVA X" 표기 |
| 실행 | trust_remote_code=True 필요, vLLM·SGLang 지원. einops, timm, av, decord 설치 |

</details>

<details>
<summary>VARCO-VISION (NC) 상세</summary>

| 항목 | 1.7B | 14B |
| --- | --- | --- |
| 공개 | 2025-07-28 (8/22 체크포인트 갱신) | 2025-07-16 (7/18 갱신) |
| 구조 | SigLIP2(so400m, 384px) + Qwen3-1.7B, LLaVA-OneVision 방식 | SigLIP2 + Qwen3-14B |
| 라이선스 | CC-BY-NC-4.0 (비상업만) | CC-BY-NC-4.0 |
| 언어 | 한국어, 영어 | 한국어, 영어 |
| 한국어 성능 | 평균 65.4 (K-MMBench 77.9, K-SEED 70.7, K-MMStar 40.8). InternVL3-2B·Ovis2-2B보다 높음 | 평균 80.7 (K-MMBench 87.7, K-SEED 77.2). Qwen2.5-VL-7B(77.2), InternVL3-14B(80.2)보다 높음 |
| OCR | 평균 88.6 (PaddleOCR 85.7보다 높음), 글자 위치(박스)까지 반환 | 같은 OCR 기능 |
| 기타 | 여러 이미지 동시 입력 | vLLM·SGLang으로 서빙 가능 |
| 실행 | transformers 4.53.1 이상 권장 | image-text-to-text 파이프라인 |

</details>

<details>
<summary>Gemma 3 4B / 12B (Google) 상세</summary>

| 항목 | 내용 |
| --- | --- |
| 공개 | 2025-03-12 |
| 크기 | 1B(텍스트 전용) · 4B · 12B · 27B. 이미지는 4B 이상만 |
| 비전 인코더 | SigLIP. 이미지를 정사각형 896×896으로 맞춤, 필요하면 pan&scan으로 잘라서 봄 |
| 컨텍스트 | 128K (4B 이상) |
| 언어 | 140개 이상 |
| 라이선스 | Gemma 라이선스. 연구·상업 사용 허용, 금지 용도 정책 있음 |
| 성능 | 4B: MMMU 약 49%. 네이버 비교표에서 Gemma-3-4B는 KoNet 25.0, TextVQA 58.9로 같은 체급 중 낮은 편 |
| 실행 | transformers 기본 지원(Gemma3ForConditionalGeneration), bf16 권장, GGUF·mlx 있음 |

</details>

##### 시스템화 설계

<details>
<summary>1. 시스템 아키텍처 (파이프라인 구성)</summary>

1. **수집 및 파싱 모듈 (Crawler / Parser):** Playwright, Selenium, BeautifulSoup 등으로 대상 웹페이지에서 `<img>` 태그, alt 속성, 주변 DOM 문맥 텍스트를 추출
2. **1단계 고속 규칙 필터 (Rule Engine):** Python/Rust 기반 정규식·휴리스틱으로 파일명형·무의미형 등 명확한 오류를 즉시 걸러내 GPU 연산 비용 절감
3. **2단계 VLM 추론 워커 (Inference Server):** Qwen 4B, Qwen3-VL 8B, Qwen 27B를 vLLM·Triton Inference Server에 띄워 비동기·배치로 특징값 추출. 1단계와 8B의 확신도가 낮을 때만 27B를 호출하는 **캐스케이딩 라우팅**으로 응답 속도와 서버 비용 절감
4. **3단계 교정기 앙상블 및 임계값 분기 (Calibrator & Router):** 6개 교정기로 최종 확률을 산출, 확신도 높은 73.1%는 자동 확정하고 나머지 26.9%만 검수자 대시보드(Human-in-the-Loop)로 전달
5. **출력 및 인터페이스:** FastAPI로 REST API를 구축하거나, CI/CD에 끼워 넣는 웹 접근성 자동 점검 CLI로 배포

| 비교 항목 | BeautifulSoup | Selenium | Playwright |
| --- | --- | --- | --- |
| 주요 역할 | HTML/XML 데이터 추출(파싱) | 브라우저 원격 제어 및 자동화 | 최신 고속 브라우저 제어 및 자동화 |
| 자바스크립트(동적 웹) 처리 | 불가능 (정적 HTML만 분석) | 가능 (실제 브라우저 렌더링) | 가능 (실제 브라우저 렌더링) |
| 실행 속도 | 매우 빠름 (브라우저 미사용) | 느림 (WebDriver 통신 오버헤드) | 빠름 (WebSocket 기반 직접 통신) |
| 안정성 (대기 처리) | 해당 없음 | 수동 대기 설정 필요 | 자동 대기(Auto-wait) 기본 내장 |
| 리소스 사용량 | 매우 적음 | 높음 | 보통 (경량 컨텍스트 격리 지원) |
| 특화 기능 | 직관적인 문법, 가벼운 구조 | 방대한 레거시 자료, 구형 브라우저 지원 | 네트워크 가로채기, Codegen, 다중 탭 제어 |
| 추천 상황 | 단순 정적 페이지 대량 수집 | 레거시 프로젝트 유지보수 | 동적 웹(SPA), 로그인/클릭 자동화, 신규 프로젝트 |

</details>

<details>
<summary>2. 시스템화할 때 해결해야 할 핵심 과제</summary>

- **모델 경량화 및 병렬 처리:** VLM 3종과 교정기 6개를 순차 실행하면 지연 시간이 길어짐. 4B/8B/27B 병렬 호출, FP8/INT4 양자화, 지식 증류가 필요
- **큐 기반 비동기 아키텍처:** 웹페이지 하나에도 이미지가 수십 개이므로 Celery·Redis·Kafka 같은 메시지 큐로 요청을 분산 처리
- **재현성 및 버전 관리:** Docker 컨테이너화와 함께 모델 가중치, 규칙 버전, 임계값 설정을 MLOps 파이프라인으로 고정

</details>

<details>
<summary>용어 정리</summary>

- **캐스케이딩 라우팅(Cascade Routing):** 비용을 줄이면서 답변 품질을 유지하기 위해 모델 선택(Routing)과 순차적 호출(Cascading)을 결합한 추론 최적화 기법
- **검수자 대시보드(Human-in-the-Loop):** AI의 결과나 예측을 사람이 직관적으로 검토·승인·수정할 수 있게 만든 전용 UI이자 운영 시스템
- **양자화(Quantization):** 모델 가중치와 활성화 값의 정밀도(비트 수)를 낮춰 용량과 VRAM 사용량을 줄이고 추론 속도를 높이는 경량화 기술
- **MLOps:** 머신러닝 모델의 개발부터 배포, 운영, 모니터링, 재학습까지의 생명주기를 자동화하고 안정적으로 관리하는 방법론

</details>

##### 팀 운영과 AI 활용 원칙

- 3주 일정을 다섯 단계로 운영: 데이터·기준선(10/14) → 오류 패턴 분석(10/18) → 하네스 실험(10/22) → SLM·LoRA 실험(10/27) → 검증·제출(11/2~11/6)
- 역할 분담: 공통 기반·모델 학습(데이터 로딩, VLM 추론, 학습 환경), 문맥 담당, 규칙 담당, 분석 담당이 각자 실험 질문 하나씩을 맡아 같은 검증 데이터의 점수로 답함
- AI를 쓰는 7가지 역량: 목적 유지, 판단 검토, 개선 기준, 오류 검증, 모르는 것 탐색, 질문 설계, 주도권. "AI를 잘 조종하는 사람이 아니라, AI를 쓰면서도 스스로 판단하는 사람"

</details>

### 천탑: 유니티 모바일 탑 RPG

- ID: `cheontap`
- 근거 파일: `content/experiences/cheontap/index.md`
- 카테고리: 프로젝트
- 기간: 2026.10.08 ~ 진행 중
- 팀: 1인 개발
- 역할: 기획, 클라이언트·서버 연동, 밸런스, 최적화, 아트 파이프라인
- 대표 경험: 예
- 태그: 게임 개발, 1인 개발, 모바일, Unity, 사이드 프로젝트
- 역량 (사용자 확인): Unity, C#, UI Toolkit, Live2D, BACKND, 자동 테스트, 성능 최적화, 밸런스 설계
- 무엇을 했는지: 캐릭터를 모아 파티를 꾸리고, 자동 전투로 1000층 탑을 오르는 모바일 수집형 RPG를 기획부터 개발·서버·밸런스·최적화까지 혼자 개발
- 왜 했는지: 게임을 만들고 싶다는 생각이 있던 중, 10분 미니게임 만들기를 계기로 한 번쯤은 혼자 만들어 보고 싶어 시작
- 직접 한 일:
  - 탑 20구역 × 250층, 몬스터 423종, 캐릭터 100명·스킬 100개, 장비 322종 콘텐츠 구성
  - 뒤끝(BACKND) 서버 연동 (로그인·서버 저장·결제 영수증 검증·순위표·길드·운영 우편 등)
  - Unity 없이 도는 C# 게임 로직 분리와 자동 테스트 606개 작성
  - 무과금 100계정 장기 플레이 밸런스 시뮬레이터 제작
  - Unity MCP로 AI와 에디터를 연결해 개발·점검 자동화
- 어려웠던 점:
  - 큰 계정의 저장이 화면 스레드에서 처리되어 전투가 끝날 때마다 화면 멈칫
  - 저장 실패 후 서버 저장이 조용히 영구 중단되는 버그
  - 400~500층 구간이 14.6일로 가장 길고 700~800층은 6.8일로 짧은 난이도 불균형
  - 그림·글꼴·라이브 동작 데이터 증가로 APK 108MB
  - 기기 값·저장 파일·시계 조작 가능성
- 결과:
  - 화면 스레드 저장 시간 22ms → 5.9ms (73% 감소)
  - 구간별 소요일 6.8~14.6일 → 9.9~12.1일, 1000층 도달 평균 약 86일(목표치)
  - 암살자 전투력 표시 차이 37% → 15%, 근접 순위 상관 0.60 → 0.76
  - APK 108MB(v1.01.08) → 64.6MB(v1.01.27)
  - v1.01.27, 테스트 606개 통과, 구글 플레이 등록 준비 중
- 느낀 점·배운 점:
  - 게임을 만드는 과정은 생각보다 어렵고, 여러 언어와 프로그램이 필요함
  - 서버 배포는 선택할 것이 많고 과정이 복잡함
  - 뒤끝 SDK는 화면 스레드에서만 부를 수 있음
  - 열쇠가 앱 안에 있어 클라이언트 보안은 완전한 방어가 아님 → 결제는 서버 영수증 검증, 핵심 계산은 서버로 옮길 수 있게 로직 분리
- 문제-해결-결과 사례:
  - 전투가 끝날 때마다 화면이 멈칫하던 저장 | 문제: 큰 계정(캐릭터 84·장비 131, 저장 125KB)은 저장 한 번에 데이터 정리·직렬화·서명·파일 쓰기를 모두 화면 스레드에서 해서, 휴대폰에서 전투가 끝날 때마다 멈칫함 | 해결: 진행을 저장 데이터로 바꾸는 것만 화면 스레드에서 하고, 직렬화·서명·파일 쓰기는 백그라운드에서 순서대로 처리. 먼저 부른 저장이 나중 것을 덮지 않게 줄 세우고, 앱이 내려갈 때는 최대 3초 대기 | 결과: 화면 스레드 저장 시간 22ms → 5.9ms (73% 감소), 5번 연속 저장에도 마지막 값과 서명 정상
  - 서버 저장이 조용히 영구 중단되던 버그 | 문제: 두 기기 충돌을 막는 저장 번호를 올린 뒤 저장이 실패하면, 다음 저장부터 계속 "다른 기기가 먼저 저장"으로 막힘. 저장이 겹치면 한 번이 날아감 | 해결: 실패 시 저장 번호 되돌리기, 재시도, 충돌 시 로그인으로 보내 서버 진행으로 다시 시작. 저장을 한 줄로 세우고, 저장 번호 규칙을 떼어 테스트 8개 추가 | 결과: 배운 점: 뒤끝 SDK는 화면 스레드에서만 부를 수 있음
  - 데이터로 맞춘 난이도와 전투력 (시뮬레이터) | 문제: 400~500층이 14.6일로 가장 길고 700~800층은 6.8일로 짧아, 중반에 벽이 있고 끝이 오히려 쉬움. 암살자 전투력이 실제 세기가 같은 검사보다 37% 높게 표시됨 | 해결: 무과금 100계정이 하루 4시간씩 플레이하는 장기 시뮬레이터와, 캐릭터 100명의 전투력과 실제 승률을 비교하는 점검 모드 제작. 층별 적 배율표와 근접 전투력 공식(공격 × 6.7 + 생존 × 1.9) 재설정 | 결과: 구간별 소요일 6.8~14.6일 → 9.9~12.1일, 1000층 도달 평균 약 86일(목표치). 암살자 전투력 차이 37% → 15%, 근접 순위 상관 0.60 → 0.76
  - 앱 용량 최적화 | 문제: 그림·글꼴·라이브 동작 데이터가 쌓이면서 앱이 커짐 | 해결: 빌드 보고서로 큰 파일을 찾아 하나씩 줄임. ASTC 텍스처 압축(44MB 절감), 글꼴 10.4MB → 5.0MB, 라이브 동작 키 줄이기(4,276 → 1,608개), 안 쓰는 리그·셰이더·예전 그림 정리, 안드로이드 코드 걷어내기 수준 상향 | 결과: APK 108MB(v1.01.08) → 64.6MB(v1.01.27). 안 보이는 장비 카드 반짝임 멈춤으로 프레임 비용 8.6ms → 0.9ms
  - 부정행위 방지 | 문제: 기기 안 값과 저장 파일을 고치거나 기기 시계를 돌려 보상을 받는 조작 가능성 | 해결: 재화 메모리 보호, 저장 파일 HMAC-SHA256 서명(계정 ID 포함), 서버 시간 기준 게임 시계로 속도 조작·시계 되돌리기 감지, 비정상 값 검사. 기록은 서버로 보내 순위표 제외·제재에 사용 | 결과: 한계 인식: 열쇠가 앱 안에 있어 완전한 방어는 아님 → 결제는 서버 영수증 검증, 핵심 계산은 서버로 옮길 수 있게 게임 로직을 Unity 없는 C#으로 분리
- 추가 기억: 저장소는 비공개 (요청 시 코드 일부 시연 가능). 스크린샷·플레이 영상은 아직 없음

<details><summary>상세 기록</summary>

##### 규모

| 항목 | 내용 |
| --- | --- |
| 콘텐츠 | 탑 20구역 × 250층, 몬스터 423종(모두 한 구역 전용), 캐릭터 100명·스킬 100개, 장비 322종 |
| 시스템 | 실시간 자동 전투, 파티 편성, 뽑기·천장·조각 교환, 강화·돌파·세트 장비, 재능, 도감, 결투장, 리그 9단계, 길드·길드 보스, 시즌 패스, 방치 보상, 튜토리얼 |
| 서버 (뒤끝) | 게스트 로그인·계정 연결, 서버 저장·서버 시간, 결제 영수증 검증, 쿠폰, 순위표·결투장, 길드, 공지·운영 우편·강제 업데이트, 신고·제재, 계정 삭제(회원 탈퇴) |
| 출시 준비 | 확률 공개, 약관·개인정보 동의, 청약철회, 15세 이상 등급, 닉네임 금지어, 분석 이벤트 |
| 품질 | 자동 테스트 606개, 화면 13곳·글자 1,874개 전체 점검 |

##### 기술 스택

- **클라이언트:** Unity, C#, UI Toolkit, Unity 2D Animation, Live2D Cubism SDK, Unity IAP 5.5.1
- **서버:** 뒤끝(BACKND)
- **테스트·도구:** Unity 없이 도는 C# 게임 로직 + 자동 테스트, 밸런스 시뮬레이터(100계정 장기 플레이, 전투력 점검 모드)
- **아트 파이프라인:** AI 그림 생성 프롬프트 관리, Python 도구(배경 제거, 부위별 레이어 분리, 카드 테두리 마감), Tripo(3D 모델)
- **AI 협업:** Unity MCP로 AI와 에디터를 연결해 개발·점검 자동화

##### 남은 일

- 구글 플레이 등록 후 실제 결제 테스트
- 적 그림 (1~4구역부터)
- 두 번째 계정으로 길드·계정 삭제 시험
- 거래소 출시 때 잠금
- 3D 모델 (종강 후)
- 스크린샷 · 플레이 영상 추가

</details>

### 우주 탄막 서바이벌

- ID: `space-bullet-survival`
- 근거 파일: `content/experiences/space-bullet-survival/index.md`
- 카테고리: 프로젝트
- 기간: 2026.05 ~ 06.08
- 기관·대회: DAKER 월간 해커톤 웹 미니게임 챌린지 (교외)
- 팀: team_뉴비 (2인)
- 역할: 게임 코드 전체 구현 (게임 로직, 무기·보스·스킬 시스템, 씬·UI). 팀원은 캐릭터·보스 스프라이트 제작 담당
- 대표 경험: 예
- 태그: 게임 개발, 해커톤, 웹 게임, 팀 프로젝트, 경진대회
- 역량 (사용자 확인): JavaScript, Phaser 3, HTML5 Canvas, 게임 로직 설계
- 무엇을 했는지: Phaser 3 기반 우주 배경 탄막 서바이벌 웹 게임을 2인 팀으로 개발, 게임 코드 전체 담당
- 왜 했는지: 게임에 관심이 많아 게임 개발을 고민하던 중, 디벨로퍼 동아리에서 선배와 함께 게임 해커톤에 나가 보라는 말을 듣고 찾아보다가 선택
- 직접 한 일:
  - 씬 구성: Boot(에셋 로딩) → Title(조작·설명) → Game
  - 플레이어 이동·저속 회피, 자동 공격, 레벨업 강화 카드 선택
  - 무기 9종을 무기별 클래스로 나눠 구현
  - 적 생성·관리(EnemyManager), 미니보스 3종과 3페이즈 메인 보스의 탄막 패턴 (Boss.js 약 1,500줄)
  - 미니보스 처치 시 스킬 흡수 시스템 (시간 슬로우·블랙홀·분신)
  - 팀원이 만든 방향별 걷기·눈 깜빡임 등 스프라이트를 애니메이션으로 연결
- 어려웠던 점:
  - 게임 밸런스 잡기
  - 생각보다 많은 아이디어가 필요함
  - 코드가 마음대로 되지 않고, 모르는 코드가 많았음
- 해결한 방법:
  - 무기·몬스터·보스 아이디어를 내며 구성
  - 모르는 코드는 찾아보면서 구현
  - 모르는 코드와 궁금한 점은 팀원에게 물어보며 진행
- 결과:
  - 15위 (총 336명 참가: 팀 50팀·111명, 개인 225명)
  - 약 6,400줄의 JavaScript 코드
- 느낀 점·배운 점:
  - 게임에는 많은 무기와 몬스터, 보스가 필요함
  - 코드는 한 군데만 틀려도 전체가 구동되지 않음
- 추가 기억: 아트(픽셀아트 스프라이트 60장 이상)는 팀원 담당
- 자료:
  - 리더보드 (team_뉴비 #15) (`content/experiences/space-bullet-survival/files/images/leaderboard.png`)
  - 제출 내역 (기획서 5/26, 웹 링크·시연영상 6/8) (`content/experiences/space-bullet-survival/files/images/submission.png`)
- 링크:
  - 게임 플레이: https://tovic-chai.github.io/Web_mini_game/
  - 대회 페이지: https://daker.ai/public/hackathons/monthly-hackathon-web-minigame-challenge
  - GitHub 코드: https://github.com/Tovic-Chai/Web_mini_game

<details><summary>상세 기록</summary>

##### 게임 소개

방향키로 움직이며 쏟아지는 탄막을 피하고 살아남는 우주 배경의 탄막 서바이벌 웹 게임. 기본 공격은 자동으로 나가고, 레벨업할 때마다 강화 카드를 골라 빌드를 만든다. 미니보스를 잡으면 그 보스의 스킬을 흡수해 쓸 수 있다.

| 항목 | 내용 |
| --- | --- |
| 조작 | WASD/방향키 이동, Shift 저속 이동(정밀 회피), Q/E/C 흡수 스킬 |
| 무기 9종 | 파이어볼, 얼음, 번개, 독, 레이저, 블레이드, 궤도, 드론, 패시브 |
| 보스 | 미니보스 3종 + 3페이즈 메인 보스 |
| 흡수 스킬 | 시간 슬로우, 블랙홀, 분신 |
| 아트 (팀원 담당) | 픽셀아트 스프라이트 60장 이상 (플레이어 방향별 걷기, 보스 눈 깜빡임·패턴 등) |

##### 기술 스택

- JavaScript (ES 모듈), Phaser 3.80 (Arcade 물리), HTML5 Canvas
- 구조: Boot → Title → Game 씬, Player·Enemy·Boss·EnemyManager·Skill 엔티티, 무기별 클래스 분리, 약 6,400줄

</details>

## 대회·수상

### 2026 재맞고 경진대회 빌드업 부문 우수상

- ID: `jaematgo-buildup-2026`
- 근거 파일: `content/experiences/jaematgo-buildup-2026/index.md`
- 카테고리: 대회·수상
- 기간: 2026.10.12 ~ 11.24
- 기관·대회: 동국대학교 WISE캠퍼스 대학일자리플러스센터 (고용노동부 지원)
- 역할: 본선 발표
- 대표 경험: 예
- 태그: 수상, 교내 대회, 발표
- 역량 (사용자 확인): 발표, 경력개발 로드맵
- 무엇을 했는지: 2026학년도 재맞고 경력개발로드맵 & IAP 우수활동 경진대회 빌드업 부문(1·2학년)에서 KoAltQ 활동으로 본선 발표, 우수상 수상
- 왜 했는지: CEO동아리 활동의 필수 참여 대회여서 신청
- 직접 한 일:
  - 경력개발로드맵 작성 후 수립한 활동(KoAltQ 경진대회) 실행 및 참여수기 제출
  - 본선 발표: 이미지와 문맥으로 판정하는 한국어 웹 대체텍스트 품질 AI
- 어려웠던 점:
  - 나간 경진대회 외의 경험도 설명하는 발표였는데, 준비를 많이 못 한 점이 아쉬움
  - 많이 떨려 내용을 다 전달하지 못한 점이 아쉬움
- 결과:
  - 우수상 (부문별 6명 시상 중 대상 1, 최우수상 2, 우수상 3)
- 추가 기억: 일정: 참여수기 접수 2026.10.12 ~ 11.06, 본선 진출자 공지 11.16, 본선 발표회·시상식 11.24
- 자료:
  - 대회 포스터 (`content/experiences/jaematgo-buildup-2026/files/poster.png`)
  - 본선 발표 자료 (PPTX, 7장) (`content/experiences/jaematgo-buildup-2026/files/buildup-final-presentation.pptx`)
- 관련 기록: `koaltq`

<details><summary>상세 기록</summary>

##### 발표 내용

본선 발표 제목: **이미지와 문맥으로 판정하는 한국어 웹 대체텍스트 품질 AI** (팀 D-LAB · 발표 이한결, 컴퓨터공학과 1학년)

1. **대회 소개:** KISTI 2026 DATA·AI 분석 경진대회 문제해결 부문에 3인 팀으로 참가. 웹 이미지의 대체텍스트(alt)가 적절한지, 어떤 유형으로 부적절한지 7가지로 판정하는 AI에 도전. 시각장애인은 화면낭독기로 alt를 듣고 이미지를 이해하기 때문에 중요한 문제
2. **데이터 분석(EDA):** 7개 중 4개 라벨이 데이터의 3.8%뿐이라 희소 라벨이 핵심. 파일명형·무의미형은 간단한 규칙으로 정밀도 0.9 이상. 링크 썸네일은 이미지를 봐야 판정 가능
3. **VLM 모델:** Qwen 4B(썸네일 사실 판독, 정확도 0.942), Qwen3-VL 8B(7가지 판정과 확률), Qwen 27B(무관형·장식오용형 판독, 무관형 구분 0.51 → 0.82)로 역할 분담
4. **모델 구조:** 규칙 → VLM 판독 → 교정기 6개 결합의 세 단계. 15종 이상의 실험을 비교해 최종 구성 선택
5. **결과:** 평가 리더보드 최종 1위 (종합 0.98, 33팀). 웹페이지 점검 도구로 확장, 확신 높은 73.1%는 자동 판정(정확도 94.2%), 누구나 재현 가능하게 정리

관련 프로젝트: [KoAltQ 한국어 웹 대체텍스트 품질 판정 AI](../koaltq/)

</details>

## 대학 생활·학습

### 컴퓨터 프로그래밍(C) 정리

- ID: `study-2026-2-c-programming`
- 근거 파일: `content/experiences/study-2026-2-c-programming/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.09 ~ 12.14
- 태그: 공부 정리, 컴퓨터 프로그래밍(C)
- 무엇을 했는지: C언어 컴퓨터 프로그래밍 강의(3장 구성요소, 4장 자료형, 5장 연산자, 6장 조건문, 7장 반복문, 8~9장 함수와 변수, 10장 배열, 11장 포인터, 문자열, 진법변환)를 장별로 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/2026-2/c-programming.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 3장 C 프로그램 구성요소
- 4장 변수와 자료형
- 5장 수식과 연산자
- 6장 조건문
- 7장 반복문
- 8~9장 함수와 변수
- 10장 배열
- 11장 포인터
- 문자열
- 진법 변환
- 자가점검 15문항
- 연습문제 32문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/2026-2/c-programming.html)에서.

</details>

### English Communication 2 정리

- ID: `study-2026-2-english-comm2`
- 근거 파일: `content/experiences/study-2026-2-english-comm2/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.09 ~ 12.14
- 태그: 공부 정리, English Communication 2
- 무엇을 했는지: English Communication 2 교재 Essential English Conversation Skills 02 Unit 1~10(Be·Do 동사, 현재진행과 현재, 과거 규칙·불규칙 동사, be going to와 will 미래)을 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/2026-2/english-comm2.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 시제 한눈에
- Unit 1 Review: Be동사와 Do동사
- Unit 2–3 What are you doing?: 현재진행 vs 현재
- Unit 4–5 과거: Were you a student? / What did you do last month?
- Unit 6 Review: 현재·현재진행·과거 섞기
- Unit 7 What are you going to do tomorrow?: be going to
- Unit 8 What will you do?: will
- Unit 9 be going to + will 함께 쓰기
- Unit 10 Review: 네 시제 모두
- 대화 모델 (말하기 평가용)
- 자가점검 15문항
- 연습문제 24문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/2026-2/english-comm2.html)에서.

</details>

### 일반물리학 15~20장 정리

- ID: `study-2026-2-physics-ch15-20`
- 근거 파일: `content/experiences/study-2026-2-physics-ch15-20/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.09 ~ 12.14
- 태그: 공부 정리, 일반물리학
- 무엇을 했는지: 일반물리학 15~20장(전기력과 전기장, 전기에너지와 전기용량, 전류와 저항, 직류 회로, 자기, 유도 전압과 인덕턴스)을 장별로 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/2026-2/physics-ch15-20.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 교수님 지정 값
- 15장 전기력과 전기장
- 16장 전기에너지와 전기용량
- 17장 전류와 전기 저항
- 18장 직류 회로
- 19장 자기
- 20장 유도 전압과 인덕턴스
- 자가점검 18문항
- 연습문제 30문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/2026-2/physics-ch15-20.html)에서.

</details>

### 일반물리학 1~7장 정리

- ID: `study-2026-2-physics-mech`
- 근거 파일: `content/experiences/study-2026-2-physics-mech/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.09 ~ 12.14
- 태그: 공부 정리, 일반물리학
- 무엇을 했는지: 일반물리학 1장~7장(단위와 벡터, 일차원·이차원 운동, 뉴턴의 운동법칙, 에너지, 운동량과 충돌, 회전 운동과 중력)을 장별로 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/2026-2/physics-mech.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 교수님 지정 값
- 1장 단위, 삼각함수, 벡터
- 2장 일차원 운동
- 3장 이차원 운동
- 4장 뉴턴의 운동법칙
- 5장 에너지
- 6장 운동량, 충격량, 충돌
- 7장 회전 운동과 중력
- 자가점검 15문항
- 연습문제 27문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/2026-2/physics-mech.html)에서.

</details>

### 자기계발과 미래설계2 정리

- ID: `study-2026-2-selfdev2`
- 근거 파일: `content/experiences/study-2026-2-selfdev2/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.09 ~ 12.14
- 태그: 공부 정리, 자기계발과 미래설계2
- 무엇을 했는지: 자기계발과 미래설계2 학습자료 1~6(문제해결과 역량개발, 문제해결 과정과 로직 트리, 비판적 사고와 논증, 창의적 사고 기법, 의사소통과 갈등관리, 협력)을 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/2026-2/selfdev2.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 1. 문제해결과 역량개발
- 2. 문제해결의 과정과 절차
- 3. 비판적 사고
- 4. 창의적 사고
- 5. 의사소통의 이해
- 6. 협력
- 자가점검 14문항
- 연습문제 22문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/2026-2/selfdev2.html)에서.

</details>

### 일반통계학 1~6장 정리

- ID: `study-2026-2-statistics`
- 근거 파일: `content/experiences/study-2026-2-statistics/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.09 ~ 12.14
- 태그: 공부 정리, 일반통계학
- 무엇을 했는지: 일반통계학 1장~6장(통계학의 개념, 자료의 척도와 요약, 대표값과 산포도, 상관과 회귀, 확률과 확률분포, 이항·초기하·포아송 분포)을 장별로 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/2026-2/statistics.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 1장 통계학이란 무엇인가
- 2장 자료의 요약
- 3장 일변량 자료의 기술통계
- 4장 이변량 자료의 정리
- 5장 확률과 확률분포
- 6장 이산확률분포
- 자가점검 15문항
- 연습문제 25문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/2026-2/statistics.html)에서.

</details>

### 의사소통과 글쓰기2 1~7주차 정리

- ID: `study-2026-2-writing2-w1-7`
- 근거 파일: `content/experiences/study-2026-2-writing2-w1-7/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.09 ~ 12.14
- 태그: 공부 정리, 의사소통과 글쓰기2
- 무엇을 했는지: 의사소통과 글쓰기2 1부 설명과 발표(1~7주차: 내적·외적 독서, 기호 표기, 질문–책–나–답 설명문, 문장 개요, 내각주 인용, 고쳐 쓰기, 발표와 1분 스피치)를 주차별로 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/2026-2/writing2-w1-7.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 1주차 오리엔테이션
- 2주차 독서와 설명하기의 이해
- 3주차 책에서 발견한 나의 질문과 답
- 4주차 개요 작성과 초고 1~2문단
- 5주차 초고 3~5문단 완성
- 6주차 고쳐 쓰기와 발표 준비
- 7주차 1분 스피치
- 자가점검 14문항
- 연습문제 24문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/2026-2/writing2-w1-7.html)에서.

</details>

### 의사소통과 글쓰기2 9~14주차 정리

- ID: `study-2026-2-writing2-w9-14`
- 근거 파일: `content/experiences/study-2026-2-writing2-w9-14/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.09 ~ 12.14
- 태그: 공부 정리, 의사소통과 글쓰기2
- 무엇을 했는지: 의사소통과 글쓰기2 2부 설득과 토론(9~14주차: 외적 독서와 질문, 논제 유형과 조건, 토론 절차와 종류, 자료 검증, 논증과 논점·논지·논거, PREP 입론, 논설문 서론·본론·결론, 출처 표기, 퇴고)을 주차별로 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/2026-2/writing2-w9-14.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 9주차 읽은 글을 토론할 문제로 바꾸기
- 10주차 논제 조건, 토론 이해, 자료 검증
- 11주차 설득의 이해와 논증
- 12주차 자료 선별과 논설문 서론 준비
- 13주차 PREP 입론과 논설문 서론 + 본론
- 14주차 결론 작성과 최종본 완성
- 자가점검 24문항
- 연습문제 24문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/2026-2/writing2-w9-14.html)에서.

</details>

### 컴퓨터공학 입문 기말 정리

- ID: `study-arduino-final`
- 근거 파일: `content/experiences/study-arduino-final/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.03
- 태그: 공부 정리, 컴퓨터공학 입문
- 무엇을 했는지: 컴퓨터공학 입문 기말고사 범위인 아두이노 실습을 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/arduino-final.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 아두이노 기본 구조와 함수
- 전기 기초: 옴의 법칙과 키르히호프 법칙
- 디지털 출력과 PWM
- 3색(RGB) LED
- 초음파 센서(HC-SR04)
- 터치 센서
- 온습도 센서(DHT11)와 불쾌지수
- 인체 감지(PIR) 센서와 마그네틱 스위치
- 현관문 알람: 마그네틱 + PIR + 피에조
- 자가점검 10문항
- 연습문제 20문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/arduino-final.html)에서.

</details>

### English Communication 정리

- ID: `study-english-comm`
- 근거 파일: `content/experiences/study-english-comm/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.03
- 태그: 공부 정리, English Communication
- 무엇을 했는지: English Communication 교재 Essential English Conversation Skills (Level C) Unit 1~10을 정리한 회화 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/english-comm.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 단원 지도
- Unit 1~6 문형
- Unit 7 Like & Don't Like
- Unit 8 Favorites
- Unit 9 Love, Hate & In Between
- Unit 10 How Often
- 단원별 어휘
- 교재에 적어 둔 답 고치기
- 질문 만들기 연습
- 연습문제 17문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/english-comm.html)에서.

</details>

### 일반수학 기말 정리

- ID: `study-math-final`
- 근거 파일: `content/experiences/study-math-final/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.03
- 태그: 공부 정리, 일반수학
- 무엇을 했는지: 일반수학 기말고사 범위(3장 미분, 4장 도함수의 응용, 6장 역함수와 초월함수, 7장 부정적분과 정적분, 8장 여러 가지 적분법과 이상적분)를 장별로 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/math-final.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 3장 미분과 도함수
- 4장 도함수의 응용
- 6장 역함수와 초월함수
- 7장 부정적분과 정적분
- 8장 여러 가지 적분법
- 8.6 이상적분(특이적분)
- 한눈에 보는 적분 공식표
- 자가점검 12문항
- 연습문제 27문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/math-final.html)에서.

</details>

### 자기계발과 미래설계 정리

- ID: `study-selfdev`
- 근거 파일: `content/experiences/study-selfdev/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.03
- 태그: 공부 정리, 자기계발과 미래설계
- 무엇을 했는지: 자기계발과 미래설계1 강의 요약노트 2장(대학교육의 의미), 3장(대학생활과 자기계발), 6장(능동적인 학습태도)을 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/selfdev.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 2장 대학교육의 의미
- 3장 대학생활과 자기계발
- 6장 능동적인 학습태도
- 자가점검 10문항
- 연습문제 17문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/selfdev.html)에서.

</details>

### 웹프로그래밍 기말 정리

- ID: `study-web-final`
- 근거 파일: `content/experiences/study-web-final/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.03
- 태그: 공부 정리, 웹프로그래밍
- 무엇을 했는지: 웹프로그래밍 기말고사 범위(8장 박스 모델부터 18장 자바스크립트 객체까지)를 장별로 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/web-final.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 8장 CSS 박스 모델
- 9장 배경과 그러데이션
- 10장 반응형 웹과 미디어 쿼리
- 11장 플렉스박스 레이아웃
- 12장 CSS 그리드 레이아웃
- 13장 CSS 고급 선택자
- 15장 자바스크립트와 첫 만남
- 16장 자바스크립트 기본 문법
- 17장 함수와 이벤트
- 18장 자바스크립트와 객체
- 자가점검 12문항
- 연습문제 23문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/web-final.html)에서.

</details>

### 의사소통과 글쓰기1 1~4주차 정리

- ID: `study-writing1-w1-4`
- 근거 파일: `content/experiences/study-writing1-w1-4/index.md`
- 카테고리: 대학 생활·학습
- 기간: 2026.03
- 태그: 공부 정리, 의사소통과 글쓰기1
- 무엇을 했는지: 의사소통과 글쓰기1 1~4주차 강의(오리엔테이션, 글쓰기의 과정과 주제문, 자기 표현적 글쓰기와 자기소개서, 자기 관찰 에세이 실습)를 정리한 공부 노트.
- 링크:
  - 정리 페이지: https://hangyul5753.github.io/potolio/study/writing1-w1-4.html

<details><summary>상세 기록</summary>

##### 다룬 내용

- 1주차 오리엔테이션
- 2주차 글쓰기의 과정과 주제문
- 3주차 자기 표현적 글쓰기
- 4주차 활동과 실습
- 자가점검 8문항
- 연습문제 15문항

전체 정리는 [정리 페이지](https://hangyul5753.github.io/potolio/study/writing1-w1-4.html)에서.

</details>

