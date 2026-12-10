/**
 * 제조사별 접속 설정 — Mock/Live 모드와 브로커 정보를 localStorage에 저장한다.
 * 키에 vendorId를 넣어 제조사별 설정이 서로 간섭하지 않게 한다.
 */

import { useCallback, useEffect, useState } from 'react';
import type { ConnectionSettings, VendorDef } from '../types/vda';

function settingsKey(vendorId: string): string {
  return `vda5050:connection:${vendorId}`;
}

function defaultSettings(vendor: VendorDef): ConnectionSettings {
  return {
    mode: 'mock',
    url: vendor.liveBrokerUrl,
    username: '',
    password: '',
    serialNumber: vendor.defaultSerial,
  };
}

export function useConnectionSettings(
  vendor: VendorDef,
): [ConnectionSettings, (patch: Partial<ConnectionSettings>) => void] {
  const [settings, setSettings] = useState<ConnectionSettings>(() => {
    try {
      const stored = window.localStorage.getItem(settingsKey(vendor.id));
      if (stored) return { ...defaultSettings(vendor), ...(JSON.parse(stored) as ConnectionSettings) };
    } catch {
      // 손상된 저장값은 기본값으로 대체한다.
    }
    return defaultSettings(vendor);
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(settingsKey(vendor.id), JSON.stringify(settings));
    } catch {
      // 저장 실패는 무시 — 세션 내 상태로만 동작한다.
    }
  }, [vendor.id, settings]);

  const patch = useCallback((partial: Partial<ConnectionSettings>) => {
    setSettings((previous) => ({ ...previous, ...partial }));
  }, []);

  return [settings, patch];
}
