/** 섹션 내비게이션 항목 — 토픽 항목은 방향 점(PUBLISH 파랑 / SUBSCRIBE 초록)을 표시한다. */

import type { VendorSection } from '../../types/vda';

interface SectionNavItemProps {
  section: VendorSection;
  href: string;
  active: boolean;
}

export function SectionNavItem({ section, href, active }: SectionNavItemProps) {
  return (
    <a className={`section-nav-item ${active ? 'section-nav-item--active' : ''}`} href={href}>
      {section.kind === 'topic' && (
        <span className={`section-nav-item__dot section-nav-item__dot--${section.direction}`} aria-hidden="true" />
      )}
      <span className="section-nav-item__label">{section.nav}</span>
    </a>
  );
}
