/** 토픽 헤더 — 방향 배지 · QoS · 스키마 · 토픽 경로를 Swagger 스타일로 표시한다. */

import type { TopicSection, VendorDef } from '../../types/vda';
import { topicTemplateResolved } from '../../data/vendors';
import { MethodTag } from '../common/MethodTag';

interface TopicHeaderProps {
  vendor: VendorDef;
  section: TopicSection;
}

export function TopicHeader({ vendor, section }: TopicHeaderProps) {
  return (
    <header className="topic-header">
      <div className="topic-header__badges">
        <MethodTag direction={section.direction} />
        <span className="topic-header__qos">{section.qos}</span>
        {section.schema !== undefined && <span className="topic-header__schema">{section.schema}</span>}
      </div>
      <h1>{section.heading}</h1>
      <code className="topic-header__path">
        {topicTemplateResolved(section.topicTemplate, vendor.defaultSerial)}
      </code>
      <p className="topic-header__summary">{section.summary}</p>
    </header>
  );
}
