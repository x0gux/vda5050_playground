/** 사이드바 — 전체 개요 + 모든 제조사와 그 인터페이스 문서를 노출한다. */

import { VENDORS } from '../../data/vendors';
import { VendorNavGroup } from './VendorNavGroup';

interface SidebarProps {
  activeVendorId: string | null;
  activeSectionId: string | null;
}

export function Sidebar({ activeVendorId, activeSectionId }: SidebarProps) {
  return (
    <nav className="sidebar" aria-label="문서 내비게이션">
      <a className={`sidebar__overview ${activeVendorId === null ? 'sidebar__overview--active' : ''}`} href="#/overview">
        전체 개요
      </a>
      {VENDORS.map((vendor) => (
        <VendorNavGroup key={vendor.id} vendor={vendor} activeSectionId={activeVendorId === vendor.id ? activeSectionId : null} />
      ))}
      <p className="sidebar__foot">
        원문 매뉴얼: kuka.html · VDA5050_TUSK_COMMAND_INTERFACE.html
      </p>
    </nav>
  );
}
