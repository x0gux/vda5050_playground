/**
 * 전체 개요(포털) 메타 — 이전 단일 벤더 시절 관리 정보를 포털 레벨로 유지한다.
 * 각 제조사 문서의 메타는 data/vendors/*.ts 의 원문 값을 사용한다.
 */

import type { SpecMeta } from '../types/vda';

export interface PortalInfo {
  /** 상단 바 · 문서 타이틀에 쓰는 포털 대표 이름 */
  title: string;
  tagline: string;
  meta: SpecMeta;
}

export const PORTAL: PortalInfo = {
  title: '로봇 인터페이스 표준 API',
  tagline:
    'KUKA · TUSK 두 제조사의 VDA5050 MQTT 인터페이스를 같은 기준으로 비교하고, 브라우저에서 order 발행과 state 수신을 바로 실행해 볼 수 있다.',
  meta: {
    title: '로봇 인터페이스 표준 API',
    version: 'V1.0',
    department: 'AXBIS 운영제어팀',
    author: '김태현',
    date: '2026.12.10',
  },
};
