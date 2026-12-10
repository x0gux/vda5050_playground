/**
 * KUKA VDA5050 벤더 데이터 — 루트 kuka.html 원문 매뉴얼(V1.4 개정 이력 기준)을
 * 공통 섹션 구조로 옮긴 것이다. 작성 부서/작성자는 원문에 없으므로 null(—)로 둔다.
 */

import type { VendorDef } from '../../types/vda';

export const KUKA_VENDOR: VendorDef = {
  id: 'kuka',
  name: 'KUKA',
  shortLabel: 'KUKA AMR · VDA5050',
  badge: 'VDA5050 v2.0.0',
  pageTitle: 'KUKA VDA5050 AMR 인터페이스 표준',
  docTitle: 'KUKA VDA5050 프로토콜 매뉴얼 (한국어판)',
  summary:
    '타사 군집 제어 시스템(RCS/FMS)과 KUKA 자율주행 모바일 로봇(AMR) 간의 MQTT 기반 통신 인터페이스 및 작업·상태 제어 규격서. VDA 5050 v2.0.0을 기반으로 위치 측위, 상호작용, 통신 프로토콜을 규정한다.',
  meta: {
    title: 'KUKA VDA5050 AMR 인터페이스 표준',
    version: 'V1.4',
    department: null,
    author: null,
    date: '2025.08.01',
  },
  defaultSerial: '7567',
  liveBrokerUrl: 'ws://broker.example.com:9001',
  topicCountLabel: '6종',
  transportLabel: '발행 order · instantActions / 보고 state · visualization · connection · factsheet',
  qosLabel: '전 토픽 QoS 0',
  successRuleLabel: 'AMR 수락 3조건 충족 + state.actionStates FINISHED',
  sections: [
    {
      kind: 'guide',
      id: 'overview',
      nav: '문서 개요',
      heading: '문서 개요 · 개정 이력',
      summary:
        '본 표준은 서드파티 군집 관리 시스템(FMS)이 KUKA의 AMR을 제어하고 사내 물류 이송 시나리오를 충족할 수 있도록 모바일 로봇 장비의 통신 관련 사항을 규정한다. VDA 5050 버전 2.0.0을 기반으로 하며, 위치 측위·상호작용·제어를 위한 통신 프로토콜 규격을 포함한다.',
      blocks: [
        {
          type: 'note',
          title: '문서 기준',
          text: '문서 버전 V1.0 (24.01.2025) 표기 · 기준 표준 VDA 5050 v2.0.0 · 대상 장비 KUKA AMR / AGV · 전체 11개 장',
        },
        {
          type: 'h3',
          text: '버전 정보 설명',
        },
        {
          type: 'table',
          table: {
            id: 'kuka-revisions',
            columns: [
              { key: 'version', label: '개정 버전' },
              { key: 'date', label: '일자' },
              { key: 'change', label: '변경 내용 설명' },
            ],
            rows: [
              ['v1.0', '2024-04-07', '문서 최초 작성'],
              ['v1.1', '—', '랙/브래킷 통과(cross-through rack/bracket) 관련 속성 이름 수정'],
              ['v1.2', '2024-08-23', '랙/브래킷 통과 명령 수정 및 modelType 속성 추가'],
              ['V1.3', '2025-07-15', 'setEdgeAdditionalAttribute에 startpoint 속성 및 장애물 계획(obstacle plan) 추가'],
              ['V1.4', '2025-08-01', 'liftAndSlide 명령 추가'],
            ],
            note: '원문 표에는 작성자 열이 있으나 모든 행이 "-"로 비어 있다.',
          },
        },
      ],
    },
    {
      kind: 'guide',
      id: 'terms',
      nav: '용어 정의 및 약어',
      heading: '용어 정의 및 약어',
      summary: '군집 제어 인터페이스에서 사용하는 명칭의 정의와 약어를 정리한다.',
      blocks: [
        {
          type: 'table',
          table: {
            id: 'kuka-terms',
            caption: '용어 정의',
            columns: [
              { key: 'name', label: '명칭' },
              { key: 'def', label: '정의' },
            ],
            rows: [
              ['중앙 제어 (Central control)', '발행된 기능 모듈을 지칭하는 로봇 군집 관리 및 제어 기능'],
              ['장비 (Equipment)', '일반적으로 AGV 등 로봇 장치를 통칭'],
              ['모바일 로봇 (Mobile robot)', '사내 물류·지능형 창고에 적용되며 배터리로 구동되고 비접촉 유도 장치를 갖춘 무인 자동 운반 차량'],
              ['로봇 군집 관리 시스템 (FMS)', '로봇을 관리·제어하고 이동, 핸들링, 충전 등의 명령 발행 기능을 제공하는 시스템'],
              ['지면 코드 (Ground code)', '차량의 자세(포즈)를 식별·측위하기 위해 바닥에 부착하는 2차원 코드'],
              ['적재물 코드 (Goods code)', '차량이 랙 번호와 랙 자세를 식별하도록 랙 하단에 부착하는 2차원 코드'],
              ['VDA-5050 표준 프로토콜', 'AGV/AMR과 군집 제어 시스템 간 통신을 위한 표준 프로토콜'],
            ],
          },
        },
        {
          type: 'table',
          table: {
            id: 'kuka-abbr',
            caption: '약어',
            columns: [
              { key: 'abbr', label: '약어' },
              { key: 'meaning', label: '의미' },
            ],
            rows: [
              ['RCS', 'Robots Control Service (로봇 제어 서비스)'],
              ['AGV', 'Automated Guided Vehicle (자동 유도 차량, 모바일 로봇과 동일한 의미로 사용)'],
              ['SLAM', 'Simultaneous Localization and Mapping (동시 위치 추정 및 지도 작성 측위·내비게이션 방식)'],
            ],
          },
        },
      ],
    },
    {
      kind: 'guide',
      id: 'positioning',
      nav: '위치 측위 기본 요소',
      heading: '위치 측위 기본 요소 명세',
      summary:
        '모바일 로봇의 자세 좌표계에 사용되는 위치 측위 시스템, 물리량 단위 및 물리 측정 규칙을 정의한다.',
      blocks: [
        {
          type: 'h3',
          text: '기본 사양',
        },
        {
          type: 'p',
          text: '자세 좌표계는 X, Y 좌표계 기준으로 표준화되며, 차량의 방향(각도) 도식에서 사각형은 AGV를 나타내고 화살표는 차량 전면(헤드) 방향을 나타낸다.',
        },
        {
          type: 'h3',
          text: 'QR 코드 표준',
        },
        {
          type: 'p',
          text: 'AGV 위치 정보는 (x, y, θ)로 구성되며, 지면 2차원 코드를 비콘(Beacon)으로 활용해 전역 위치 측위를 수행한다. 2차원 코드에는 방향을 나타내는 X·Y 화살표가 표시된다.',
        },
        {
          type: 'bullets',
          items: [
            'AGV의 각도(θ) 정보는 차량 전면이 가리키는 방향에 의해 결정된다.',
            '예시: 차량 전면이 +X축 방향을 향하면 현재 AGV 각도는 0 rad, +Y축 방향을 향하면 π/2 rad이다.',
            'QR 코드 배치 시 QR 코드의 좌표계가 맵(Map) 좌표계와 일치하도록 해야 한다.',
          ],
        },
      ],
    },
    {
      kind: 'guide',
      id: 'network',
      nav: '네트워크 · 연결 구조',
      heading: '기본 네트워크 요구사항 · 상호 연결 구조',
      summary:
        'RCS 플랫폼과 AGV 장비 간의 통신은 TCP/IP 모델 기반 위에서 MQTT 3.1.1 네트워크 통신 프로토콜을 사용한다.',
      blocks: [
        {
          type: 'h3',
          text: '전송 프로토콜',
        },
        {
          type: 'bullets',
          items: [
            '네트워크 계층: IP 프로토콜 지원',
            '전송 계층: TCP 프로토콜 지원',
            '프로토콜 계층: MQTT 3.1.1 버전 프로토콜 지원',
          ],
        },
        {
          type: 'table',
          table: {
            id: 'kuka-network-quality',
            caption: '전송 품질 요구 기준',
            columns: [
              { key: 'item', label: '항목' },
              { key: 'req', label: '요구 기준' },
            ],
            rows: [
              ['최대 네트워크 지연 시간(Latency)', '≤ 200ms'],
              ['지연 지터(Delay Jitter) 상한', '≤ 100ms'],
              ['최대 패킷 손실률', '≤ 0.1%'],
              ['패킷 오류율 상한', '≤ 0.01%'],
              ['무선 로밍 전환 시간', '< 200ms'],
            ],
          },
        },
        {
          type: 'h3',
          text: '상호 연결 구성도',
        },
        {
          type: 'bullets',
          items: [
            'AGV와 RCS(MC)는 MQTT 브로커(MQTT-Broker)에 연결해 해당 토픽(Topic)을 구독(Subscribe)·발행(Publish)한다.',
            'AGV는 상태 및 시각화 메시지를 MQTT 브로커에 실시간으로 보고하며, 해당 토픽을 구독 중인 RCS 및 시각화 플랫폼이 이를 처리한다.',
          ],
        },
      ],
    },
    {
      kind: 'guide',
      id: 'comm-rules',
      nav: '통신 규칙 · 토픽 구조',
      heading: '합의 기준 — 통신 규칙 · 토픽 · 메시지 헤더',
      summary:
        'RCS 플랫폼과 AGV 간의 상호작용은 MQTT 3.1.1 전송 프로토콜과 JSON 메시지의 조합으로 이루어지며, QoS와 브로커를 통해 메시지 품질을 보장한다.',
      blocks: [
        {
          type: 'bullets',
          items: [
            'RCS가 메시지를 전송했음에도 플랫폼에 보고된 상태가 업데이트되지 않으면 메시지를 재전송해야 한다.',
            'AGV는 동일한 orderId 및 sequenceId를 가진 작업을 필터링(중복 처리 방지)할 의무가 있다.',
            '작업 제어 메시지는 대역폭 절감을 위해 장비가 작업 완료를 보고할 때까지 동일 메시지를 주기적으로 재전송할 필요가 없다.',
          ],
        },
        {
          type: 'h3',
          text: 'MQTT 토픽(Topic) 구조',
        },
        {
          type: 'code',
          title: 'MQTT 토픽 구조',
          json: 'interfaceName/majorVersion/manufacturer/serialNumber/subtopic\n\n예시: 차량 번호 7567인 AGV가 VDA5050 v2.0.0으로 order 메시지를 구독하는 토픽\nuagv/v2/kuka/7567/order',
        },
        {
          type: 'table',
          table: {
            id: 'kuka-topic-parts',
            caption: '표 7-1 MQTT 토픽 구조 구성',
            columns: [
              { key: 'elem', label: '토픽 요소' },
              { key: 'type', label: '데이터 타입' },
              { key: 'def', label: '정의' },
            ],
            rows: [
              ['interfaceName', 'string', '기본값 uagV (예시에서는 소문자 uagv 사용)'],
              ['majorVersion', 'string', '채택된 VDA 2.0.0 표준 기준 기본값 v2'],
              ['manufacturer', 'string', 'AGV 제조사 기본값 Kuka (예시에서는 kuka)'],
              ['serialNumber', 'string', '고유 일련번호 — 차량 번호를 고유 일련번호로 사용'],
              ['subTopic', 'string', 'order, state 등 하위 토픽 유형'],
            ],
          },
        },
        {
          type: 'table',
          table: {
            id: 'kuka-topic-map',
            caption: '표 7-2 메시지 유형별 토픽 정의',
            columns: [
              { key: 'sub', label: 'subTopic' },
              { key: 'tx', label: '송신자' },
              { key: 'rx', label: '수신자' },
              { key: 'qos', label: 'QoS' },
              { key: 'schema', label: '스키마 옵션' },
            ],
            rows: [
              ['order', 'RCS', 'AGV', '0', 'order.schema'],
              ['instantActions', 'RCS', 'AGV', '0', 'instantActions.schema'],
              ['state', 'AGV', 'RCS', '0', 'state.schema'],
              ['visualization', 'AGV', '—', '0', 'visualization.schema (yes)'],
              ['connection', 'Broker / AGV', 'RCS', '0', 'connection.schema'],
              ['factsheet', 'AGV', 'RCS', '0', 'factsheet.schema (yes)'],
            ],
            note: 'connection 동작: AMR 전원이 켜지고 소프트웨어가 정상 시작되어 브로커에 연결되면 connection 필드가 online으로 변경되며 한 번만 전송된다. 전원이 꺼져 오프라인이 되면 MQTT 서버가 해당 IP의 오프라인 신호를 전송한다.',
          },
        },
        {
          type: 'h3',
          text: '메시지 헤더',
        },
        {
          type: 'p',
          text: '각 하위 토픽의 JSON 메시지는 공통 메시지 헤더로 시작한다. 헤더는 별도의 중첩 객체가 아닌 개별 최상위 요소들로 구성된다.',
        },
        {
          type: 'table',
          table: {
            id: 'kuka-header',
            caption: '표 7-3 공용 메시지 헤더',
            columns: [
              { key: 'field', label: '식별자' },
              { key: 'type', label: '데이터 포맷' },
              { key: 'desc', label: '설명' },
            ],
            rows: [
              ['headerId', 'uint32', '메시지 전송마다 증가하는 헤더 ID(전달 성공 여부와 무관). subTopic별로 별도 관리'],
              ['timestamp', 'string', 'ISO 8601 UTC 시간 형식 YYYY-MM-DDTHH:mm:ss.ssZ (예: "2023-02-18T11:40:03.12Z")'],
              ['version', 'string', '프로토콜 버전 번호 [Major].[Minor].[Patch] (예: 2.0.0)'],
              ['manufacturer', 'string', 'AGV 제조사 (예: Kuka)'],
              ['serialNumber', 'string', 'AGV 차량 번호 (예: 7567)'],
            ],
          },
        },
      ],
    },
    {
      kind: 'topic',
      id: 'order',
      nav: 'order — 작업 제어',
      heading: 'order — 작업 제어(Task Control)',
      direction: 'out',
      topicTemplate: 'uagv/v2/kuka/{serialNumber}/order',
      qos: 'QoS 0',
      schema: 'order.schema',
      summary:
        'RCS가 AGV에 작업을 발행하는 토픽. 작업의 기본 구조는 노드(Nodes)와 경로 세그먼트(Edges)로 구성되며, AGV는 노드와 경로 세그먼트를 순회해 작업을 완료한다. 배열 내 요소 순서가 이동 순서를 결정한다.',
      bullets: [
        '유효한 작업에는 최소 1개 이상의 노드가 있어야 하며, 경로 세그먼트(엣지) 개수는 노드 수 − 1이어야 한다.',
        '작업의 첫 번째 노드는 AGV가 이미 해당 노드에 위치하거나 허용 오차 범위 내에 있어 접근 가능해야 한다.',
        '노드와 엣지 모두 released 불리언 속성을 가진다. 엣지는 시작·끝 노드가 모두 released=true일 때만 릴리스될 수 있다.',
        '작업은 릴리스 여부에 따라 기본 경로(Base path)와 예측 경로(Horizon)로 나뉜다. 기본 경로는 확정된 작업이고, 예측 경로는 변경될 수 있는 임시 구간이다.',
        'AGV는 기본 경로의 마지막 릴리스 노드(의사결정 지점)에서 정차한다. 연속 주행하려면 의사결정 지점 도달 전에 작업을 업데이트해야 한다.',
        '순차 순환(예: Node 1 → Node 2 → Node 1)을 허용하기 위해 sequenceId는 교대로 증가한다(첫 노드 0, 첫 엣지 1, 두 번째 노드 2 …).',
        '무선 기반 MQTT는 비동기 프로토콜이므로 기본 경로는 변경하지 않아야 하며, RCS는 AGV가 기본 경로 작업을 끝까지 수행한다고 가정할 수 있다.',
      ],
      tables: [
        {
          id: 'kuka-order-top',
          caption: '표 8-1 작업 메시지 구조표',
          columns: [
            { key: 'field', label: 'JSON 구조' },
            { key: 'type', label: '데이터 타입' },
            { key: 'desc', label: '설명' },
            { key: 'req', label: '선택 여부' },
          ],
          rows: [
            ['header', '—', '표 7-3 공용 메시지 헤더 참조', '필수'],
            ['orderId', 'string', '동일 비즈니스에 속한 여러 작업 메시지를 식별하는 작업 ID', '필수'],
            ['orderUpdateId', 'uint32', '작업 업데이트 ID. 동일 작업의 업데이트 ID는 순차 증가하며 하위 작업 메시지를 구분', '필수'],
            ['zoneSetId', 'string', 'AGV가 위치할 영역 맵의 고유 식별자. 현재 KUKA AGV에서는 미사용', '선택'],
            ['nodes', '[node] array', '노드 배열. 각 작업 메시지는 최소 1개 이상의 노드를 포함', '필수'],
            ['edges', '[edge] array', '경로 세그먼트 배열. 노드가 1개뿐인 작업에서는 생략 가능. 개수는 노드 수보다 1 적어야 함', '필수/조건부'],
          ],
        },
        {
          id: 'kuka-node',
          caption: '표 8-2 작업 메시지 노드 구조표',
          columns: [
            { key: 'field', label: 'JSON 구조' },
            { key: 'type', label: '데이터 타입' },
            { key: 'desc', label: '설명' },
            { key: 'req', label: '선택' },
          ],
          rows: [
            ['nodeId', 'string', '노드 고유 식별자', '필수'],
            ['sequenceId', 'uint32', '노드 순번. 해당 노드로 끝나는 경로 세그먼트 번호보다 정확히 1 커야 함. 작업 업데이트(orderId 갱신) 시에만 초기화 허용', '필수'],
            ['nodeDescription', 'string', '노드 설명', 'yes'],
            ['released', 'boolean', 'true: 릴리스됨(AGV 통과 필수) / false: 미릴리스(AGV 도달 불가)', '필수'],
            ['nodePosition.x', 'float64', '맵 좌표계 기준 X 위치 [m]', '필수'],
            ['nodePosition.y', 'float64', '맵 좌표계 기준 Y 위치 [m]', '필수'],
            ['nodePosition.theta', 'float64', '맵 노드 기준 절대 각도 [rad], 범위 (−π, π]. AGV가 자율 회전하지 않으므로 도달 가능 각도여야 함', '선택'],
            ['nodePosition.allowedDeviationXY', 'float64', 'XY 방향 위치 허용 오차 [m]. 0이면 제조사 기본 허용 오차 적용', 'yes'],
            ['nodePosition.allowedDeviationTheta', 'float64', '각도 허용 오차 [rad]. 0이면 제조사 기본 허용 오차 적용', 'yes'],
            ['nodePosition.mapId', 'string', '노드가 위치한 맵 ID', 'yes'],
            ['nodePosition.mapDescription', 'string', '맵 설명', 'yes'],
            ['actions', '[action] array', '해당 노드에서 수행할 동작 배열', 'yes'],
          ],
          note: 'AGV는 수신한 작업의 첫 번째 노드 mapId가 현재 위치의 mapId와 일치하는지 검증한다. 일치하지 않으면 작업을 폐기하고 경보(Alert)를 발생시킨다.',
        },
        {
          id: 'kuka-actions',
          caption: '표 8-3 "action" 메시지 지원 범위',
          columns: [
            { key: 'action', label: 'action' },
            { key: 'param', label: '파라미터' },
            { key: 'instant', label: 'instant' },
            { key: 'node', label: 'node' },
            { key: 'edge', label: 'edge' },
            { key: 'memo', label: '비고' },
          ],
          rows: [
            ['startPause', '—', '지원', '미지원', '미지원', '—'],
            ['stopPause', '—', '지원', '미지원', '미지원', '—'],
            ['startCharging', '표 8-4 참조', '미지원', '지원', '미지원', '—'],
            ['stopCharging', '—', '미지원', '지원', '미지원', '—'],
            ['initPosition', 'x, y, theta (float64), mapId, lastNodeId (string)', '지원', '지원(엘리베이터 포인트용)', '미지원', '—'],
            ['pick', '표 8-5 참조', '미지원', '지원', '미지원', '—'],
            ['drop', '표 8-5 참조', '미지원', '지원', '미지원', '—'],
            ['cancelOrder', '—', '지원', '미지원', '미지원', '—'],
            ['factsheetRequest', '—', '미지원', '미지원', '미지원', '현재 미지원'],
            ['rotateLoad (커스텀)', 'rotationType ("ABSOLUTE"/"RELATIVE"), angle (double)', '미지원', '지원', '미지원', '적재 랙 회전'],
            ['setEdgeAdditionalAttribute (커스텀)', 'endNodeHasContainer, modelName, modelType, startNodeType/endNodeType, 안전 거리, edgeAttribute 등', '미지원', '미지원', '지원', 'modelType: RACK(저장 랙) / BRACKET(지면 고정 브래킷)'],
            ['liftAndSlide', 'liftPosition, liftSequence, slidePosition, slideSequence, plcCase (float64)', '지원', '지원', '지원', 'liftSequence < slideSequence이면 리프트 완료 후 슬라이드 실행'],
          ],
        },
        {
          id: 'kuka-charging-params',
          caption: '표 8-4 충전 시작(startCharging) 파라미터',
          columns: [
            { key: 'param', label: '파라미터' },
            { key: 'type', label: '데이터 타입' },
            { key: 'req', label: '선택 여부' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['targetX', 'float64', '선택', '충전 파일(Charging pile)의 전역 X 좌표'],
            ['targetY', 'float64', '선택', '충전 파일(Charging pile)의 전역 Y 좌표'],
          ],
        },
        {
          id: 'kuka-pickdrop-params',
          caption: '표 8-5 픽/드롭(pick/drop) 파라미터',
          columns: [
            { key: 'param', label: '파라미터' },
            { key: 'type', label: '데이터 타입' },
            { key: 'req', label: '선택 여부' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['stationType', 'String', '필수', '브래킷(브래킷 스테이션) 진입 시 "TRAYHOLDER", 그 외에는 빈 값'],
            ['stationName', 'String', '선택', '브래킷 스테이션 모델명. SLAM 내비게이션에서 모델 파일로 브래킷 인식 후 진입(예: TRAYHOLDER_XYZ). 랙 진입 시 빈 값 가능'],
            ['loadType', 'String', '필수', 'Enum{QRCODE, NOQRCODE} (기본값 NOQRCODE). QRCODE: 비전 모듈로 적재물 코드 인식 및 loadId·loadOrientation 검증. NOQRCODE: 검증 없이 즉시 리프트'],
            ['loadName', 'String', '선택', '저장 랙/팔레트 모델명. 정밀 측위(SLAM/QR) 및 안전 윤곽 확장(QR)에 사용'],
            ['loadId', 'String', '선택', '저장 랙 코드 ID. 지정 시 비전 시스템으로 현재 랙 코드를 감지·검증'],
            ['loadOrientation', 'float', '선택', '저장 랙의 전역 방향. 지정 시 랙 코드 인식 후 올바른 방향인지 검증'],
          ],
          note: 'pick/drop 시나리오: 랙→브래킷 drop은 stationType "TRAYHOLDER", 빈 차량 브래킷 pick은 loadType NOQRCODE, 랙 인식 pick/drop은 loadType QRCODE를 사용한다. 비맵(Non-map) 버전에서는 setEdgeAdditionalAttribute의 startNode* 속성과 startNodeType/endNodeType(SLAM↔QRCODE) 지정이 필요하다.',
        },
        {
          id: 'kuka-edge',
          caption: '표 8-6 작업 메시지 경로 세그먼트 구조표',
          columns: [
            { key: 'field', label: 'JSON 구조' },
            { key: 'type', label: '데이터 타입' },
            { key: 'desc', label: '설명' },
            { key: 'req', label: '선택' },
          ],
          rows: [
            ['edgeId', 'string', '고유 경로 세그먼트 ID', '필수'],
            ['sequenceId', 'Integer', '경로 세그먼트 번호. 시작 노드 번호보다 정확히 1 커야 함. 작업 업데이트 시에만 초기화 허용', '필수'],
            ['edgeDescription', 'string', '경로 세그먼트 설명', 'yes'],
            ['released', 'boolean', 'true: 릴리스됨(시작·끝 노드 모두 released여야 함) / false: 미릴리스', '필수'],
            ['startNodeId', 'string', '시작 노드 ID', '필수'],
            ['endNodeId', 'string', '끝 노드 ID', '필수'],
            ['maxSpeed', 'float64', '해당 경로 세그먼트 최대 허용 속도 [m/s]. 미전송 시 장비 기본값 사용', 'yes'],
            ['orientation', 'float64', '경로 세그먼트 상의 AGV 방향. 0은 기본 주행 방향(전진)', 'yes'],
            ['orientationType', 'string', '{GLOBAL, TANGENTIAL} 열거형. 미전송 시 기본값 "TANGENTIAL"', 'yes'],
            ['rotationAllowed', 'boolean', '회전 허용 여부(미전송 시 허용). 현재 KUKA AGV는 경로 주행 중 측방향 회전 불가', 'yes'],
            ['maxRotationSpeed', 'float64', '최대 회전 속도. 미전송 시 장비 기본값 사용', 'yes'],
            ['trajectory', 'JSON object', '해당 엣지의 궤적 객체', 'yes'],
          ],
          note: '차동구동 차량은 경로 방향을 따라 전진·후진만 가능하다. orientationType이 GLOBAL이면 orientation은 경로 세그먼트 각도 또는 각도+π, TANGENTIAL이면 0.0은 전진, π는 후진을 의미한다.',
        },
        {
          id: 'kuka-trajectory',
          caption: '표 8-7 궤적(trajectory) 정보 구조표',
          columns: [
            { key: 'field', label: 'JSON 구조' },
            { key: 'type', label: '데이터 타입' },
            { key: 'desc', label: '설명' },
            { key: 'req', label: '선택' },
          ],
          rows: [
            ['degree', 'float64', '범위 [1 − ∞]. 곡선 제어점 수 관련 차수', 'yes'],
            ['knotVector', 'array [float64]', '범위 [0.0 − 1.0]. 노트 벡터, 개수는 제어점 수 + degree + 1', 'yes'],
            ['controlPoints[].x', 'float64', '월드 좌표계 기준 X 좌표', '필수'],
            ['controlPoints[].y', 'float64', '월드 좌표계 기준 Y 좌표', '필수'],
            ['controlPoints[].weight', 'float64', '가중치. 미정의 시 기본값 1.0', 'yes'],
          ],
          note: '곡선 주행이 포함된 작업은 trajectory 필드에 곡선 정보(곡선 스킴, Curve Scheme)를 명시해야 한다.',
        },
      ],
      examples: [
        {
          id: 'kuka-order-charging-start',
          title: '충전 시작 order',
          badge: 'startCharging',
          json: `{
  "headerId": 1,
  "timestamp": "2024-04-15T08:20:04.04Z",
  "version": "2.0.0",
  "manufacturer": "kuka",
  "serialNumber": "7567",
  "orderId": "ae5eba7d-d239-4558-95f9-d94200fa990f",
  "orderUpdateId": 0,
  "nodes": [
    {
      "nodeId": "1",
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 0, "y": 0, "mapId": "" },
      "actions": []
    },
    {
      "nodeId": "2",
      "sequenceId": 2,
      "released": true,
      "nodePosition": { "x": 1.2, "y": 0, "mapId": "" },
      "actions": [
        {
          "actionType": "startCharging",
          "actionId": "80aa3b4e-cef1-4760-9488-84a3a2ff2e56",
          "blockingType": "HARD",
          "actionParameters": [
            { "key": "targetX", "value": 2.4 },
            { "key": "targetY", "value": 0 }
          ]
        }
      ]
    }
  ],
  "edges": [
    {
      "edgeId": "1_2",
      "sequenceId": 1,
      "released": true,
      "startNodeId": "1",
      "endNodeId": "2",
      "maxSpeed": 1.5,
      "orientation": 0.0,
      "orientationType": "TANGENTIAL",
      "actions": []
    }
  ]
}`,
        },
      ],
      builder: {
        fields: [
          { key: 'serialNumber', label: '시리얼 번호', type: 'text', default: '7567' },
          { key: 'orderId', label: 'orderId', type: 'text', default: '', hint: '비우면 자동 생성' },
          { key: 'orderUpdateId', label: 'orderUpdateId', type: 'number', default: '0' },
        ],
        presets: [
          {
            id: 'charging-start',
            label: '충전 시작 (Node1 → Node2)',
            json: `{
  "orderId": "{orderId}",
  "orderUpdateId": {orderUpdateId},
  "nodes": [
    {
      "nodeId": "1",
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 0, "y": 0, "mapId": "" },
      "actions": []
    },
    {
      "nodeId": "2",
      "sequenceId": 2,
      "released": true,
      "nodePosition": { "x": 1.2, "y": 0, "mapId": "" },
      "actions": [
        {
          "actionType": "startCharging",
          "actionId": "80aa3b4e-cef1-4760-9488-84a3a2ff2e56",
          "blockingType": "HARD",
          "actionParameters": [
            { "key": "targetX", "value": 2.4 },
            { "key": "targetY", "value": 0 }
          ]
        }
      ]
    }
  ],
  "edges": [
    {
      "edgeId": "1_2",
      "sequenceId": 1,
      "released": true,
      "startNodeId": "1",
      "endNodeId": "2",
      "maxSpeed": 1.5,
      "orientation": 0.0,
      "orientationType": "TANGENTIAL",
      "actions": []
    }
  ]
}`,
          },
          {
            id: 'charging-stop',
            label: '충전 종료 (단일 노드)',
            json: `{
  "orderId": "{orderId}",
  "orderUpdateId": {orderUpdateId},
  "nodes": [
    {
      "nodeId": "2",
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 1.2, "y": 0, "mapId": "" },
      "actions": [
        {
          "actionType": "stopCharging",
          "actionId": "ae5eba7d-d239-4558-95f9-d94200fa990f",
          "blockingType": "HARD",
          "actionParameters": []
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
      nav: 'instantActions — 즉시 동작',
      heading: 'instantActions — 즉시 동작 제어',
      direction: 'out',
      topicTemplate: 'uagv/v2/kuka/{serialNumber}/instantActions',
      qos: 'QoS 0',
      schema: 'instantActions.schema',
      summary:
        '비상 정지 등 AGV의 운영 상태를 즉시 변경하기 위해 발행하는 토픽. 즉시 동작은 현재 AGV가 실행 중인 작업과 충돌하지 않아야 한다(예: 작업이 이동을 제어할 때 instantAction이 리프트를 제어하는 식의 충돌 방지).',
      bullets: [
        'startPause: AGV 일시 정지 — 즉시 정지 후 작업을 보류하고 일시 정지 상태를 보고한다.',
        'stopPause: AGV 일시 정지 해제 — 보류된 작업을 재개하고 일시 정지 상태를 해제한다.',
        'cancelOrder: 작업 취소 — 제동 성능에 따라 가장 가까운 노드에서 정차하고, 미시작 동작은 actionState "failed"로 보고된다.',
        'cancelOrder 수신 시 진행 중인 동작은 취소를 시도하고 "failed"를 보고하며, 모든 동작이 취소/완료된 뒤 차량 정지 상태에서 "finished"를 보고한다.',
      ],
      tables: [
        {
          id: 'kuka-instant-top',
          caption: '표 9-1 즉시 동작 메시지 구조표',
          columns: [
            { key: 'field', label: 'JSON 구조' },
            { key: 'type', label: '데이터 타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['header', '—', '7.3 메시지 헤더 참조'],
            ['actions', '[action] array', '9.1 동작 참조 — actionType, actionId, blockingType, actionParameters'],
          ],
        },
      ],
      examples: [
        {
          id: 'kuka-instant-cancel',
          title: 'cancelOrder 즉시 동작',
          badge: 'cancelOrder',
          json: `{
  "headerId": 12,
  "timestamp": "2024-04-15T08:22:10.00Z",
  "version": "2.0.0",
  "manufacturer": "kuka",
  "serialNumber": "7567",
  "actions": [
    {
      "actionType": "cancelOrder",
      "actionId": "c0a1b2c3-d239-4558-95f9-d94200fa990f",
      "blockingType": "NONE",
      "actionParameters": []
    }
  ]
}`,
          note: '취소 후 상태 메시지의 orderId·orderUpdateId는 취소 메시지와 일치하며, nodeState·edgeState는 초기화되고 lastNodeId·lastNodeSequenceId·actionState는 유지된다(미완료 동작은 failed 처리).',
        },
      ],
      builder: {
        fields: [
          { key: 'serialNumber', label: '시리얼 번호', type: 'text', default: '7567' },
          {
            key: 'actionType',
            label: 'actionType',
            type: 'select',
            options: ['cancelOrder', 'startPause', 'stopPause'],
            default: 'cancelOrder',
          },
        ],
        presets: [],
      },
    },
    {
      kind: 'topic',
      id: 'state',
      nav: 'state — 상태 보고',
      heading: 'state — 상태 보고 및 시각화 메시지',
      direction: 'in',
      topicTemplate: 'uagv/v2/kuka/{serialNumber}/state',
      qos: 'QoS 0',
      schema: 'state.schema',
      summary:
        'AGV 상태는 state 토픽으로만 전송된다. 특별한 상태 변화가 없으면 30초마다 고정 주기로 보고하며, 새 작업 수신·적재 상태 변경·오류 발생·노드 통과·운영 모드 변경 등의 조건에서는 즉시 보고한다. 동시에 여러 조건이 충족돼도 대역폭 절약을 위해 1회만 보고한다.',
      streamIntervalMs: 3000,
      streamNote: '원문 기준 30초 주기 — 플레이그라운드 데모에서는 3초로 압축해 스트리밍한다.',
      bullets: [
        'AMR 작업 수락 조건: ① operatingMode AUTOMATIC ② errors 비어 있음 ③ safetyState.eStop이 NONE',
        '즉시 보고 시나리오: 새 메시지 수신, 업데이트 작업 수신, 작업 완료 후 갱신, 노드·엣지 통과, 동작 상태 변경, 일시 정지/해제, 취소 절차 완료, 안전 위험 감지, 주 제어 오류, 충전 상태 변경',
      ],
      tables: [
        {
          id: 'kuka-state-top',
          caption: '표 10-1 장비 상태 메시지 구조표',
          columns: [
            { key: 'field', label: '메시지 구조' },
            { key: 'type', label: '데이터 타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['header', '—', '7.3 메시지 헤더 참조'],
            ['orderId', 'string', '현재 실행 중이거나 직전 완료된 작업 ID. 미실행 시 ""'],
            ['orderUpdateId', 'uint32', '작업 업데이트 수락 여부 표시 식별자. 이전 작업 없으면 0'],
            ['zoneSetId', 'string', 'AGV가 현재 사용 중인 맵 ID'],
            ['lastNodeId', 'string', '마지막으로 통과한 노드 ID. 없으면 빈 문자열'],
            ['lastNodeSequenceId', 'uint32', '마지막으로 통과한 노드 sequenceId. 없으면 0'],
            ['nodeStates', '[nodeState] array', '아직 통과해야 할 노드 배열 — 통과한 노드는 제거, 유휴 시 []'],
            ['edgeStates', '[edgeState] array', '아직 통과해야 할 경로 세그먼트 배열 — 통과한 엣지는 제거, 유휴 시 []'],
            ['agvPosition', 'JSON object', '맵 좌표계 기준 AGV 현재 자세'],
            ['velocity', 'JSON object', '차체 좌표계 기준 AGV 속도 (vx, vy, omega — 차동구동은 vy 항상 0)'],
            ['loads', '[load] array', '현재 적재 상태 배열. 빈 배열이면 리프트 플레이트 하단 또는 블라인드 리프팅'],
            ['driving', 'boolean', '이동/회전 중 true, 정지 시 false'],
            ['paused', 'boolean', 'startPause 수신 시 true, stopPause 시 false'],
            ['newBaseRequest', 'boolean', '작업 종료 지점 감속·정지 직전 업데이트 요청 여부'],
            ['actionStates', '[actionState] array', '진행 중·완료·예정 동작 목록'],
            ['batteryState', 'JSON object', '전원 공급 상태 (batteryCharge, batteryVoltage, charging)'],
            ['operatingMode', 'string', '{AUTOMATIC, SEMIAUTOMATIC, MANUAL, SERVICE, TEACHING}'],
            ['errors', '[error] array', '활성 오류 목록. 오류 없으면 []'],
            ['safetyState', 'JSON object', '안전 관련 상태 (eStop, fieldViolation)'],
          ],
        },
        {
          id: 'kuka-state-agvposition',
          caption: '표 10-2 장비 자세 상태(agvPosition) 구조표',
          columns: [
            { key: 'field', label: '필드' },
            { key: 'type', label: '데이터 타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['positionInitialized', 'boolean', '위치 초기화 여부. QR 기반은 최초 QR 스캔 시 자동 초기화, SLAM 기반은 재측위 필요'],
            ['localizationScore', 'float64', '위치 신뢰도 [0, 1] — 기록·표시 용도'],
            ['x, y, theta', 'float64', '맵 좌표계 위치(m) 및 각도([−π … π] rad)'],
            ['mapId, mapDescription', 'string', '맵 코드 및 설명. 미초기화 시 mapId는 빈 값'],
          ],
        },
        {
          id: 'kuka-state-action',
          caption: '표 10-3 장비 동작 상태(actionState) 구조표',
          columns: [
            { key: 'field', label: '필드' },
            { key: 'type', label: '데이터 타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['actionId', 'string', '작업 내 노드/엣지 액션의 actionId와 일치'],
            ['actionType', 'string', '작업 내 액션의 actionType과 일치'],
            ['actionStatus', 'string', '{WAITING, INITIALIZING, RUNNING, PAUSED, FINISHED, FAILED}'],
            ['resultDescription', 'string', '결과 설명'],
          ],
        },
        {
          id: 'kuka-state-battery-error',
          caption: '표 10-4 배터리 · 오류 · 안전 상태 구조표',
          columns: [
            { key: 'field', label: '필드' },
            { key: 'type', label: '데이터 타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['batteryState.batteryCharge', 'float64', '배터리 잔량 [%]'],
            ['batteryState.batteryVoltage', 'float64', '배터리 전압 [V]'],
            ['batteryState.charging', 'boolean', '충전 중 여부 (true: 충전 중)'],
            ['errors[].errorType', 'string', '오류 명칭'],
            ['errors[].errorReferences', 'array', 'referenceKey/referenceValue 객체 배열'],
            ['errors[].errorLevel', 'string', '{WARNING, FATAL} — FATAL은 미해소 시 작업 수행 불가'],
            ['safetyState.eStop', 'string', '{AUTOACK, MANUAL, REMOTE, NONE} — NONE이 정상'],
            ['safetyState.fieldViolation', 'boolean', '안전 영역 침범 여부(장애물 조우 등 시 true)'],
          ],
        },
      ],
      examples: [
        {
          id: 'kuka-state-idle',
          title: '상태 메시지 JSON 예시',
          badge: 'state',
          json: `{
  "headerId": 336,
  "timestamp": "2024-03-09T06:22:10Z",
  "version": "2.0.0",
  "manufacturer": "kuka",
  "serialNumber": "7567",
  "orderId": "8",
  "orderUpdateId": 1,
  "zoneSetId": "",
  "lastNodeId": "3",
  "lastNodeSequenceId": 5,
  "driving": false,
  "paused": false,
  "newBaseRequest": true,
  "operatingMode": "AUTOMATIC",
  "nodeStates": [],
  "edgeStates": [],
  "errors": [],
  "agvPosition": {
    "x": 135.362,
    "y": 100.567,
    "theta": 1.233,
    "mapId": "XY",
    "positionInitialized": true
  },
  "velocity": { "vx": 0, "vy": 0, "omega": 0.000355 },
  "loads": [],
  "batteryState": { "batteryCharge": 80, "charging": false },
  "safetyState": { "eStop": "NONE", "fieldViolation": false }
}`,
        },
      ],
    },
    {
      kind: 'topic',
      id: 'connection',
      nav: 'connection — 접속 상태',
      heading: 'connection — 접속 상태 보고',
      direction: 'in',
      topicTemplate: 'uagv/v2/kuka/{serialNumber}/connection',
      qos: 'QoS 0',
      schema: 'connection.schema',
      summary:
        'AMR 전원이 켜지고 소프트웨어가 정상 시작되어 MQTT 브로커에 연결되면 connection 필드가 online으로 변경되며, 이 필드는 한 번만 전송된다. AMR 전원이 꺼져 오프라인이 되면 MQTT 서버가 특정 IP가 오프라인 상태가 되었음을 알리는 신호를 전송한다.',
      streamIntervalMs: 4000,
      bullets: [
        '송신자는 Broker / AGV, 수신자는 RCS (표 7-2).',
        'VDA5050 표준 연결 상태 값: ONLINE / OFFLINE / CONNECTIONBROKEN',
      ],
      tables: [
        {
          id: 'kuka-connection-top',
          caption: 'connection 메시지 구조',
          columns: [
            { key: 'field', label: '필드' },
            { key: 'type', label: '데이터 타입' },
            { key: 'desc', label: '설명' },
          ],
          rows: [
            ['header', '—', '표 7-3 공용 메시지 헤더 참조'],
            ['connectionState', 'string', '{ONLINE, OFFLINE, CONNECTIONBROKEN} — 브로커 세션 기준 접속 상태'],
          ],
        },
      ],
      examples: [
        {
          id: 'kuka-connection-online',
          title: 'connection 온라인 보고',
          badge: 'ONLINE',
          json: `{
  "headerId": 1,
  "timestamp": "2024-04-15T08:00:00.00Z",
  "version": "2.0.0",
  "manufacturer": "kuka",
  "serialNumber": "7567",
  "connectionState": "ONLINE"
}`,
        },
      ],
    },
    {
      kind: 'guide',
      id: 'errors',
      nav: '오류 정의',
      heading: '오류 정의',
      summary:
        'state.errors 배열로 보고되는 오류의 명칭·등급·참조 정보를 정의한다. errorLevel은 {WARNING, FATAL}이며, FATAL 오류는 미해소 시 작업 수행이 불가능하다.',
      blocks: [
        {
          type: 'table',
          table: {
            id: 'kuka-errors',
            columns: [
              { key: 'type', label: 'errorType' },
              { key: 'desc', label: '설명' },
              { key: 'level', label: 'errorLevel' },
              { key: 'ref', label: 'referenceKey / Value' },
              { key: 'memo', label: '비고' },
            ],
            rows: [
              ['Security-related error', '0x204 비상 정지 신호 트리거됨', 'FATAL', '*', '*'],
            ],
            note: 'errorReferences는 referenceKey/referenceValue 문자열 객체 배열이며, errorDescription(생략 가능)에 0x204 코드가 포함된다.',
          },
        },
        {
          type: 'code',
          title: '비상 정지 오류 상태 JSON 예시',
          badge: 'state · FATAL',
          json: `{
  "headerId": 110,
  "timestamp": "2024-04-15T08:00:02.38Z",
  "version": "2.0.0",
  "manufacturer": "kuka",
  "serialNumber": "7567",
  "orderId": "a40aedec-ed20-4ca5-9117-c0cfc986625c",
  "orderUpdateId": 9,
  "lastNodeId": "19",
  "lastNodeSequenceId": 20,
  "nodeStates": [],
  "edgeStates": [],
  "agvPosition": {
    "positionInitialized": true,
    "x": 32.818,
    "y": 11.745,
    "theta": -1.5707963268,
    "mapId": "xY"
  },
  "loads": [],
  "driving": false,
  "actionStates": [],
  "batteryState": { "batteryCharge": 100.0, "batteryVoltage": 0.0, "charging": false, "reach": 0.0 },
  "operatingMode": "AUTOMATIC",
  "errors": [
    {
      "errorType": "Security-related error",
      "errorReferences": [],
      "errorDescription": "0x204 Emergency stop signal triggered",
      "errorLevel": "FATAL"
    }
  ],
  "information": [],
  "safetyState": { "eStop": "AUTOACK", "fieldViolation": false }
}`,
        },
      ],
    },
    {
      kind: 'example',
      id: 'charging',
      nav: '적용 예제 — 충전',
      heading: '적용 예제 — 충전 시작 및 충전 종료',
      summary:
        'AGV는 충전 진입 지점(Node2)에서 레이저를 켜 충전 파일을 인식한 뒤, 조정 지점에서 180도 회전해 차량 후면이 충전 파일을 향하도록 정렬한다. 이후 충전 파일/충전 지점으로 후진해 충전을 시작한다.',
      blocks: [
        {
          type: 'h3',
          text: '11.1.1 충전 시작 절차',
        },
        {
          type: 'code',
          title: '충전 시작 order',
          badge: 'uagv/v2/kuka/7567/order',
          json: `{
  "headerId": 1,
  "timestamp": "2024-04-15T08:20:04.04Z",
  "version": "2.0.0",
  "manufacturer": "kuka",
  "serialNumber": "7567",
  "orderId": "ae5eba7d-d239-4558-95f9-d94200fa990f",
  "orderUpdateId": 0,
  "nodes": [
    {
      "nodeId": "1",
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 0, "y": 0, "mapId": "" },
      "actions": []
    },
    {
      "nodeId": "2",
      "sequenceId": 2,
      "released": true,
      "nodePosition": { "x": 1.2, "y": 0, "mapId": "" },
      "actions": [
        {
          "actionType": "startCharging",
          "actionId": "80aa3b4e-cef1-4760-9488-84a3a2ff2e56",
          "blockingType": "HARD",
          "actionParameters": [
            { "key": "targetX", "value": 2.4 },
            { "key": "targetY", "value": 0 }
          ]
        }
      ]
    }
  ],
  "edges": [
    {
      "edgeId": "1_2",
      "sequenceId": 1,
      "released": true,
      "startNodeId": "1",
      "endNodeId": "2",
      "maxSpeed": 1.5,
      "orientation": 0.0,
      "orientationType": "TANGENTIAL",
      "actions": []
    }
  ]
}`,
        },
        {
          type: 'h3',
          text: '11.1.2 충전 종료 절차',
        },
        {
          type: 'p',
          text: '충전 종료 명령을 수신하면 AGV는 충전 스테이션에서 분리된 뒤 충전 진입 지점(Node2)으로 이동한다. 충전 중지 명령을 개시하는 노드(예: Node2)의 좌표는 AGV의 실제 현재 충전 위치 좌표와 동일하지 않다.',
        },
        {
          type: 'code',
          title: '충전 종료 order',
          badge: 'uagv/v2/kuka/7567/order',
          json: `{
  "headerId": 2,
  "timestamp": "2024-04-15T08:20:04.04Z",
  "version": "2.0.0",
  "manufacturer": "kuka",
  "serialNumber": "7567",
  "orderId": "79deba7d-d239-4558-95f9-d94200fa66wf",
  "orderUpdateId": 0,
  "nodes": [
    {
      "nodeId": "2",
      "sequenceId": 0,
      "released": true,
      "nodePosition": { "x": 1.2, "y": 0, "mapId": "" },
      "actions": [
        {
          "actionType": "stopCharging",
          "actionId": "ae5eba7d-d239-4558-95f9-d94200fa990f",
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
          type: 'note',
          title: '작업 업데이트 · 취소 요약',
          text: '업데이트 작업은 orderId를 유지하고 orderUpdateId를 순차 증가시키며, 첫 기본 노드는 이전 작업 기본 경로의 마지막 기본 노드와 동일해야 한다. 계획 편차가 발생하면 기본 경로를 수정하지 말고 즉시 동작 cancelOrder로 취소해야 한다.',
        },
      ],
    },
  ],
};
