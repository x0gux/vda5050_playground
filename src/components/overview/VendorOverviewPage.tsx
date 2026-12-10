/** 벤더 개요 — 제조사 문서의 표지. 문서 정보 8타일 + 토픽/가이드 바로가기 */

import { exampleSections, guideSections, topicSections } from '../../data/vendors';
import type { VendorDef } from '../../types/vda';
import { vendorDocumentInfo } from '../../utils/documentInfo';
import { Badge } from '../common/Badge';
import { MethodTag } from '../common/MethodTag';
import { DocumentInfoSection } from './DocumentInfoSection';

export function VendorOverviewPage({ vendor }: { vendor: VendorDef }) {
  return (
    <article className="vendor-page">
      <header className="vendor-hero">
        <p className="vendor-hero__eyebrow">{vendor.shortLabel}</p>
        <h1 className="vendor-hero__title">{vendor.pageTitle}</h1>
        <p className="vendor-hero__summary">{vendor.summary}</p>
        <div className="vendor-hero__badges">
          <Badge tone="blue">{vendor.badge}</Badge>
          <Badge tone="gray">{vendor.docTitle}</Badge>
        </div>
      </header>

      <DocumentInfoSection entries={vendorDocumentInfo(vendor)} />

      <section className="topic-cards">
        <h2>인터페이스 토픽</h2>
        <div className="topic-cards__grid">
          {topicSections(vendor).map((topic) => (
            <a className="topic-card" key={topic.id} href={`#/${vendor.id}/${topic.id}`}>
              <div className="topic-card__head">
                <MethodTag direction={topic.direction} />
                <span className="topic-card__qos">{topic.qos}</span>
              </div>
              <h3>{topic.nav}</h3>
              <p>{topic.summary}</p>
              <code className="topic-card__path">
                {topic.topicTemplate.replace('{serialNumber}', vendor.defaultSerial)}
              </code>
            </a>
          ))}
        </div>
      </section>

      <section className="doc-links">
        <div className="doc-links__group">
          <h2>가이드</h2>
          <ul>
            {guideSections(vendor).map((section) => (
              <li key={section.id}>
                <a href={`#/${vendor.id}/${section.id}`}>{section.nav}</a>
                <span>{section.summary}</span>
              </li>
            ))}
          </ul>
        </div>
        {exampleSections(vendor).length > 0 && (
          <div className="doc-links__group">
            <h2>예제</h2>
            <ul>
              {exampleSections(vendor).map((section) => (
                <li key={section.id}>
                  <a href={`#/${vendor.id}/${section.id}`}>{section.nav}</a>
                  <span>{section.summary}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </article>
  );
}
