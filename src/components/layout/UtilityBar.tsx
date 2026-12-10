/** 유틸리티 바 — 항상 작성 부서 / 작성자 / 작성일을 렌더링한다(없으면 —). */

import { PORTAL } from '../../data/portal';
import { NOT_SPECIFIED } from '../../utils/documentInfo';

export function UtilityBar() {
  const { meta } = PORTAL;
  return (
    <div className="utility-bar">
      <span className="utility-bar__brand">AXBIS · VDA5050 플레이그라운드</span>
      <span className="utility-bar__meta">
        <span>작성 부서 {meta.department ?? NOT_SPECIFIED}</span>
        <span aria-hidden="true">·</span>
        <span>작성자 {meta.author ?? NOT_SPECIFIED}</span>
        <span aria-hidden="true">·</span>
        <span>작성일 {meta.date ?? NOT_SPECIFIED}</span>
      </span>
    </div>
  );
}
