/**
 * 문서 정보 타일 생성 — 모든 문서가 같은 8개 필드·순서로 요약되도록 한다.
 * (작성 부서 → 작성자 → 작성일 → 버전 → 인터페이스 수 → 통신 구성 → QoS 정책 → 성공 판정)
 * 원문에 없는 값은 '—'로 표시해 타일 수와 배치를 유지한다.
 */

import { VENDORS } from '../data/vendors';
import type { SpecMeta, TopicSection, VendorDef } from '../types/vda';

export interface DocumentInfoEntry {
  label: string;
  value: string;
}

export const NOT_SPECIFIED = '—';

function topicSectionsOf(vendor: VendorDef): TopicSection[] {
  return vendor.sections.filter((section): section is TopicSection => section.kind === 'topic');
}

/** 통합 문서(전체 개요)의 정보 타일 — 제조사 문서와 같은 8개 필드를 집계값으로 채운다. */
export function portalDocumentInfo(meta: SpecMeta): DocumentInfoEntry[] {
  const documentedTopics = VENDORS.reduce((sum, vendor) => sum + Number.parseInt(vendor.topicCountLabel, 10), 0);
  const playgroundOut = VENDORS.reduce(
    (sum, vendor) => sum + topicSectionsOf(vendor).filter((topic) => topic.direction === 'out').length,
    0,
  );
  const qosSet = new Set(VENDORS.map((vendor) => vendor.qosLabel));
  const successSet = new Set(VENDORS.map((vendor) => vendor.successRuleLabel));

  return [
    { label: '작성 부서', value: meta.department ?? NOT_SPECIFIED },
    { label: '작성자', value: meta.author ?? NOT_SPECIFIED },
    { label: '작성일', value: meta.date ?? NOT_SPECIFIED },
    { label: '버전', value: meta.version },
    { label: '인터페이스 수', value: `${documentedTopics}종` },
    { label: '통신 구성', value: `OUT ${playgroundOut} · IN ${documentedTopics - playgroundOut}` },
    { label: 'QoS 정책', value: qosSet.size === 1 ? [...qosSet][0] : '제조사별 규칙' },
    { label: '성공 판정', value: successSet.size === 1 ? [...successSet][0] : '제조사별 규칙' },
  ];
}

/** 제조사 문서의 공통 정보 타일 — 8개 필드의 순서를 모든 벤더가 공유한다. */
export function vendorDocumentInfo(vendor: VendorDef): DocumentInfoEntry[] {
  return [
    { label: '작성 부서', value: vendor.meta.department ?? NOT_SPECIFIED },
    { label: '작성자', value: vendor.meta.author ?? NOT_SPECIFIED },
    { label: '작성일', value: vendor.meta.date ?? NOT_SPECIFIED },
    { label: '버전', value: vendor.meta.version },
    { label: '인터페이스 수', value: `${vendor.topicCountLabel} (문서 기준)` },
    { label: '통신 구성', value: vendor.transportLabel },
    { label: 'QoS 정책', value: vendor.qosLabel },
    { label: '성공 판정', value: vendor.successRuleLabel },
  ];
}
