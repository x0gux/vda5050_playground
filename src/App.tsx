/**
 * 앱 라우팅 — #/overview · #/{vendor} · #/{vendor}/{sectionId}.
 * 빈 해시와 알 수 없는 경로는 전체 개요로, 잘못된 섹션 id는 해당 벤더 개요로 해석한다.
 * 문서 타이틀은 모든 페이지에서 "{Vendor} VDA5050 AMR 인터페이스 표준" 규격을 유지한다.
 */

import { useEffect } from 'react';
import { DocSectionPage } from './components/doc/DocSectionPage';
import { AppShell } from './components/layout/AppShell';
import { PortalOverviewPage } from './components/overview/PortalOverviewPage';
import { VendorOverviewPage } from './components/overview/VendorOverviewPage';
import { PORTAL } from './data/portal';
import { findSection, getVendor } from './data/vendors';
import { useHashRoute } from './hooks/useHashRoute';

export default function App() {
  const [route] = useHashRoute();
  const vendor = route.view === 'vendor' ? getVendor(route.vendorId) : undefined;

  useEffect(() => {
    document.title =
      vendor === undefined
        ? `${PORTAL.title} — 전체 개요`
        : vendor.pageTitle;
  }, [vendor]);

  if (route.view === 'overview' || vendor === undefined) {
    return (
      <AppShell topBar={{ title: PORTAL.title, badge: '2개 제조사', version: `포털 ${PORTAL.meta.version}` }} activeVendorId={null} activeSectionId={null}>
        <PortalOverviewPage />
      </AppShell>
    );
  }

  const section = findSection(vendor, route.sectionId);
  const topBar =
    section === null
      ? { title: vendor.pageTitle, badge: vendor.badge }
      : { title: vendor.pageTitle, badge: section.nav };

  return (
    <AppShell topBar={topBar} activeVendorId={vendor.id} activeSectionId={route.sectionId}>
      {section === null ? (
        <VendorOverviewPage vendor={vendor} />
      ) : (
        <DocSectionPage vendor={vendor} section={section} />
      )}
    </AppShell>
  );
}
