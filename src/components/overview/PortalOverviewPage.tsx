/** 전체 개요 — 기본 랜딩 페이지. 두 제조사의 VDA5050 문서를 같은 기준으로 요약한다. */

import { PORTAL } from '../../data/portal';
import { guideSections, topicSections, VENDORS } from '../../data/vendors';
import { portalDocumentInfo } from '../../utils/documentInfo';
import { Badge } from '../common/Badge';
import { DocumentInfoSection } from './DocumentInfoSection';

export function PortalOverviewPage() {
  const entries = portalDocumentInfo(PORTAL.meta);

  return (
    <article className="portal-page">
      <header className="portal-hero">
        <p className="portal-hero__eyebrow">VDA5050 · MQTT 3.1.1 · 두 개 제조사</p>
        <h1 className="portal-hero__title">{PORTAL.title}</h1>
        <p className="portal-hero__tagline">{PORTAL.tagline}</p>
        <div className="portal-hero__badges">
          <Badge tone="blue">VDA5050 v2.0.0</Badge>
          <Badge tone="gray">MQTT 3.1.1</Badge>
          <Badge tone="gray">KUKA · TUSK</Badge>
        </div>
      </header>

      <section className="stat-grid">
        <div className="stat-tile">
          <span className="stat-tile__value">2개</span>
          <span className="stat-tile__label">제조사 매뉴얼</span>
        </div>
        <div className="stat-tile">
          <span className="stat-tile__value">{entries[4].value}</span>
          <span className="stat-tile__label">문서 기준 토픽</span>
        </div>
        <div className="stat-tile">
          <span className="stat-tile__value">{entries[5].value}</span>
          <span className="stat-tile__label">OUT · IN 구성</span>
        </div>
        <div className="stat-tile">
          <span className="stat-tile__value">4종</span>
          <span className="stat-tile__label">플레이그라운드 토픽/제조사</span>
        </div>
      </section>

      <section className="vendor-cards">
        {VENDORS.map((vendor) => (
          <a className="vendor-card" key={vendor.id} href={`#/${vendor.id}`}>
            <div className="vendor-card__head">
              <h2>{vendor.name}</h2>
              <Badge tone="blue">{vendor.badge}</Badge>
            </div>
            <p className="vendor-card__summary">{vendor.summary}</p>
            <dl className="vendor-card__facts">
              <div>
                <dt>문서</dt>
                <dd>{vendor.docTitle}</dd>
              </div>
              <div>
                <dt>토픽</dt>
                <dd>{vendor.topicCountLabel} · 플레이그라운드 {topicSections(vendor).length}종</dd>
              </div>
              <div>
                <dt>성공 판정</dt>
                <dd>{vendor.successRuleLabel}</dd>
              </div>
            </dl>
            <span className="vendor-card__cta">{vendor.pageTitle} 열기 →</span>
          </a>
        ))}
      </section>

      <DocumentInfoSection entries={entries} />

      <section className="portal-guide">
        <h2>이용 안내</h2>
        <ul>
          <li>
            해시 라우팅 — <code>#/overview</code> · <code>#/kuka</code> · <code>#/kuka/order</code> ·{' '}
            <code>#/tusk/state</code> 형태. 빈 해시나 알 수 없는 경로는 전체 개요로 돌아온다.
          </li>
          <li>토픽 페이지는 발행(OUT)/구독(IN) 배지, 필드 표, 발행 원문과 응답 원문, 4개 언어 스니펫을 제공한다.</li>
          <li>플레이그라운드는 기본 Mock 모드로 동작하며, WebSocket을 지원하는 MQTT 브로커 주소를 넣으면 Live 모드로 실제 발행·구독이 가능하다.</li>
          <li>가이드 문서: {VENDORS.map((vendor) => `${vendor.name} ${guideSections(vendor).length}편`).join(' · ')}</li>
        </ul>
      </section>
    </article>
  );
}
