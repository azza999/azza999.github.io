---
id: kubernetes
title: Kubernetes 컨테이너 오케스트레이션
category: 디지털 서비스
score: 0
max_score: 60
studied_at: 2026-12-16
reviews: [{"date":"2026-12-16","score":7},{"date":"2026-12-17","score":7}]
---
## 2026-12-16 학습 기록

- 사용자가 외부 요청의 Ingress·Service·Pod 경로를 설명하고, 워커 노드가 Pod 여러 개를 실행할 수 있다고 정리했다. API 서버와 Ingress 컨트롤러, 상태를 맞추는 컨트롤러와 배치할 노드를 고르는 스케줄러를 구분했다. etcd의 API 객체 저장, kubelet과 런타임의 CRI 연결, containerd·CRI-O와 runc의 역할 차이를 후속 질문으로 검토했다.
- 복습 활동 +7점. 출처 · ITPE 학습 대화.

## 2026-12-17 학습 기록

- 제어 평면과 워커 노드의 역할, etcd, 목표 상태 유지와 장애 대응을 자기 말로 설명한 뒤 역할을 교정했다. kubelet은 배정된 Pod를 실행·관리하고, 컨트롤러는 상태 차이를 조정하며, 스케줄러는 아직 배정되지 않은 Pod의 노드를 고른다. 롤링 업데이트와 Pod 내부 협력의 사이드카를 답안 요소로 검토했다.
- 복습 활동 +7점. 출처 · ITPE 학습 대화.
