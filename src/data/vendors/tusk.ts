/**
 * TUSK VDA5050 벤더 데이터 — 루트 VDA5050_TUSK_COMMAND_INTERFACE.html 원문을
 * 공통 섹션 구조로 옮긴 것이다. 작성자는 원문에 없으므로 null(—)로 둔다.
 */

import type { VendorDef } from '../../types/vda';

export const TUSK_VENDOR: VendorDef = {
  id: 'tusk',
  name: 'TUSK',
  shortLabel: 'TUSK AMR · VDA5050',
  badge: 'VDA5050 v2.0.0',
  pageTitle: 'TUSK VDA5050 AMR 인터페이스 표준',
  docTitle: 'VDA5050 TUSK 명령 인터페이스',
  summary:
    '관제 백엔드가 TUSK 온보드 브로커로 VDA5050 v2.0.0 표준 order를 직결 발행하는 규격. 토픽 주소, 패킷 형식, 발행 원문과 로봇 응답(state) 원문을 정의한다.',
  meta: {
    title: 'TUSK VDA5050 AMR 인터페이스 표준',
    version: 'V2.0.0',
    department: 'AXBIS DEMOROOM',
    author: null,
    date: '2026.12.09',
  },
  defaultSerial: 'tusk-001',
  liveBrokerUrl: 'ws://broker.example.com:9001',
  topicCountLabel: '5종',
  transportLabel: '발행 order · instantActions (QoS 1) / 보고 state · visualization · connection',
  qosLabel: '발행 QoS 1 · retained=false',
  successRuleLabel: 'state.orderId 매칭 → IDLE 전이 / actionStatus FINISHED',
  sections: [
    {
      kind: 'guide',
      id: 'overview',
      nav: '직결 체인',
      heading: '직결 체인',
      summary:
        '백엔드는 VDA5050 order에 대한 별도 ACK 토픽이 없는 표준 구조를 따른다. 명령은 order / instantActions 토픽으로 발행(QoS 1, retained=false)되며, 로봇은 state 토픽으로 고빈도 상태를 보고한다. 수락·시작·완료 판정은 전부 이 state의 변화를 관측해 수행한다.',
      blocks: [
        {
          type: 'code',
          title: '직결 체인',
          json: 'Backend ── order / instantActions (QoS 1) ──▶ uagv/v2/tusk/{serialNumber}/...\nBackend ◀── state / connection ─────────────── TUSK AMR',
        },
        {
          type: 'table',
          table: {
            id: 'tusk-topic-map',
            caption: 'Topic',
            columns: [
              { key: 'dir', label: '방향' },
              { key: 'topic', label: 'Topic' },
              { key: 'qos', label: 'QoS' },
              { key: 'role', label: '기능' },
            ],
            rows: [
              ['OUT', 'uagv/v2/tusk/{serialNumber}/order', '1', '이동(MOVE) · 픽업(pick) · 드롭(drop) · 충전(startCharging) order 발행'],
              ['OUT', 'uagv/v2/tusk/{serialNumber}/instantActions', '1', '즉시 액션 발행 — 태스크 취소, 잔여 order 정리 (cancelOrder)'],
              ['IN', 'uagv/v2/tusk/{serialNumber}/state · visualization', '—', '주기 상태 보고 — order의 응답. 수락/주행/액션/완료/오류 관측'],
              ['IN', 'uagv/v2/tusk/{serialNumber}/connection', '—', '접속 상태 보고 — ONLINE / OFFLINE / CONNECTIONBROKEN'],
            ],
          },
        },
        {
          type: 'note',
          title: 'TUSK 규격',
          text: 'manufacturer는 "tusk"(대소문자 무관 정규화) · 좌표 단위는 미터(로봇이 mm로 보고하면 주문 좌표 자동 ×1000) · 방위는 TUSK_STRATEGY 기준 +90° 보정 적용 · 모든 발행은 headerId = 발행 시각(ms), timestamp = UTC ISO-8601, version = "2.0.0" 공통 헤더를 사용한다.',
        },
      ],
    },
    {
      kind: 'topic',
      id: 'order',
      nav: 'order — 이동 · 액션',
      heading: 'order — 이동 · 픽업 · 드롭 · 충전',
      direction: 'out',
      topicTemplate: 'uagv/v2/tusk/{serialNumber}/order',
      qos: 'QoS 1',
      summary:
        '관제 백엔드가 TUSK에 이동(MOVE)·픽업(pick)·드롭(drop)·충전(startCharging) 작업을 발행하는 토픽. 직접 엣지가 없는 요청은 맵 그래프 최단경로(BFS)로 중간 노드가 채워져 발행된다.',
      bullets: [
        'orderId 명명 — 미지정 시 ORDER-{8자} · 태스크 PDT-{8자}-P{페이즈} · 충전 charge-start-{ts}',
        'orderUpdateId — 로봇별 단조 증가 카운터(409 방지). 발행 시 +1',
        '첫 노드 nodePosition은 로봇 라이브 좌표로 자동 교체 — 맵 좌표 불일치 거절 방지',
        '좌표는 미터 단위. 로봇이 mm로 보고 중이면 ×1000으로 발행한다.',
        '액션은 blockingType "HARD" — 액션 완료 전까지 다음 진행 불가',
        'actionId 명명 = {actionType}-{발행시각ms} — state.actionStates에 동일 ID로 보고됨',
      ],
      tables: [
        {
          id: 'tusk-order-top',
          caption: '2.1 order — 최상위',
          columns: [
            { key: 'field', label: '필드' },
            { key: 'type', label: '타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['headerId', 'Long', '발행 시각 (ms)'],
            ['timestamp', 'String', 'UTC ISO-8601'],
            ['version', 'String', '고정 "2.0.0"'],
            ['manufacturer', 'String', '"tusk"'],
            ['serialNumber', 'String', 'TUSK 시리얼 (예: tusk-001)'],
            ['orderId', 'String', '미지정 시 ORDER-{8자} · 태스크 PDT-{8자}-P{페이즈} · 충전 charge-start-{ts}'],
            ['orderUpdateId', 'Long', '로봇별 단조 증가 카운터 (409 방지) — 발행 시 +1'],
            ['nodes', 'Array', '경유 노드 목록 — 2.2'],
            ['edges', 'Array', '구간 정의 — 2.3. 단일 액션 order는 []'],
          ],
        },
        {
          id: 'tusk-order-nodes',
          caption: '2.2 nodes[ ]',
          columns: [
            { key: 'field', label: '필드' },
            { key: 'type', label: '타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['nodeId', 'String', '맵 노드 ID (예: "5")'],
            ['sequenceId', 'Long', '첫 노드는 반드시 0 — 이후 노드 +2'],
            ['released', 'Boolean', '항상 true'],
            ['nodePosition', 'Object', '{ x, y, mapId, theta? } — 미터 단위. 첫 노드는 로봇 라이브 좌표로 자동 교체'],
            ['actions', 'Array', '[{ actionType, actionId, blockingType, actionParameters }] — pick / drop / startCharging, blockingType "HARD"'],
          ],
        },
        {
          id: 'tusk-order-edges',
          caption: '2.3 edges[ ]',
          columns: [
            { key: 'field', label: '필드' },
            { key: 'type', label: '타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['edgeId', 'String', '기본값 "{startNodeId}-{endNodeId}"'],
            ['sequenceId', 'Long', '첫 엣지 1 — 이후 +2 (노드 사이 끼우기)'],
            ['startNodeId / endNodeId', 'String', '구간 양끝 노드'],
            ['released', 'Boolean', '항상 true'],
          ],
          note: 'sequenceId 배치 규칙 (VDA5050 6.1.1) — node seq: 0 2 4 6 8 …, edge seq: 1 3 5 7 …. baseSeq: 로봇 보고 lastNodeSequenceId ≤ 0이면 0부터 신규 시작, > 0이면 (lastNodeSequenceId + 2)부터 이어 발행.',
        },
      ],
      examples: [
        {
          id: 'tusk-order-move',
          title: 'MOVE — 이동 페이즈 (P0)',
          topic: 'uagv/v2/tusk/tusk-001/order',
          json: `{
  "headerId": 1765345872345,            // 발행 시각(ms) — VDA5050 헤더 공통
  "timestamp": "2026-12-09T02:31:12.345Z",   // UTC ISO-8601 발행 시각
  "version": "2.0.0",                    // VDA5050 규격 버전 (v2)
  "manufacturer": "tusk",                // 정규화된 TUSK 식별자 — 토픽 prefix와 일치
  "serialNumber": "tusk-001",            // 명령 대상 로봇 ex)36040
  "orderId": "PDT-A1B2C3D4-P0",          // 태스크 PDT-A1B2C3D4의 0번 페이즈(P0) = 첫 이동
  "orderUpdateId": 7,                    // 로봇별 단조 증가 카운터 — 새 order임을 보장(중복 거절 방지)
  "nodes": [
    {
      "nodeId": "1",                      // 현재 서 있는 출발 노드
      "sequenceId": 0,                   // 첫 노드는 반드시 0 (VDA5050 6.1.1) — 아니면 malformed 기각
      "released": true,                  // 노드 실행 허가
      "nodePosition": { "x": 2.315, "y": 1.204, "mapId": "warehouse" }  // 로봇 라이브 좌표로 자동 교체
    },
    {
      "nodeId": "5",                      // 목적지 노드 (픽업 노드)
      "sequenceId": 2,                   // 노드 시퀀스는 +2씩 증가
      "released": true,
      "nodePosition": { "x": 6.87, "y": 3.20, "mapId": "warehouse" }      // 미터 단위
    }
  ],
  "edges": [
    {
      "edgeId": "1-5",                   // 기본값 {출발}-{도착}
      "sequenceId": 1,                   // 엣지는 노드 사이(1, 3, 5...)에 배치
      "startNodeId": "1",
      "endNodeId": "5",
      "released": true
    }
  ]
}`,
          note: '직접 엣지가 없는 요청은 맵 그래프 최단경로(BFS)로 중간 노드가 채워져 발행된다.',
        },
        {
          id: 'tusk-order-pick',
          title: 'PICK — 픽업 액션 (P1)',
          topic: 'uagv/v2/tusk/tusk-001/order',
          json: `{
  "headerId": 1765345890001,            // 발행 시각(ms)
  "timestamp": "2026-12-09T02:31:30.001Z",
  "version": "2.0.0",
  "manufacturer": "tusk",
  "serialNumber": "tusk-001",
  "orderId": "PDT-A1B2C3D4-P1",          // 페이즈 P1 = [이동→픽업, 픽업, 이동→드롭, 드롭] 중 '픽업'
  "orderUpdateId": 8,                    // P0(7) 다음 값 — 로봇별 카운터 계속 증가
  "nodes": [
    {
      "nodeId": "5",                      // 픽업할 노드 — 로봇이 서 있는 자리에서 제자리 수행
      "sequenceId": 0,                   // 단일 노드 order이므로 0부터 다시 시작
      "released": true,
      "nodePosition": { "x": 6.87, "y": 3.20, "mapId": "warehouse" },
      "actions": [
        {
          "actionType": "pick",              // 노드 도착 후 수행할 동작 — 컨테이너 픽업
          "actionId": "pick-1765345890123",  // 완료 추적 키 — state.actionStates에 동일 ID로 보고됨
          "blockingType": "HARD",            // 액션 완료 전까지 다음 진행 불가 — 제자리 정지 강제
          "actionParameters": []             // 픽업에 필요한 파라미터 없음
        }
      ]
    }
  ],
  "edges": []                               // 이동 구간 없음 — 단일 노드 + 액션 order
}`,
          note: 'actionId 명명 = {actionType}-{발행시각ms}',
        },
        {
          id: 'tusk-order-drop',
          title: 'DROP — 드롭 액션 (P3)',
          topic: 'uagv/v2/tusk/tusk-001/order',
          json: `{
  "headerId": 1765345960007,            // 발행 시각(ms)
  "timestamp": "2026-12-09T02:32:40.007Z",
  "version": "2.0.0",
  "manufacturer": "tusk",
  "serialNumber": "tusk-001",
  "orderId": "PDT-A1B2C3D4-P3",          // 페이즈 P3 = [이동→픽업, 픽업, 이동→드롭, 드롭]의 마지막 '드롭'
  "orderUpdateId": 10,                   // 직전 이동 페이즈(P2, updateId 9) 다음 값
  "nodes": [
    {
      "nodeId": "9",                      // 드롭 목적지 노드 — 직전 이동 페이즈의 도착지
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 9.10, "y": 1.55, "mapId": "warehouse" },
      "actions": [
        {
          "actionType": "drop",              // 노드에서 컨테이너 하역
          "actionId": "drop-1765345960456",  // state.actionStates로 완료 추적
          "blockingType": "HARD",            // 하역 완료 전까지 진행 불가
          "actionParameters": []
        }
      ]
    }
  ],
  "edges": []                               // 제자리 액션 order — 이동 구간 없음
}`,
          note: 'PICK과 동일 구조 · actionType만 "drop"',
        },
        {
          id: 'tusk-order-charge',
          title: '충전 시작 — startCharging',
          topic: 'uagv/v2/tusk/tusk-001/order',
          json: `{
  "headerId": 1765346000111,            // 발행 시각(ms)
  "timestamp": "2026-12-09T02:33:20.111Z",
  "version": "2.0.0",
  "manufacturer": "tusk",
  "serialNumber": "tusk-001",
  "orderId": "charge-start-1765346000111",   // 충전 order 명명 규칙 charge-start-{ts}
  "orderUpdateId": 11,
  "nodes": [
    {
      "nodeId": "2",                      // 충전소 노드 (기본값 "2")
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 4.02, "y": 0.88, "mapId": "warehouse", "theta": 1.5707963267948966 },  // 도착 방위 +90°(π/2 rad) — 충전기 정면 정렬
      "actions": [
        {
          "actionType": "startCharging",     // 도착 즉시 충전 개시
          "actionId": "charge-action-1765346000111",
          "blockingType": "HARD"
        }
      ]
    }
  ],
  "edges": []
}`,
          note: '멀리 있으면 현위치→충전노드 다중 노드 order로 확장, 마지막 노드에만 액션과 theta 부착',
        },
      ],
      builder: {
        fields: [
          { key: 'serialNumber', label: '시리얼 번호', type: 'text', default: 'tusk-001' },
          { key: 'orderId', label: 'orderId', type: 'text', default: '', hint: '비우면 프리셋 기본값 사용' },
          { key: 'orderUpdateId', label: 'orderUpdateId', type: 'number', default: '7' },
        ],
        presets: [
          {
            id: 'move-p0',
            label: 'MOVE — 이동 (P0)',
            json: `{
  "orderId": "{orderId}",
  "orderUpdateId": {orderUpdateId},
  "nodes": [
    {
      "nodeId": "1",
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 2.315, "y": 1.204, "mapId": "warehouse" }
    },
    {
      "nodeId": "5",
      "sequenceId": 2,
      "released": true,
      "nodePosition": { "x": 6.87, "y": 3.20, "mapId": "warehouse" }
    }
  ],
  "edges": [
    {
      "edgeId": "1-5",
      "sequenceId": 1,
      "startNodeId": "1",
      "endNodeId": "5",
      "released": true
    }
  ]
}`,
          },
          {
            id: 'pick-p1',
            label: 'PICK — 픽업 (P1)',
            json: `{
  "orderId": "{orderId}",
  "orderUpdateId": {orderUpdateId},
  "nodes": [
    {
      "nodeId": "5",
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 6.87, "y": 3.20, "mapId": "warehouse" },
      "actions": [
        {
          "actionType": "pick",
          "actionId": "pick-{actionTs}",
          "blockingType": "HARD",
          "actionParameters": []
        }
      ]
    }
  ],
  "edges": []
}`,
          },
          {
            id: 'drop-p3',
            label: 'DROP — 드롭 (P3)',
            json: `{
  "orderId": "{orderId}",
  "orderUpdateId": {orderUpdateId},
  "nodes": [
    {
      "nodeId": "9",
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 9.10, "y": 1.55, "mapId": "warehouse" },
      "actions": [
        {
          "actionType": "drop",
          "actionId": "drop-{actionTs}",
          "blockingType": "HARD",
          "actionParameters": []
        }
      ]
    }
  ],
  "edges": []
}`,
          },
          {
            id: 'charge-start',
            label: '충전 시작 — startCharging',
            json: `{
  "orderId": "{orderId}",
  "orderUpdateId": {orderUpdateId},
  "nodes": [
    {
      "nodeId": "2",
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 4.02, "y": 0.88, "mapId": "warehouse", "theta": 1.5707963267948966 },
      "actions": [
        {
          "actionType": "startCharging",
          "actionId": "charge-action-{actionTs}",
          "blockingType": "HARD"
        }
      ]
    }
  ],
  "edges": []
}`,
          },
        ],
      },
    },
    {
      kind: 'topic',
      id: 'instantActions',
      nav: 'instantActions — 취소',
      heading: 'instantActions — 즉시 액션 · 취소',
      direction: 'out',
      topicTemplate: 'uagv/v2/tusk/{serialNumber}/instantActions',
      qos: 'QoS 1',
      summary:
        '태스크 취소와 잔여 order 정리를 위한 즉시 액션 토픽. 현재 실행 중 order를 즉시 중단하며, 완료 대기 없이 발행된다(blockingType "NONE").',
      bullets: [
        'actionId 규칙 — 태스크 취소 {taskId}-cancel · PICK 직후 정리 {taskId}-P{idx}-cancel · 충전 중지 cancelOrder-{ts}',
        '동일 actionType은 5초 내 재발행 차단된다.',
        'null 필드는 JSON에서 생략한다.',
      ],
      tables: [
        {
          id: 'tusk-instant-top',
          caption: '2.4 instantActions — 최상위',
          columns: [
            { key: 'field', label: '필드' },
            { key: 'type', label: '타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['headerId / timestamp / version', '—', 'order와 동일 공통 헤더'],
            ['manufacturer / serialNumber', 'String', '"tusk" / 시리얼'],
            ['actions', 'Array', '[{ actionId, actionType, blockingType="NONE", actionParameters? }]'],
          ],
        },
      ],
      examples: [
        {
          id: 'tusk-instant-cancel',
          title: 'cancelOrder — 취소 / order 정리',
          topic: 'uagv/v2/tusk/tusk-001/instantActions',
          json: `{
  "headerId": 1765345920500,            // 발행 시각(ms)
  "timestamp": "2026-12-09T02:32:00.500Z",
  "version": "2.0.0",
  "manufacturer": "tusk",
  "serialNumber": "tusk-001",
  "actions": [
    {
      "actionId": "PDT-A1B2C3D4-cancel",      // 태스크 전체 취소 {taskId}-cancel
      "actionType": "cancelOrder",           // 현재 실행 중 order 즉시 중단
      "blockingType": "NONE"                  // 즉시 액션 — 완료 대기 없음
    }
  ]
}`,
        },
      ],
      builder: {
        fields: [
          { key: 'serialNumber', label: '시리얼 번호', type: 'text', default: 'tusk-001' },
          { key: 'taskId', label: 'taskId', type: 'text', default: 'PDT-A1B2C3D4', hint: 'actionId = {taskId}-cancel' },
        ],
        presets: [],
      },
    },
    {
      kind: 'topic',
      id: 'state',
      nav: 'state — 응답 패킷',
      heading: 'state — 응답 패킷',
      direction: 'in',
      topicTemplate: 'uagv/v2/tusk/{serialNumber}/state',
      qos: '—',
      summary:
        'order 발행 후 TUSK가 uagv/v2/tusk/{serialNumber}/state로 보고하는 응답 원문. ★ 표시 필드는 백엔드가 수락·완료를 판정할 때 보는 핵심 필드다. ★ orderId 매칭 = 수락 · 목표 노드 도달 + IDLE 전이 = 완료.',
      streamIntervalMs: 1500,
      streamNote: '고빈도 상태 보고 — 플레이그라운드 데모에서는 1.5초 간격으로 스트리밍한다.',
      bullets: [
        'actionStatus 전이: WAITING → INITIALIZING → RUNNING → FINISHED',
        'agvPosition의 |x| > 1000이면 mm로 판단해 정규화하고, 표시 시 TUSK 전략 +90° 보정을 적용한다.',
        'nodeStates / edgeStates가 비어있지 않으면 "작업 중" 판정이다.',
        'errors에 FATAL 오류가 보고되면 즉시 중단 판정을 한다.',
      ],
      tables: [
        {
          id: 'tusk-state-top',
          caption: '2.5 state — 응답 패킷',
          columns: [
            { key: 'field', label: '필드' },
            { key: 'type', label: '타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['orderId ★', 'String', '현재 실행 중 order — 수락 판정 근거 (발행 orderId와 매칭)'],
            ['orderUpdateId', 'Long', '현재 order 버전'],
            ['lastNodeId', 'String', '마지막 체류 노드 — 도착 판정 근거'],
            ['lastNodeSequenceId', 'Long', '마지막 노드 시퀀스 — 다음 order baseSeq 계산'],
            ['agvPosition', 'Object', '{ x, y, theta, mapId, positionInitialized } — 미터 또는 mm (자동 감지)'],
            ['batteryState', 'Object', '{ batteryCharge, charging } — 충전 반응 확인'],
            ['actionStates', 'Array', '[{ actionId, actionType, actionStatus }] — 액션 진행/완료 판정'],
            ['nodeStates / edgeStates', 'Array', '주문 진행 상태 — 비어있지 않으면 작업 중'],
            ['errors', 'Array', '[{ errorLevel, errorType, errorDescription }] — FATAL이면 오류 상태'],
          ],
        },
        {
          id: 'tusk-observation',
          caption: '발행 → 응답 관측 포인트',
          columns: [
            { key: 'pub', label: '발행' },
            { key: 'accept', label: '수락 증거' },
            { key: 'done', label: '완료 증거' },
          ],
          rows: [
            ['MOVE order', 'state.orderId == 발행 orderId', 'IDLE + lastNodeId == 목표 노드'],
            ['PICK / DROP order', 'state.orderId == 발행 orderId', '해당 action actionStatus = FINISHED'],
            ['startCharging order', 'state.orderId == charge-start-{ts}', 'batteryState.charging = true'],
            ['cancelOrder instantAction', '— (즉시 액션, ACK 없음)', 'state.orderId 해제 + IDLE'],
          ],
        },
      ],
      examples: [
        {
          id: 'tusk-state-driving',
          title: 'MOVE order 수락 · 주행 중',
          topic: 'uagv/v2/tusk/tusk-001/state',
          json: `{
  "headerId": 104523,                    // 로봇이 부여한 state 순번 (고빈도 증분)
  "timestamp": "2026-12-09T02:31:18.120Z",   // 로봇 보고 시각
  "version": "2.0.0",
  "manufacturer": "tusk",
  "serialNumber": "tusk-001",
  "orderId": "PDT-A1B2C3D4-P0",          ★ 발행한 orderId와 일치 → order 수락 증거
  "orderUpdateId": 7,                    // 발행 시 넣은 값 그대로 회신
  "lastNodeId": "1",                     // 아직 출발 노드 — 주행 중
  "lastNodeSequenceId": 0,               // 마지막 통과 노드 시퀀스 → 다음 order baseSeq 계산
  "agvPosition": {
    "x": 3.412,                          // 라이브 좌표(미터) — |x|>1000이면 mm로 판단해 정규화
    "y": 1.587,
    "theta": 0.62,                       // 라디안 방위 — 표시 시 TUSK 전략 +90° 보정
    "mapId": "warehouse",
    "positionInitialized": true          // 위치 추정 정상
  },
  "batteryState": { "batteryCharge": 84.0, "charging": false },
  "actionStates": [],                     // 실행 중 액션 없음 — 순수 주행
  "nodeStates": [
    { "nodeId": "1", "sequenceId": 0, "released": true, "positionStatus": "UNKNOWN" },
    { "nodeId": "5", "sequenceId": 2, "released": true, "positionStatus": "UNKNOWN" }
  ],
  "edgeStates": [
    { "edgeId": "1-5", "sequenceId": 1, "released": true, "edgeStatus": "UNKNOWN" }
  ],
  "errors": []                             // 오류 없음 — FATAL 오류 시 즉시 중단 판정
}`,
          note: '★ orderId 매칭 = 수락 · 목표 노드 도달 + IDLE 전이 = 완료',
        },
        {
          id: 'tusk-state-pick',
          title: 'PICK 액션 실행 중',
          topic: 'uagv/v2/tusk/tusk-001/state',
          json: `{
  "headerId": 104687,
  "timestamp": "2026-12-09T02:31:33.900Z",
  "version": "2.0.0",
  "manufacturer": "tusk",
  "serialNumber": "tusk-001",
  "orderId": "PDT-A1B2C3D4-P1",          ★ 픽업 order 수락됨
  "orderUpdateId": 8,
  "lastNodeId": "5",                     // 픽업 노드 위 정지
  "lastNodeSequenceId": 2,
  "agvPosition": { "x": 6.87, "y": 3.20, "theta": 1.12, "mapId": "warehouse", "positionInitialized": true },
  "batteryState": { "batteryCharge": 84.0, "charging": false },
  "actionStates": [
    {
      "actionId": "pick-1765345890123",  ★ 발행 원문의 actionId와 동일 — 추적 매칭 키
      "actionType": "pick",
      "actionStatus": "RUNNING"          // 픽업 실행 중 — 완료 시 FINISHED 전이
    }
  ],
  "nodeStates": [],                       // 액션 전용 order — 노드/엣지 진행 없음
  "edgeStates": [],
  "errors": []
}`,
          note: 'actionStatus 전이: WAITING → INITIALIZING → RUNNING → FINISHED',
        },
      ],
    },
    {
      kind: 'topic',
      id: 'connection',
      nav: 'connection — 접속 상태',
      heading: 'connection — 접속 상태 보고',
      direction: 'in',
      topicTemplate: 'uagv/v2/tusk/{serialNumber}/connection',
      qos: '—',
      summary:
        'TUSK AMR의 접속 상태 보고 토픽. ONLINE / OFFLINE / CONNECTIONBROKEN 상태가 보고되며, 백엔드는 이를 근거로 로봇 연결 이상을 감지한다.',
      streamIntervalMs: 4000,
      bullets: [
        '송신자는 TUSK AMR, 수신자는 관제 백엔드.',
        'connection은 order의 응답이 아니라 브로커 세션 기준 접속 상태를 보고한다.',
      ],
      tables: [
        {
          id: 'tusk-connection-top',
          caption: 'connection 메시지 구조',
          columns: [
            { key: 'field', label: '필드' },
            { key: 'type', label: '타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['headerId / timestamp / version', '—', 'order와 동일 공통 헤더'],
            ['manufacturer / serialNumber', 'String', '"tusk" / 시리얼'],
            ['connectionState', 'String', '{ONLINE, OFFLINE, CONNECTIONBROKEN}'],
          ],
        },
      ],
      examples: [
        {
          id: 'tusk-connection-online',
          title: 'connection 온라인 보고',
          badge: 'ONLINE',
          json: `{
  "headerId": 1765345800000,
  "timestamp": "2026-12-09T02:30:00.000Z",
  "version": "2.0.0",
  "manufacturer": "tusk",
  "serialNumber": "tusk-001",
  "connectionState": "ONLINE"
}`,
        },
      ],
    },
    {
      kind: 'example',
      id: 'task-flow',
      nav: '태스크 페이즈 흐름',
      heading: '태스크 페이즈 흐름 — PDT-A1B2C3D4',
      summary:
        'TUSK tusk-001이 warehouse 맵에서 태스크 PDT-A1B2C3D4(픽업 5 → 드롭 9)를 수행할 때 발행되는 order의 페이즈 구조다. 하나의 태스크는 [이동→픽업, 픽업, 이동→드롭, 드롭] 4개 페이즈로 분해되어 순차 발행된다.',
      blocks: [
        {
          type: 'table',
          table: {
            id: 'tusk-phases',
            columns: [
              { key: 'phase', label: '페이즈' },
              { key: 'orderId', label: 'orderId' },
              { key: 'updateId', label: 'orderUpdateId' },
              { key: 'content', label: '내용' },
            ],
            rows: [
              ['P0', 'PDT-A1B2C3D4-P0', '7', '이동 — 출발 노드 1 → 픽업 노드 5 (nodes 2개 + edges 1개)'],
              ['P1', 'PDT-A1B2C3D4-P1', '8', '픽업 — 노드 5 제자리 pick 액션 (edges [])'],
              ['P2', 'PDT-A1B2C3D4-P2', '9', '이동 — 픽업 노드 5 → 드롭 노드 9'],
              ['P3', 'PDT-A1B2C3D4-P3', '10', '드롭 — 노드 9 제자리 drop 액션 (edges [])'],
            ],
            note: 'orderUpdateId는 로봇별 단조 증가 카운터로 페이즈마다 +1씩 올라간다. 발행 페이즈 사이에는 태스크 취소 instantActions({taskId}-cancel)을 언제든 끼워 넣을 수 있다.',
          },
        },
        {
          type: 'bullets',
          items: [
            'P0의 첫 노드 nodePosition은 로봇 라이브 좌표로 자동 교체된다.',
            '단일 노드 액션 페이즈(P1·P3)는 sequenceId를 0부터 다시 시작하고 edges는 []다.',
            '충전 페이즈는 태스크와 별도로 charge-start-{ts} orderId로 발행되며, 도착 방위 +90°(π/2 rad) 보정이 붙는다.',
            '완료 판정은 state 관측으로 수행한다 — MOVE는 IDLE + lastNodeId == 목표 노드, PICK/DROP은 actionStatus FINISHED.',
          ],
        },
        {
          type: 'note',
          title: '발행 원문',
          text: '각 페이즈의 발행 원문과 응답 state 원문은 인터페이스 페이지(order / state)의 예시 섹션에 그대로 수록되어 있다.',
        },
      ],
    },
  ],
};
