/** 코드 스니펫 — OUT 토픽은 발행 4종, IN 토픽은 구독 4종 (Shell · Python · JavaScript · C#) */

import { topicTemplateResolved } from '../../data/vendors';
import type { TopicSection, VendorDef } from '../../types/vda';
import { useConnectionSettings } from '../../hooks/useConnectionSettings';
import { publishSnippets, subscribeSnippets } from '../../utils/snippetGenerators';
import { SectionHeading } from '../common/SectionHeading';
import { Tabs } from '../common/Tabs';

interface SnippetSectionProps {
  vendor: VendorDef;
  section: TopicSection;
  payload?: string;
}

export function SnippetSection({ vendor, section, payload }: SnippetSectionProps) {
  const [settings] = useConnectionSettings(vendor);
  const topic = topicTemplateResolved(section.topicTemplate, settings.serialNumber || vendor.defaultSerial);

  const snippets =
    section.direction === 'out'
      ? publishSnippets(topic, payload ?? '{}', section.qos.includes('1') ? 1 : 0)
      : subscribeSnippets(topic);

  return (
    <section className="snippet-section">
      <SectionHeading>{section.direction === 'out' ? '발행 스니펫' : '구독 스니펫'}</SectionHeading>
      <Tabs
        items={snippets.map((snippet) => ({
          id: snippet.id,
          label: snippet.label,
          content: <pre className="snippet-section__code">{snippet.code}</pre>,
        }))}
      />
    </section>
  );
}
