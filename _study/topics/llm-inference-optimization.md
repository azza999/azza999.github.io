---
id: llm-inference-optimization
title: LLM 추론 최적화·KV 캐시
category: 인공지능
score: 0
max_score: 60
studied_at: 2026-12-19
reviews: [{"date":"2026-12-19","score":2},{"date":"2026-12-20","score":8},{"date":"2026-12-24","score":1}]
---

## 2026-12-19 학습 기록

- 동일한 시스템 프롬프트의 KV 캐시 재사용과 생성 결과에 따라 달라지는 캐시를 직접 구분했다. PagedAttention과 KV 캐시 양자화도 검토했다.
- 복습·학습 활동 +2점. 출처 · ITPE 학습 대화.

## 2026-12-20 학습 기록

- TurboQuant의 KV 캐시 압축과 잔차 보정 흐름, 균일 양자화와의 비교를 손답안으로 작성했다. 연습 첨삭 8/10점.
- 복습·학습 활동 +8점. 출처 · 직접 작성한 손답안과 ITPE 첨삭 대화.

## 2026-12-24 학습 기록

- Prefill과 Decode의 구간을 확인하고 TTFT와 TPOT 비교 카드에서 자기평가 3점을 기록했다.
- 복습·학습 활동 +1점. 출처 · ITPE 학습 대화와 itpe-card 인출 이력.
