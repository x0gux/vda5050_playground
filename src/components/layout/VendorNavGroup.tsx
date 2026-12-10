/** 벤더 내비 그룹 — 벤더 헤더 + 가이드/인터페이스/예제 하위 그룹 */

import { exampleSections, guideSections, topicSections } from '../../data/vendors';
import type { GuideSection, TopicSection, VendorDef, VendorSection } from '../../types/vda';
import { SectionNavItem } from './SectionNavItem';

interface NavGroup {
  key: string;
  label: string;
  sections: VendorSection[];
}

function buildGroups(vendor: VendorDef): NavGroup[] {
  const groups: NavGroup[] = [
    { key: 'guide', label: '가이드', sections: guideSections(vendor) },
    { key: 'topic', label: '인터페이스', sections: topicSections(vendor) },
    { key: 'example', label: '예제', sections: exampleSections(vendor) },
  ];
  return groups.filter((group) => group.sections.length > 0);
}

interface VendorNavGroupProps {
  vendor: VendorDef;
  activeSectionId: string | null;
}

export function VendorNavGroup({ vendor, activeSectionId }: VendorNavGroupProps) {
  const groups = buildGroups(vendor);
  const topicCount = topicSections(vendor).length;

  return (
    <section className="vendor-nav">
      <a className="vendor-nav__head" href={`#/${vendor.id}`}>
        <span className="vendor-nav__name">{vendor.name}</span>
        <span className="vendor-nav__meta">
          {vendor.badge} · 토픽 {topicCount}종
        </span>
      </a>
      {groups.map((group) => (
        <div className="vendor-nav__group" key={group.key}>
          <p className="vendor-nav__group-label">{group.label}</p>
          {group.sections.map((section) => (
            <SectionNavItem
              key={section.id}
              section={section}
              href={`#/${vendor.id}/${section.id}`}
              active={activeSectionId === section.id}
            />
          ))}
        </div>
      ))}
    </section>
  );
}

export type { GuideSection, TopicSection };
