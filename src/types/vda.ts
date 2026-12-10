/**
 * VDA5050 플레이그라운드 데이터 계약 타입.
 * 두 제조사(KUKA · TUSK)의 MQTT 토픽 문서를 같은 구조로 기술해서
 * 문서 페이지와 플레이그라운드 UI가 벤더를 구분하지 않고 재사용되도록 한다.
 */

export type VendorId = 'kuka' | 'tusk';

/** 토픽 방향 — OUT: 관제→로봇 발행, IN: 로봇→관제 보고 */
export type Direction = 'out' | 'in';

/** 사이드바 그룹 — 가이드 / 인터페이스 / 예제 */
export type SectionKind = 'guide' | 'topic' | 'example';

/** 문서 메타 — 원문에 없는 값은 null로 두고 UI에서 '—'로 표시한다. */
export interface SpecMeta {
  title: string;
  version: string;
  department: string | null;
  author: string | null;
  date: string | null;
}

export interface FieldTableColumn {
  key: string;
  label: string;
}

/** 표 7-2 등 원문 표를 그대로 옮긴 테이블 정의 */
export interface FieldTable {
  id: string;
  caption?: string;
  columns: FieldTableColumn[];
  rows: string[][];
  note?: string;
}

/** 발행 원문 / 응답 원문 JSON 예시 */
export interface JsonExample {
  id: string;
  title: string;
  topic?: string;
  badge?: string;
  json: string;
  note?: string;
}

export interface BuilderField {
  key: string;
  label: string;
  hint?: string;
  type: 'text' | 'number' | 'select';
  options?: string[];
  default: string;
}

/** 발행 프리셋 — 시나리오 선택 시 JSON 편집기에 주입되는 원문 */
export interface BuilderPreset {
  id: string;
  label: string;
  /** {serialNumber} · {orderId} · {orderUpdateId} 플레이스홀더 치환 대상 */
  json: string;
}

/** 플레이그라운드 폼 정의 — order/instantActions 발행 페이지에만 존재 */
export interface TopicBuilder {
  fields: BuilderField[];
  presets: BuilderPreset[];
}

/** MQTT 토픽 인터페이스 페이지 */
export interface TopicSection {
  kind: 'topic';
  id: string;
  nav: string;
  heading: string;
  direction: Direction;
  /** uagv/v2/kuka/{serialNumber}/order 형태의 토픽 템플릿 */
  topicTemplate: string;
  qos: string;
  schema?: string;
  summary: string;
  bullets?: string[];
  tables: FieldTable[];
  examples: JsonExample[];
  builder?: TopicBuilder;
  /** Mock 상태 스트림 주기(ms) — IN 토픽 시뮬레이터용 */
  streamIntervalMs?: number;
  streamNote?: string;
}

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'table'; table: FieldTable }
  | { type: 'code'; title?: string; badge?: string; json: string; note?: string }
  | { type: 'note'; title?: string; text: string };

/** 가이드 · 예제 문서 페이지 */
export interface GuideSection {
  kind: 'guide' | 'example';
  id: string;
  nav: string;
  heading: string;
  summary: string;
  blocks: Block[];
}

export type VendorSection = TopicSection | GuideSection;

export interface VendorDef {
  id: VendorId;
  name: string;
  shortLabel: string;
  badge: string;
  /** 페이지 제목 — {Vendor} VDA5050 AMR 인터페이스 표준 */
  pageTitle: string;
  /** 원문 문서 제목 */
  docTitle: string;
  summary: string;
  meta: SpecMeta;
  defaultSerial: string;
  liveBrokerUrl: string;
  /** 문서 기준 전체 토픽 수 (예: KUKA 6종 — factsheet 포함) */
  topicCountLabel: string;
  transportLabel: string;
  qosLabel: string;
  successRuleLabel: string;
  sections: VendorSection[];
}

/** 플레이그라운드 메시지 로그 이벤트 — Mock/Live가 같은 형태로 보고한다. */
export interface PlaygroundEvent {
  id: string;
  ts: string;
  direction: 'pub' | 'sub';
  kind: 'order' | 'instantActions' | 'state' | 'connection' | 'error' | 'status';
  topic: string;
  payload: string;
  label?: string;
}

export interface ConnectionSettings {
  mode: 'mock' | 'live';
  url: string;
  username: string;
  password: string;
  serialNumber: string;
}
