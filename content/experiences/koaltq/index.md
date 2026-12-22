---
id: koaltq
title: KoAltQ 한국어 웹 대체텍스트 품질 판정 AI
category: project
date:
  start: 2026-10-14
  end: 2026-11-06
visibility: public
featured: true
featured_rank: 1
tags: [AI, 데이터 분석, 경진대회, 팀 프로젝트, 웹 접근성]
skills: [Python, pandas, EDA, VLM, Qwen3-VL, 규칙 기반 분류, 모델 비교·선정]
organization: KISTI 2026 DATA·AI 분석 경진대회 (문제해결 부문)
team: D-LAB (3인)
role: EDA(데이터 분석), VLM 후보 모델 조사·선정
summary: 이미지·alt·페이지 문맥으로 웹 대체텍스트를 7가지 유형으로 판정하는 규칙 → VLM 판독 → 교정기 결합 파이프라인 개발
motivation: 나갈 대회를 고민하던 중 CEO동아리와 함께할 수 있고, 인공지능을 만드는 방법을 알 수 있을 것 같아 선택
actions:
  - "EDA: 7개 라벨 중 4개 희소 라벨 비중이 3.8%임을 확인하고, 이 소수 클래스가 승부처라는 방향 제시"
  - "EDA: 파일명형·무의미형은 규칙만으로 정밀도 0.9 이상이 나옴을 확인해 규칙/VLM 역할 분리 근거 제시"
  - "EDA: 링크 썸네일은 이미지를 봐야 판정 가능하다는 점을 확인해 VLM 도입 필요성 제시"
  - "VLM 후보 5종(Qwen3-VL 8B·2B/4B, HyperCLOVAX-SEED-Vision, VARCO-VISION, Gemma 3) 조사·비교"
challenges:
  - 7개 라벨 중 4개 희소 라벨이 전체의 3.8%뿐인 심한 불균형, 평가지표(macro-F1)에서는 각 유형이 1/7 비중
  - 링크 썸네일은 텍스트 문맥만으로 아이콘 그래픽인지 실제 사진인지 구분 불가
  - test 데이터는 train과 사이트 구성이 크게 다름
solutions:
  - 확실한 유형(파일명형·무의미형)은 정규식·휴리스틱 규칙으로 바로 판정
  - VLM 3종에 역할 분담 (Qwen 4B 사실 판독, Qwen3-VL 8B 메인 판정, Qwen 27B 희소 라벨 판독)
  - 교정기 6개 확률 평균으로 최종 판정, 확신도가 낮은 사례만 검수자에게 전달
  - StratifiedGroupKFold로 같은 이미지·비슷한 페이지를 한쪽에만 두어 공정하게 검증
results:
  - "평가 리더보드 최종 1위 (33팀 참가), 종합 0.98 = 이진 F1 0.9818 + 7범주 macro-F1 0.9782 (2위 0.9688)"
  - 확신도 높은 73.1% 자동 판정 (정확도 94.2%), 나머지 26.9%는 검수자에게 전달
  - 썸네일 사실 판독(Qwen 4B) 정확도 0.942, 무관형 구분(Qwen 27B) 0.51 → 0.82
  - 15종 이상의 구성을 비교해 최종 구성 선택
  - 본선 진출은 못 함. 평가에 창의성 점수가 있었고, 창의성이 낮았던 것이 이유로 보임
  - 이 활동으로 교내 재맞고 경진대회 본선 발표, 우수상 수상
learnings:
  - AI 모델은 종류가 많고, 모델마다 크기·사용량·용도가 다름
  - 모델마다 언어를 받아들이는 방식이 다름
  - 처음 해 본 데이터 분석, EDA를 하면서 여러 장점과 정보를 알게 됨
metrics:
  - { label: 평가 리더보드, value: 1위 / 33팀 }
  - { label: 최종 종합 점수, value: "0.98" }
  - { label: 자동 판정 비율, value: 73.1% }
  - { label: 자동 판정 정확도, value: 94.2% }
media:
  - { path: files/images/hybrid-pipeline.png, caption: "하이브리드 파이프라인: 규칙 → VLM 판독 → 교정기 결합", cover: true }
  - { path: files/images/leaderboard-final.png, caption: "최종 리더보드 (마감일 11/6, D-LAB 1위 · 종합 0.98)" }
  - { path: files/images/leaderboard.png, caption: "평가 리더보드 (중간 기준, D-LAB 1위)" }
  - { path: files/images/stacking-draft.png, caption: "중간 설계안: 규칙 + LightGBM 특징 모델 + Qwen3-VL-8B 스태킹" }
  - { path: files/images/harness.png, caption: 하네스 구조 }
  - { path: files/code/eda1.py, kind: code, caption: "EDA 1: 기본 통계, train/test 비교" }
  - { path: files/code/eda2.py, kind: code, caption: "EDA 2: 도메인 가설 검증, 이미지 형식·크기" }
  - { path: files/code/eda3.py, kind: code, caption: "EDA 3: 규칙만으로 예측했을 때 train 성적" }
related: [jaematgo-buildup-2026]
source: { type: notion, ref: "Notion POTOLIO > Side project", imported_at: 2026-12-05 }
updated: 2026-12-22
---

## 문제 정의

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

## 접근 방법: 하이브리드 파이프라인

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

## EDA (담당)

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

### EDA 코드

대회 데이터는 저장소에 포함하지 않았어요. `data_261014.zip`을 풀고, 안의 `koaltq_train.zip`과 `koaltq_test_public.zip`도 같은 폴더에 풀어 둔 뒤 실행합니다. 필요 패키지: pandas, pillow

```bash
python files/code/eda1.py "<공개_데이터셋_20260917 폴더 경로>"   # 기본 통계, train/test 비교 (tr.pkl, te.pkl 저장)
python files/code/eda2.py "<같은 경로>"                          # 도메인 가설 검증, 이미지 형식·크기
python files/code/eda3.py "<같은 경로>"                          # 규칙만으로 예측했을 때 train 성적
```

- [`eda/eda1.py`](files/code/eda1.py)
- [`eda/eda2.py`](files/code/eda2.py)
- [`eda/eda3.py`](files/code/eda3.py)

## VLM 후보 모델 비교 (담당)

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

## 시스템화 설계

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

## 팀 운영과 AI 활용 원칙

- 3주 일정을 다섯 단계로 운영: 데이터·기준선(10/14) → 오류 패턴 분석(10/18) → 하네스 실험(10/22) → SLM·LoRA 실험(10/27) → 검증·제출(11/2~11/6)
- 역할 분담: 공통 기반·모델 학습(데이터 로딩, VLM 추론, 학습 환경), 문맥 담당, 규칙 담당, 분석 담당이 각자 실험 질문 하나씩을 맡아 같은 검증 데이터의 점수로 답함
- AI를 쓰는 7가지 역량: 목적 유지, 판단 검토, 개선 기준, 오류 검증, 모르는 것 탐색, 질문 설계, 주도권. "AI를 잘 조종하는 사람이 아니라, AI를 쓰면서도 스스로 판단하는 사람"
