/** 브로커 접속 설정 — Live 모드에서만 표시. 제조사별로 저장된다. */

import type { ConnectionSettings } from '../../types/vda';
import { Button } from '../common/Button';
import { TextInput } from '../common/TextInput';

interface BrokerSettingsProps {
  settings: ConnectionSettings;
  patch: (patch: Partial<ConnectionSettings>) => void;
  connected: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function BrokerSettings({ settings, patch, connected, onConnect, onDisconnect }: BrokerSettingsProps) {
  return (
    <div className="broker-settings">
      <div className="broker-settings__grid">
        <TextInput
          label="브로커 URL (WebSocket)"
          type="text"
          value={settings.url}
          placeholder="ws://broker.example.com:9001"
          onChange={(event) => patch({ url: event.target.value })}
        />
        <TextInput
          label="시리얼 번호"
          type="text"
          value={settings.serialNumber}
          onChange={(event) => patch({ serialNumber: event.target.value })}
        />
        <TextInput
          label="사용자명 (선택)"
          type="text"
          value={settings.username}
          onChange={(event) => patch({ username: event.target.value })}
        />
        <TextInput
          label="비밀번호 (선택)"
          type="password"
          value={settings.password}
          onChange={(event) => patch({ password: event.target.value })}
        />
      </div>
      <div className="broker-settings__actions">
        {connected ? (
          <Button variant="secondary" onClick={onDisconnect}>
            연결 해제
          </Button>
        ) : (
          <Button variant="secondary" onClick={onConnect}>
            브로커 연결
          </Button>
        )}
      </div>
    </div>
  );
}
