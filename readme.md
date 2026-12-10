# VDA5050 플레이그라운드

KUKA · TUSK 두 로봇 제조사의 **VDA5050 v2.0.0 / MQTT 3.1.1** 명령 인터페이스 문서를 같은 기준으로 비교하고,
브라우저에서 order 발행과 state 수신을 바로 실행해 볼 수 있는 React 플레이그라운드다.
디자인은 `DESIGN-ibm .md`(IBM Carbon Design System)를 따른다 — 0px 코너, IBM Plex Sans, 단일 파란 액센트(#0f62fe), 1px 헤어라인, 그림자 없음.

## 라우트 (해시 기반 SPA)

| 해시 | 화면 |
| --- | --- |
| `#/overview` | 전체 개요 — 기본 랜딩. 두 제조사 문서를 집계해 요약 (빈 해시·알 수 없는 경로도 여기로) |
| `#/kuka` | KUKA 문서 표지 |
| `#/kuka/order` · `#/kuka/instantActions` · `#/kuka/state` · `#/kuka/connection` | KUKA 토픽 문서 + 플레이그라운드 |
| `#/kuka/overview` … `#/kuka/charging` | KUKA 가이드·예제 (문서 개요, 용어, 측위, 네트워크, 통신 규칙, 오류 정의, 충전 예제) |
| `#/tusk` | TUSK 문서 표지 |
| `#/tusk/order` · `#/tusk/instantActions` · `#/tusk/state` · `#/tusk/connection` | TUSK 토픽 문서 + 플레이그라운드 |
| `#/tusk/overview` · `#/tusk/task-flow` | TUSK 가이드·예제 |

문서 타이틀은 모든 페이지에서 `{Vendor} VDA5050 AMR 인터페이스 표준` 규격을 유지한다.
사이드바는 전체 개요와 두 제조사의 가이드/인터페이스/예제 전체를 노출한다.

## 문서 정보 — 공통 8필드

모든 문서(전체 개요 포함)가 같은 라벨·순서를 사용한다. 원문에 없는 값은 `—`로 표시한다.

`작성 부서 → 작성자 → 작성일 → 버전 → 인터페이스 수 → 통신 구성 → QoS 정책 → 성공 판정`

- 전체 개요(포털): AXBIS 운영제어팀 · 김태현 · 2026.12.10 · V1.0 (`src/data/portal.ts`)
- KUKA: 작성 부서/작성자 원문 미기재(—) · 2025.08.01 · V1.4 — 개정 이력 최종 기준 (`src/data/vendors/kuka.ts`)
- TUSK: AXBIS DEMOROOM · 작성자 — · 2026.12.09 · V2.0.0 (`src/data/vendors/tusk.ts`)

## 플레이그라운드

- **Mock (기본)** — 벤더 규칙을 검증하고 로봇 응답을 재현한다.
  - order 발행 → `수락 — orderId 매칭` → 노드 순회(`주행 중`) → 액션 `RUNNING` → `완료` state 흐름
  - KUKA 검증: 첫 노드 sequenceId 0, 엣지 개수 = 노드 수 − 1, 첫 노드 mapId 일치(불일치 시 폐기·경보)
  - TUSK 검증: 첫 노드 sequenceId 0(아니면 malformed 기각), 노드 +2 배치, orderUpdateId 단조 증가(409 방지)
  - instantActions: cancelOrder(취소 — KUKA는 미완료 동작 failed, TUSK는 orderId 해제 + IDLE), startPause/stopPause
  - IN 토픽: 주기 state 스트림(원문 30초 → 데모 3초 / TUSK 고빈도 1.5초), 비상 정지 오류 주입, connection ONLINE/OFFLINE 보고
- **Live** — WebSocket을 지원하는 MQTT 브로커(`ws://host:9001`)에 연결해 실제 토픽으로 발행·구독한다.
  구독은 `uagv/v2/{manufacturer}/+/state`, `…/+/connection` 와일드카드. 브로커 접속 정보는 제조사별로 저장된다.
- **스니펫** — OUT 토픽은 발행(Shell mosquitto_pub · Python paho-mqtt · JavaScript mqtt.js · C# MQTTnet),
  IN 토픽은 구독 4종을 자동 생성한다.

## 데이터 소스

- `kuka.html` — KUKA VDA5050 프로토콜 매뉴얼 (한국어판, V1.4 개정 이력) 원문
- `VDA5050_TUSK_COMMAND_INTERFACE.html` — VDA5050 TUSK 명령 인터페이스 원문
- 위 원문의 표·발행/응답 예시를 `src/data/vendors/*.ts`로 구조화했다. 발행 성공 판정:
  - KUKA — AMR 수락 3조건(operatingMode AUTOMATIC · errors 비어 있음 · eStop NONE) 충족 + `state.actionStates = FINISHED`
  - TUSK — `state.orderId` 매칭 = 수락, IDLE 전이 / `actionStatus = FINISHED` / `batteryState.charging = true`

## 개발 · 배포

```bash
npm install
npm run dev      # 로컬 개발
npm run build    # tsc + vite build (dist/)
npm run preview  # 빌드 결과 확인
```

Vercel: `npm run build` → `dist` 출력, SPA rewrite 적용(`vercel.json`).
Live 모드는 브라우저에서 WebSocket으로 브로커에 직접 접속하므로, 브로커가 WS(일반적으로 9001 포트)를 허용해야 한다.
