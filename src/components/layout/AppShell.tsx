/** 앱 셸 — 유틸리티 바 · 상단 바 · 사이드바 · 본문 배치 */

import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { UtilityBar } from './UtilityBar';

interface AppShellProps {
  topBar: { title: string; badge: string; version?: string };
  activeVendorId: string | null;
  activeSectionId: string | null;
  children: ReactNode;
}

export function AppShell({ topBar, activeVendorId, activeSectionId, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <UtilityBar />
      <TopBar {...topBar} />
      <div className="app-shell__body">
        <Sidebar activeVendorId={activeVendorId} activeSectionId={activeSectionId} />
        <main className="app-shell__content">{children}</main>
      </div>
    </div>
  );
}
