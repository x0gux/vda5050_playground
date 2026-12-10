/** 벤더 레지스트리 — 사이드바 · 라우팅 · 문서 정보 집계가 이 배열 하나만 본다. */

import type { GuideSection, TopicSection, VendorDef, VendorId, VendorSection } from '../../types/vda';
import { KUKA_VENDOR } from './kuka';
import { TUSK_VENDOR } from './tusk';

export const VENDORS: VendorDef[] = [KUKA_VENDOR, TUSK_VENDOR];

export function getVendor(vendorId: string): VendorDef | undefined {
  return VENDORS.find((vendor) => vendor.id === vendorId);
}

export function findSection(vendor: VendorDef, sectionId: string | null): VendorSection | null {
  if (sectionId === null) return null;
  return vendor.sections.find((section) => section.id === sectionId) ?? null;
}

/** 토픽 섹션의 템플릿만 안전하게 꺼낸다 — 가이드 섹션에는 토픽 경로가 없다. */
export function findTopicTemplate(vendor: VendorDef, topicId: string): string {
  const section = vendor.sections.find((candidate) => candidate.id === topicId);
  return section !== undefined && section.kind === 'topic' ? section.topicTemplate : '';
}

/** 사이드바 그룹 — 모든 벤더가 가이드 → 인터페이스 → 예제 순서를 공유한다. */
export function guideSections(vendor: VendorDef): GuideSection[] {
  return vendor.sections.filter((section): section is GuideSection => section.kind === 'guide');
}

export function topicSections(vendor: VendorDef): TopicSection[] {
  return vendor.sections.filter((section): section is TopicSection => section.kind === 'topic');
}

export function exampleSections(vendor: VendorDef): GuideSection[] {
  return vendor.sections.filter((section): section is GuideSection => section.kind === 'example');
}

export function topicTemplateResolved(template: string, serialNumber: string): string {
  return template.replace('{serialNumber}', serialNumber);
}

export type { VendorId };
