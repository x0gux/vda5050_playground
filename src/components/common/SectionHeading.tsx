/** 섹션 헤딩 — 문서 페이지 안의 h2 수준 제목 */

import type { ReactNode } from 'react';

export function SectionHeading({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="section-heading">
      <h2>{children}</h2>
      {aside !== undefined && <div className="section-heading__aside">{aside}</div>}
    </div>
  );
}
