/**
 * 해시 기반 라우팅 훅 — URL 해시(#/overview, #/kuka/order)와 화면 상태를 동기화한다.
 * 빈 해시와 알 수 없는 경로는 전체 개요로, 잘못된 섹션 id는 해당 벤더 개요로 해석한다.
 */

import { useCallback, useEffect, useState } from 'react';
import { VENDORS } from '../data/vendors';

export type AppRoute =
  | { view: 'overview' }
  | { view: 'vendor'; vendorId: string; sectionId: string | null };

function parseHash(hash: string): AppRoute {
  const segments = hash.replace(/^#\/?/, '').split('/').filter((segment) => segment !== '');
  if (segments.length === 0 || segments[0] === 'overview') return { view: 'overview' };

  const vendor = VENDORS.find((candidate) => candidate.id === segments[0]);
  if (!vendor) return { view: 'overview' };

  const sectionId = segments[1] ?? null;
  const section =
    sectionId === null ? null : vendor.sections.find((candidate) => candidate.id === sectionId) ?? null;

  return { view: 'vendor', vendorId: vendor.id, sectionId: section === null ? null : section.id };
}

function routeToHash(route: AppRoute): string {
  if (route.view === 'overview') return '#/overview';
  return `#/${route.vendorId}${route.sectionId === null ? '' : `/${route.sectionId}`}`;
}

export function useHashRoute(): [AppRoute, (route: AppRoute) => void] {
  const [route, setRoute] = useState<AppRoute>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    window.location.hash = routeToHash(next);
    setRoute(next);
  }, []);

  return [route, navigate];
}
