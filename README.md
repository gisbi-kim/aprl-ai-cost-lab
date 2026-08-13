# APRL AI Cost Lab

APRL 구성원이 상용 VLM/LLM 호출 비용을 이해하고, 같은 연구 워크로드를 더 저렴한 Google Cloud Agent Platform MaaS 모델로 실행했을 때의 예상 비용을 비교하는 인터랙티브 페이지입니다.

## 제공 기능

- 2026년 8월 APRL 공유 GCP 프로젝트의 집계 호출·토큰·비용 분석
- 45개 GCP 관리형 API 모델의 입력 유형(VLM/Text only), 상태, Function calling, 단가 및 현재 워크로드 환산 비용 정렬
- 전체 가격대와 저가권 확대를 모두 실제 선형 축으로 비교하는 인터랙티브 산점도
- 호출 횟수, 평균 입력·출력 토큰, 환율을 조정하는 비용 시뮬레이터
- `0.1Hz × 24시간`(8,640회)과 `1Hz × 24시간`(86,400회) 상시 호출 프리셋
- DeepSWE 비용–성능 그래프와 로봇 연구용 이중 호출 루프 제안
- 출력/reasoning 비용과 이미지 입력 비용을 구분할 때의 현재 측정 한계

## 데이터와 기준

- 호출 스냅샷: Cloud Monitoring `model_invocation_count` 및 Logs Explorer `GenerateContent` 감사 로그 교차 확인, 2026-08-01 09:00–08-13 02:33 KST
- 토큰·비용 스냅샷: Billing 및 Vertex AI Model Garden Monitoring 집계값, 2026-08-01 00:00–08-12 09:21 KST
- 가격 스냅샷: 2026-08-13, Standard PayGo, Global endpoint, 입력 20만 토큰 이하(Grok 일부 Fixed quota 예외)
- 외부 참고: [Google Cloud 가격표](https://cloud.google.com/gemini-enterprise-agent-platform/generative-ai/pricing), [DeepSWE](https://deepswe.datacurve.ai/), [Arena WebDev](https://arena.ai/leaderboard/code/webdev)

수치는 특정 기간의 스냅샷입니다. Preview·Experimental·Deprecated 모델의 상태와 가격은 바뀔 수 있으며, 실제 Billing에는 유효 단가 시점, SKU, 할인·크레딧, 집계 범위가 반영됩니다.

## 개인정보와 공개 범위

이 저장소에는 API 키, 서비스 계정, 이메일, 개인별 프롬프트·응답, 사용자 식별자, 정확한 GCP 프로젝트 ID가 없습니다. 공개되는 내부 정보는 랩 전체의 집계 호출 수, 토큰 수, 비용뿐입니다. 첨부 이미지는 공개 벤치마크 화면과 별도로 제작한 소셜 카드입니다.

## 로컬 실행

```bash
npm ci
npm run dev
```

정적 배포 파일 생성:

```bash
npm run build
```

출력은 `dist/`에 생성됩니다. `main` 브랜치에 push하면 GitHub Actions가 GitHub Pages에 배포합니다.

## 구조

- `src/App.tsx`: 콘텐츠, 모델 데이터, 정렬 및 시뮬레이터
- `src/style.css`: 반응형 UI 스타일
- `public/`: 벤치마크와 소셜 미리보기 이미지
- `.github/workflows/pages.yml`: GitHub Pages 배포

## 알려진 한계

- 감사 로그에는 모델, 시각, 호출 주체와 클라이언트 정보가 남지만 프롬프트·이미지·응답 본문은 없어 태스크 내용이나 이미지 장수를 복원할 수 없습니다.
- 현재 집계 시계열만으로 이미지/텍스트 입력 토큰과 reasoning 전용 토큰을 완전히 분리할 수 없습니다.
- 모델별 이미지 입력 지원은 실제 실험 전에 최신 공식 모델 문서에서 다시 확인해야 합니다.
- 시뮬레이션은 방향 비교용이며 청구서를 재현하지 않습니다.
