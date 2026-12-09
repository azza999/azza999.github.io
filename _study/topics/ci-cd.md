---
id: ci-cd
title: CI/CD (Continuous Integration / Delivery / Deployment)
category: 소프트웨어 공학
score: 60
max_score: 100
studied_at: 2026-10-19
studied_at: 2026-10-19
reviews: [{"date":"2026-10-26","score":15},{"date":"2026-10-27","score":10},{"date":"2026-12-09","score":8}]
---
## 핵심 개념
- CI(Continuous Integration, 지속적 통합): 개발자가 변경한 코드를 자주 공유 저장소에 통합하고 빌드·자동화 테스트로 변경을 검증하는 개발 실천.
- Continuous Delivery(지속적 제공): 검증된 변경 사항을 언제든 운영환경에 배포 가능한 상태로 유지하는 방식. 운영 배포는 수동 승인할 수 있음.
- Continuous Deployment(지속적 배포): 검증을 통과한 변경 사항을 별도 수동 승인 없이 운영환경에 자동 배포하는 방식.

## CI/CD 파이프라인
1. 코드 변경·커밋
2. 빌드 및 단위·통합 테스트(CI)
3. 산출물 패키징 및 배포 준비(Delivery)
4. 승인 기반 수동 배포(Delivery) 또는 자동 운영 배포(Deployment)
5. 배포 후 모니터링·피드백

## 주요 비교
| 구분 | CI | Continuous Delivery | Continuous Deployment |
|---|---|---|---|
| 목적 | 코드 통합 및 품질 검증 | 배포 가능한 상태 유지 | 운영환경까지 자동 배포 |
| 자동화 범위 | 빌드·테스트 | 배포 준비까지 | 실제 운영 배포까지 |
| 운영 배포 승인 | 해당 없음 | 수동 승인 가능 | 별도 수동 승인 없음 |

## 답안 구조
1. CI/CD 개념
2. CI/CD 파이프라인
3. Delivery와 Deployment의 차이

## 학습 기록
- 2026-10-19 학습: CI/CD 개념과 파이프라인 도식 학습.
- 2026-10-20 기록 요청에 따라 자기 지정 숙련도 60/100 반영. 별도 독립 답안 채점은 수행하지 않음.

## 2026-12-09 학습 기록
- 컴퓨터시스템응용기술사 140회 1교시 4번으로 수기 답안을 작성했다. 정의·파이프라인 구성도·도구를 적었으며, 첨삭에서 Delivery와 Deployment를 표의 두 행으로 분리하고 도식에 검증 환경을 보강하는 방안을 검토했다.
- CI는 빈번한 통합·자동 빌드와 테스트, Delivery는 운영 배포 가능 상태 유지, Deployment는 검증 통과 후 운영 자동 반영. DevOps 비교 축은 ‘개발자 관점’에서 ‘자동화의 범위와 협업’으로 구체화했다.
- 같은 날의 카드 검토와 손답안 실습을 한 건으로 반영해 +8점. 출처: 2주차 서브노트 및 [140회 문제지](https://www.q-net.or.kr/cst006.do?id=cst00602&gSite=Q&brdId=Q006&code=1203&artlSeq=5274158).
