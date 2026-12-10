/** 문서 정보 섹션 — 모든 문서가 같은 8개 라벨·순서를 공유하는 메타 그리드 */

import type { DocumentInfoEntry } from '../../utils/documentInfo';

export function DocumentInfoSection({ entries }: { entries: DocumentInfoEntry[] }) {
  return (
    <section className="doc-info">
      <h2 className="doc-info__title">문서 정보</h2>
      <dl className="meta-grid">
        {entries.map((entry) => (
          <div className="meta-grid__tile" key={entry.label}>
            <dt>{entry.label}</dt>
            <dd>{entry.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
