/**
 * 벤더 인식 Mock 로봇 — 실제 MQTT 브로커 없이 VDA5050 state 흐름을 재현한다.
 *
 * - order 수신 → 수락 → 노드/엣지 순회 → 액션 RUNNING → FINISHED 보고
 * - 제조사별 검증 규칙: KUKA는 첫 노드 mapId 검증·엣지 개수 규칙,
 *   TUSK는 sequenceId 0/2/4 배치·orderUpdateId 단조 증가(409 방지)를 검사한다.
 * - state 메시지 형태도 벤더별로 다르게 만든다(KUKA: velocity/safetyState 포함,
 *   TUSK: positionStatus/edgeStatus 포함).
 */

import type { PlaygroundEvent, VendorDef } from '../../types/vda';
import { clockStamp, nextEventId, vdaTimestamp } from '../../utils/format';
import { findTopicTemplate, topicTemplateResolved } from '../../data/vendors';

interface OrderNode {
  nodeId?: string;
  sequenceId?: number;
  released?: boolean;
  nodePosition?: { x?: number; y?: number; theta?: number; mapId?: string };
  actions?: Array<{ actionType?: string; actionId?: string; blockingType?: string }>;
}

interface OrderEdge {
  edgeId?: string;
  sequenceId?: number;
  released?: boolean;
  startNodeId?: string;
  endNodeId?: string;
}

interface OrderPayload {
  orderId?: string;
  orderUpdateId?: number;
  nodes?: OrderNode[];
  edges?: OrderEdge[];
  serialNumber?: string;
}

interface InstantPayload {
  actions?: Array<{ actionType?: string; actionId?: string }>;
}

export interface MockRobotHandlers {
  onEvent: (event: PlaygroundEvent) => void;
}

export class MockRobot {
  private readonly vendor: VendorDef;
  private serialNumber: string;
  private readonly handlers: MockRobotHandlers;

  private timers: ReturnType<typeof setTimeout>[] = [];
  private streamTimer: ReturnType<typeof setInterval> | null = null;
  private streamIntervalMs: number;

  private headerCounter = 1;
  private tuskStateHeader = 104000;
  private readonly lastOrderUpdateIds = new Map<string, number>();
  private adoptedMapId: string | null = null;

  private currentOrderId = '';
  private currentOrderUpdateId = 0;
  private lastNodeId = '';
  private lastNodeSequenceId = 0;
  private nodeStates: Record<string, unknown>[] = [];
  private edgeStates: Record<string, unknown>[] = [];
  private actionStates: Record<string, unknown>[] = [];
  private position = { x: 0, y: 0, theta: 0, mapId: '' };
  private batteryCharge = 80;
  private charging = false;
  private paused = false;
  private driving = false;
  private errorInjected = false;

  constructor(vendor: VendorDef, serialNumber: string, streamIntervalMs: number, handlers: MockRobotHandlers) {
    this.vendor = vendor;
    this.serialNumber = serialNumber;
    this.streamIntervalMs = streamIntervalMs;
    this.handlers = handlers;
    this.batteryCharge = vendor.id === 'tusk' ? 84 : 80;
  }

  setSerialNumber(serialNumber: string): void {
    this.serialNumber = serialNumber;
  }

  /** Mock 발행 — order / instantActions 를 처리하고 상태 흐름을 스케줄링한다. */
  publish(topic: string, payload: string): void {
    this.emitEvent('pub', this.kindOf(topic), topic, payload, '발행');

    let parsed: unknown;
    try {
      parsed = JSON.parse(payload);
    } catch {
      this.emitError('payload JSON 파싱 실패 — 유효한 JSON을 입력해 주세요.');
      return;
    }

    if (topic.endsWith('/instantActions')) {
      this.handleInstantActions(parsed as InstantPayload);
      return;
    }
    if (topic.endsWith('/order')) {
      this.handleOrder(parsed as OrderPayload);
      return;
    }
    this.emitError(`Mock은 order · instantActions 발행만 지원합니다. (수신 토픽: ${topic})`);
  }

  /** IN 토픽 페이지 — 주기 state 스트림 (KUKA 30초 → 데모 3초, TUSK 고빈도 1.5초) */
  startStateStream(intervalMs?: number): void {
    this.stopStateStream();
    this.streamTimer = setInterval(() => {
      this.emitState(undefined);
    }, intervalMs ?? this.streamIntervalMs);
    this.emitState('스트림 시작');
  }

  stopStateStream(): void {
    if (this.streamTimer !== null) {
      clearInterval(this.streamTimer);
      this.streamTimer = null;
    }
  }

  emitConnection(connectionState: 'ONLINE' | 'OFFLINE' | 'CONNECTIONBROKEN'): void {
    const topic = topicTemplateResolved(findTopicTemplate(this.vendor, 'connection'), this.serialNumber);
    this.emitEvent(
      'sub',
      'connection',
      topic,
      JSON.stringify(this.connectionPayload(connectionState), null, 2),
      connectionState,
    );
  }

  /** KUKA 비상 정지(0x204) / TUSK FATAL 오류 주입 */
  injectError(): void {
    this.errorInjected = true;
    this.emitState('오류 주입 — 비상 정지 (FATAL)');
  }

  clearError(): void {
    this.errorInjected = false;
    this.emitState('오류 해제');
  }

  dispose(): void {
    this.clearTimers();
    this.stopStateStream();
  }

  // ── order 처리 ────────────────────────────────────────────────

  private handleOrder(payload: OrderPayload): void {
    const nodes = Array.isArray(payload.nodes) ? payload.nodes : [];
    const edges = Array.isArray(payload.edges) ? payload.edges : [];
    const orderId = typeof payload.orderId === 'string' ? payload.orderId : '';

    if (nodes.length === 0) {
      this.emitError('기각 — 유효한 작업에는 최소 1개 이상의 노드가 필요합니다.');
      return;
    }
    if (Number(nodes[0]?.sequenceId ?? -1) !== 0) {
      this.emitError(
        this.vendor.id === 'kuka'
          ? '기각 — 첫 번째 노드 sequenceId는 0이어야 합니다.'
          : 'malformed 기각 — 첫 노드 sequenceId는 반드시 0이어야 합니다. (VDA5050 6.1.1)',
      );
      return;
    }
    if (edges.length !== nodes.length - 1) {
      this.emitError('기각 — 경로 세그먼트(엣지) 개수는 노드 수 − 1이어야 합니다.');
      return;
    }

    for (let index = 0; index < edges.length; index += 1) {
      const nodeSeq = Number(nodes[index]?.sequenceId ?? -1);
      const edgeSeq = Number(edges[index]?.sequenceId ?? -1);
      const nextNodeSeq = Number(nodes[index + 1]?.sequenceId ?? -1);
      if (edgeSeq !== nodeSeq + 1 || nextNodeSeq !== nodeSeq + 2) {
        this.emitError(
          this.vendor.id === 'kuka'
            ? '기각 — sequenceId 규칙 위반. 노드 0 · 엣지 1 · 노드 2 처럼 교대 증가해야 합니다.'
            : 'malformed 기각 — 첫 노드 sequenceId는 반드시 0, 노드는 +2(엣지는 노드 사이 1, 3, 5…) 배치해야 합니다. (VDA5050 6.1.1)',
        );
        return;
      }
    }

    if (this.vendor.id === 'tusk') {
      const serial = payload.serialNumber ?? this.serialNumber;
      const updateId = Number(payload.orderUpdateId ?? 0);
      const last = this.lastOrderUpdateIds.get(serial);
      if (last !== undefined && updateId <= last) {
        this.emitError(
          `기각 — orderUpdateId ${updateId} 단조 증가 위반 (직전 값 ${last}). 로봇별 카운터는 발행 시 +1 해야 합니다 (409 방지).`,
        );
        return;
      }
      this.lastOrderUpdateIds.set(serial, updateId);
    }

    const firstMapId = String(nodes[0]?.nodePosition?.mapId ?? '');
    if (this.vendor.id === 'kuka') {
      if (this.adoptedMapId === null) {
        this.adoptedMapId = firstMapId;
      } else if (firstMapId !== this.adoptedMapId) {
        this.emitError('기각 — 첫 번째 노드 mapId가 현재 위치의 mapId와 일치하지 않습니다. 작업을 폐기하고 경보를 발생시킵니다.');
        return;
      }
    }

    // 상태 초기화 — 수락 직전 노드/엣지/액션 상태를 채운다.
    this.currentOrderId = orderId;
    this.currentOrderUpdateId = Number(payload.orderUpdateId ?? 0);
    this.nodeStates = nodes.map((node) => this.nodeStateOf(node));
    this.edgeStates = edges.map((edge) => this.edgeStateOf(edge));
    this.actionStates = (nodes[nodes.length - 1]?.actions ?? []).map((action) => ({
      actionId: action.actionId ?? '',
      actionType: action.actionType ?? '',
      actionStatus: 'WAITING',
    }));
    this.driving = edges.length > 0;
    this.position = {
      x: Number(nodes[0]?.nodePosition?.x ?? 0),
      y: Number(nodes[0]?.nodePosition?.y ?? 0),
      theta: Number(nodes[0]?.nodePosition?.theta ?? 0),
      mapId: firstMapId,
    };
    this.lastNodeId = String(nodes[0]?.nodeId ?? '');
    this.lastNodeSequenceId = Number(nodes[0]?.sequenceId ?? 0);

    this.clearTimers();

    // 수락 보고
    this.schedule(() => this.emitState('수락 — orderId 매칭'), 350);

    // 노드 순회 — 엣지마다 도착 보고
    const tickMs = 950;
    for (let index = 1; index < nodes.length; index += 1) {
      const node = nodes[index];
      this.schedule(() => {
        this.nodeStates = this.nodeStates.slice(1);
        this.edgeStates = this.edgeStates.slice(1);
        this.lastNodeId = String(node?.nodeId ?? '');
        this.lastNodeSequenceId = Number(node?.sequenceId ?? 0);
        this.position = {
          x: Number(node?.nodePosition?.x ?? this.position.x),
          y: Number(node?.nodePosition?.y ?? this.position.y),
          theta: Number(node?.nodePosition?.theta ?? this.position.theta),
          mapId: String(node?.nodePosition?.mapId ?? this.position.mapId),
        };
        this.emitState('주행 중 — 노드 통과');
      }, 350 + tickMs * index);
    }

    // 액션 처리 — 마지막 노드의 actions
    const actions = nodes[nodes.length - 1]?.actions ?? [];
    if (actions.length > 0) {
      const arriveAt = 350 + tickMs * (nodes.length - 1);
      this.schedule(() => {
        this.actionStates = this.actionStates.map((state) => ({ ...state, actionStatus: 'RUNNING' }));
        this.emitState('액션 실행 중');
      }, arriveAt + 500);
      this.schedule(() => {
        this.finishOrder(actions);
      }, arriveAt + 1400);
    } else {
      // 순수 이동 order — 마지막 노드 도착 직후 IDLE 완료 보고
      const arriveAt = 350 + tickMs * (nodes.length - 1);
      this.schedule(() => this.finishOrder([]), nodes.length === 1 ? arriveAt + 300 : arriveAt + 150);
    }
  }

  private finishOrder(actions: Array<{ actionType?: string; actionId?: string }>): void {
    this.driving = false;
    this.nodeStates = [];
    this.edgeStates = [];
    this.actionStates = this.actionStates.map((state) => ({ ...state, actionStatus: 'FINISHED' }));
    for (const action of actions) {
      if (action.actionType === 'startCharging') this.charging = true;
      if (action.actionType === 'stopCharging') this.charging = false;
    }
    this.emitState(
      this.vendor.id === 'tusk'
        ? '완료 — IDLE 전이'
        : '완료 — 작업 완료 보고',
    );
  }

  private handleInstantActions(payload: InstantPayload): void {
    const actions = Array.isArray(payload.actions) ? payload.actions : [];
    for (const action of actions) {
      if (action.actionType === 'cancelOrder') {
        this.clearTimers();
        this.driving = false;
        if (this.currentOrderId === '') {
          this.emitState('유휴 — 취소할 order 없음');
          continue;
        }
        this.nodeStates = [];
        this.edgeStates = [];
        if (this.vendor.id === 'kuka') {
          this.actionStates = this.actionStates.map((state) => ({
            ...state,
            actionStatus: 'FAILED',
            resultDescription: 'cancelOrder — 미완료 동작 failed 처리',
          }));
          this.emitState('취소 완료 — 가장 가까운 노드 정차 · 미완료 동작 failed');
        } else {
          this.actionStates = [];
          this.currentOrderId = '';
          this.emitState('취소 — state.orderId 해제 + IDLE');
        }
        continue;
      }
      if (action.actionType === 'startPause') {
        this.paused = true;
        this.emitState('일시 정지 — 작업 보류');
        continue;
      }
      if (action.actionType === 'stopPause') {
        this.paused = false;
        this.emitState('일시 정지 해제 — 작업 재개');
      }
    }
  }

  // ── state 조립 ────────────────────────────────────────────────

  private nodeStateOf(node: OrderNode): Record<string, unknown> {
    const base: Record<string, unknown> = {
      nodeId: node.nodeId ?? '',
      sequenceId: node.sequenceId ?? 0,
      released: node.released ?? true,
    };
    if (this.vendor.id === 'tusk') return { ...base, positionStatus: 'UNKNOWN' };
    return base;
  }

  private edgeStateOf(edge: OrderEdge): Record<string, unknown> {
    const base: Record<string, unknown> = {
      edgeId: edge.edgeId ?? '',
      sequenceId: edge.sequenceId ?? 0,
      released: edge.released ?? true,
    };
    if (this.vendor.id === 'tusk') return { ...base, edgeStatus: 'UNKNOWN' };
    return base;
  }

  private statePayload(): Record<string, unknown> {
    this.headerCounter += 1;
    const common = {
      headerId: this.vendor.id === 'tusk' ? (this.tuskStateHeader += 1) : this.headerCounter,
      timestamp: vdaTimestamp(),
      version: '2.0.0',
      manufacturer: this.vendor.id,
      serialNumber: this.serialNumber,
    };
    const jitter = () => (Math.random() - 0.5) * 0.02;

    if (this.vendor.id === 'tusk') {
      return {
        ...common,
        orderId: this.currentOrderId,
        orderUpdateId: this.currentOrderUpdateId,
        lastNodeId: this.lastNodeId,
        lastNodeSequenceId: this.lastNodeSequenceId,
        agvPosition: {
          x: Number((this.position.x + jitter()).toFixed(3)),
          y: Number((this.position.y + jitter()).toFixed(3)),
          theta: this.position.theta,
          mapId: this.position.mapId,
          positionInitialized: true,
        },
        batteryState: { batteryCharge: this.batteryCharge, charging: this.charging },
        actionStates: this.actionStates,
        nodeStates: this.nodeStates,
        edgeStates: this.edgeStates,
        errors: this.errorInjected
          ? [{ errorLevel: 'FATAL', errorType: 'Safety-related error', errorDescription: 'Emergency stop triggered' }]
          : [],
      };
    }

    return {
      ...common,
      orderId: this.currentOrderId,
      orderUpdateId: this.currentOrderUpdateId,
      zoneSetId: '',
      lastNodeId: this.lastNodeId,
      lastNodeSequenceId: this.lastNodeSequenceId,
      nodeStates: this.nodeStates,
      edgeStates: this.edgeStates,
      agvPosition: {
        positionInitialized: true,
        localizationScore: 0.98,
        x: Number((this.position.x + jitter()).toFixed(3)),
        y: Number((this.position.y + jitter()).toFixed(3)),
        theta: this.position.theta,
        mapId: this.position.mapId,
      },
      velocity: {
        vx: this.driving ? 1.2 : 0,
        vy: 0,
        omega: 0.000355,
      },
      loads: [],
      driving: this.driving,
      paused: this.paused,
      newBaseRequest: false,
      actionStates: this.actionStates,
      batteryState: {
        batteryCharge: this.batteryCharge,
        batteryVoltage: 48.0,
        charging: this.charging,
      },
      operatingMode: 'AUTOMATIC',
      errors: this.errorInjected
        ? [
            {
              errorType: 'Security-related error',
              errorReferences: [],
              errorDescription: '0x204 Emergency stop signal triggered',
              errorLevel: 'FATAL',
            },
          ]
        : [],
      safetyState: {
        eStop: this.errorInjected ? 'AUTOACK' : 'NONE',
        fieldViolation: false,
      },
    };
  }

  private connectionPayload(connectionState: string): Record<string, unknown> {
    this.headerCounter += 1;
    return {
      headerId: this.vendor.id === 'tusk' ? Date.now() : this.headerCounter,
      timestamp: vdaTimestamp(),
      version: '2.0.0',
      manufacturer: this.vendor.id,
      serialNumber: this.serialNumber,
      connectionState,
    };
  }

  private emitState(label?: string): void {
    const topic = topicTemplateResolved(this.stateTopicTemplate(), this.serialNumber);
    this.emitEvent('sub', 'state', topic, JSON.stringify(this.statePayload(), null, 2), label);
  }

  private stateTopicTemplate(): string {
    return findTopicTemplate(this.vendor, 'state');
  }

  private kindOf(topic: string): PlaygroundEvent['kind'] {
    if (topic.endsWith('/order')) return 'order';
    if (topic.endsWith('/instantActions')) return 'instantActions';
    if (topic.endsWith('/state')) return 'state';
    if (topic.endsWith('/connection')) return 'connection';
    return 'status';
  }

  private emitEvent(
    direction: PlaygroundEvent['direction'],
    kind: PlaygroundEvent['kind'],
    topic: string,
    payload: string,
    label?: string,
  ): void {
    this.handlers.onEvent({ id: nextEventId(), ts: clockStamp(), direction, kind, topic, payload, label });
  }

  private emitError(message: string): void {
    this.emitEvent('pub', 'error', this.stateTopicTemplate(), JSON.stringify({ mockRejection: message }, null, 2), message);
  }

  private schedule(fn: () => void, delayMs: number): void {
    this.timers.push(setTimeout(fn, delayMs));
  }

  private clearTimers(): void {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers = [];
  }
}
