/** 문서 섹션 페이지 — guide/example는 블록 렌더러, topic는 토픽 문서 + 플레이그라운드 */

import type { GuideSection, TopicSection, VendorDef } from '../../types/vda';
import { SectionHeading } from '../common/SectionHeading';
import { GuideBlocks } from './GuideBlocks';
import { TopicHeader } from './TopicHeader';
import { PlaygroundPanel } from '../playground/PlaygroundPanel';
import { SnippetSection } from '../playground/SnippetSection';

interface DocSectionPageProps {
  vendor: VendorDef;
  section: TopicSection | GuideSection;
}

export function DocSectionPage({ vendor, section }: DocSectionPageProps) {
  if (section.kind !== 'topic') {
    return (
      <article className="doc-page">
        <header className="doc-page__head">
          <p className="doc-page__kind">{section.kind === 'guide' ? '가이드' : '예제'}</p>
          <h1>{section.heading}</h1>
          <p className="doc-page__summary">{section.summary}</p>
        </header>
        <GuideBlocks blocks={section.blocks} />
      </article>
    );
  }

  return (
    <article className="doc-page">
      <TopicHeader vendor={vendor} section={section} />
      {section.bullets !== undefined && (
        <section className="doc-page__rules">
          <ul>
            {section.bullets.map((bullet, index) => (
              <li key={index}>{bullet}</li>
            ))}
          </ul>
        </section>
      )}

      {section.tables.map((table) => (
        <div className="doc-page__table" key={table.id}>
          <SectionHeading aside={<span className="doc-page__table-note">원문 표</span>}>
            {table.caption ?? '필드 정의'}
          </SectionHeading>
          <GuideBlocks blocks={[{ type: 'table', table }]} />
        </div>
      ))}

      {section.examples.length > 0 && (
        <section className="doc-page__examples">
          <SectionHeading>발행 · 응답 원문</SectionHeading>
          {section.examples.map((example) => (
            <GuideBlocks
              key={example.id}
              blocks={[
                {
                  type: 'code',
                  title: example.title,
                  badge: example.badge,
                  json: example.json,
                  note: example.note,
                },
              ]}
            />
          ))}
        </section>
      )}

      <SnippetSection vendor={vendor} section={section} />
      <PlaygroundPanel vendor={vendor} section={section} />
    </article>
  );
}
