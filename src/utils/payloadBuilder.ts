/**
 * 발행 payload 조립 — 폼 값 + 프리셋 본문을 제조사별 공통 헤더 규칙에 맞춰
 * 완전한 VDA5050 메시지로 만든다.
 *
 * - KUKA: headerId는 subTopic별 증가 카운터(표 7-3), manufacturer "kuka"
 * - TUSK: headerId는 발행 시각(ms), manufacturer "tusk"
 */

import type { BuilderPreset, VendorDef } from '../types/vda';
import { randomToken, vdaTimestamp } from './format';

export type BuilderValues = Record<string, string>;

const KUKA_INSTANT_ACTIONS = ['cancelOrder', 'startPause', 'stopPause'] as const;

/** order 발행 payload 생성 — preset 본문에 플레이스홀더를 치환하고 공통 헤더를 붙인다. */
export function buildOrderPayload(
  vendor: VendorDef,
  values: BuilderValues,
  preset: BuilderPreset,
  headerId: number,
): string {
  const serial = values.serialNumber?.trim() || vendor.defaultSerial;
  const orderId = values.orderId?.trim() || defaultOrderId(vendor, preset);
  const orderUpdateId = values.orderUpdateId?.trim() || '0';
  const actionTs = Date.now().toString();

  const body = preset.json
    .replace(/\{orderId\}/g, orderId)
    .replace(/\{orderUpdateId\}/g, orderUpdateId)
    .replace(/\{actionTs\}/g, actionTs);

  const header = {
    headerId: vendor.id === 'tusk' ? Date.now() : headerId,
    timestamp: vdaTimestamp(),
    version: '2.0.0',
    manufacturer: vendor.id,
    serialNumber: serial,
  };

  return mergeHeader(header, body);
}

/** instantActions 발행 payload 생성 */
export function buildInstantActionsPayload(vendor: VendorDef, values: BuilderValues): string {
  const serial = values.serialNumber?.trim() || vendor.defaultSerial;

  if (vendor.id === 'kuka') {
    const actionType = KUKA_INSTANT_ACTIONS.includes(
      values.actionType as (typeof KUKA_INSTANT_ACTIONS)[number],
    )
      ? values.actionType
      : 'cancelOrder';
    return JSON.stringify(
      {
        headerId: nextKukaHeader(),
        timestamp: vdaTimestamp(),
        version: '2.0.0',
        manufacturer: 'kuka',
        serialNumber: serial,
        actions: [
          {
            actionType,
            actionId: `${actionType}-${Date.now()}`,
            blockingType: 'NONE',
            actionParameters: [],
          },
        ],
      },
      null,
      2,
    );
  }

  const taskId = values.taskId?.trim() || 'PDT-A1B2C3D4';
  return JSON.stringify(
    {
      headerId: Date.now(),
      timestamp: vdaTimestamp(),
      version: '2.0.0',
      manufacturer: 'tusk',
      serialNumber: serial,
      actions: [
        {
          actionId: `${taskId}-cancel`,
          actionType: 'cancelOrder',
          blockingType: 'NONE',
        },
      ],
    },
    null,
    2,
  );
}

/** 프리셋/벤더별 기본 orderId — 원문 명명 규칙을 따른다. */
function defaultOrderId(vendor: VendorDef, preset: BuilderPreset): string {
  if (vendor.id === 'kuka') return newUuid();
  if (preset.id === 'charge-start') return `charge-start-${Date.now()}`;
  if (preset.id === 'pick-p1') return `PDT-${randomToken()}-P1`;
  if (preset.id === 'drop-p3') return `PDT-${randomToken()}-P3`;
  return `PDT-${randomToken()}-P0`;
}

function newUuid(): string {
  const hex = '0123456789abcdef';
  const segment = (length: number) =>
    Array.from({ length }, () => hex[Math.floor(Math.random() * 16)]).join('');
  return `${segment(8)}-${segment(4)}-4${segment(3)}-8${segment(3)}-${segment(12)}`;
}

let kukaHeaderCounter = 1;

function nextKukaHeader(): number {
  kukaHeaderCounter += 1;
  return kukaHeaderCounter;
}

/** 헤더 + 본문 병합 — 본문(혹은 헤더)이 깨진 JSON이면 최대한 원문을 보전한다. */
function mergeHeader(header: Record<string, unknown>, body: string): string {
  try {
    const parsed = JSON.parse(body) as Record<string, unknown>;
    return JSON.stringify({ ...header, ...parsed }, null, 2);
  } catch {
    return `${JSON.stringify(header, null, 2)}\n${body}`;
  }
}
