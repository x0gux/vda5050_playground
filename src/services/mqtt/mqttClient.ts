/**
 * Live MQTT 클라이언트 — 실제 브로커에 WebSocket(mqtt.js)으로 접속해
 * order / instantActions를 발행하고 state / connection을 구독한다.
 * Mock과 같은 PlaygroundEvent 형태로 로그에 흘려보낸다.
 * mqtt.js는 Live 모드에서만 필요하므로 dynamic import로 지연 로딩한다.
 */

import type { MqttClient } from 'mqtt';
import type { PlaygroundEvent } from '../../types/vda';
import { clockStamp, nextEventId } from '../../utils/format';

export interface LiveMqttConfig {
  url: string;
  username?: string;
  password?: string;
  clientId: string;
}

export interface LiveMqttHandlers {
  onEvent: (event: PlaygroundEvent) => void;
  onStatus: (status: string) => void;
}

export class LiveMqtt {
  private client: MqttClient | null = null;
  private readonly handlers: LiveMqttHandlers;

  constructor(handlers: LiveMqttHandlers) {
    this.handlers = handlers;
  }

  async connect(config: LiveMqttConfig, subscribeTopics: string[]): Promise<void> {
    this.disconnect();
    let mqtt: typeof import('mqtt');
    try {
      mqtt = await import('mqtt');
    } catch (error) {
      this.handlers.onStatus(`mqtt.js 로드 실패 — ${(error as Error).message}`);
      return;
    }

    try {
      this.client = mqtt.connect(config.url, {
        clientId: config.clientId,
        username: config.username || undefined,
        password: config.password || undefined,
        keepalive: 30,
        reconnectPeriod: 4000,
        connectTimeout: 8000,
      });
    } catch (error) {
      this.handlers.onStatus(`접속 실패 — ${(error as Error).message}`);
      return;
    }

    this.client.on('connect', () => {
      this.handlers.onStatus('브로커 연결됨');
      if (this.client) {
        this.client.subscribe(subscribeTopics, (error) => {
          this.handlers.onStatus(
            error ? `구독 실패 — ${error.message}` : `구독 중: ${subscribeTopics.join(', ')}`,
          );
        });
      }
    });
    this.client.on('reconnect', () => this.handlers.onStatus('브로커 재접속 시도 중…'));
    this.client.on('close', () => this.handlers.onStatus('브로커 연결 종료'));
    this.client.on('error', (error) => this.handlers.onStatus(`오류 — ${error.message}`));
    this.client.on('message', (topic, payload) => {
      const text = payload.toString();
      const kind: PlaygroundEvent['kind'] = topic.endsWith('/state')
        ? 'state'
        : topic.endsWith('/connection')
          ? 'connection'
          : 'status';
      this.handlers.onEvent({
        id: nextEventId(),
        ts: clockStamp(),
        direction: 'sub',
        kind,
        topic,
        payload: text,
      });
    });
  }

  publish(topic: string, payload: string, qos: 0 | 1 = 0): void {
    if (!this.client || !this.client.connected) {
      this.handlers.onStatus('발행 실패 — 브로커에 연결되어 있지 않습니다.');
      return;
    }
    this.client.publish(topic, payload, { qos, retain: false });
    this.handlers.onEvent({
      id: nextEventId(),
      ts: clockStamp(),
      direction: 'pub',
      kind: topic.endsWith('/instantActions') ? 'instantActions' : 'order',
      topic,
      payload,
      label: '발행',
    });
  }

  disconnect(): void {
    if (this.client) {
      this.client.end(true);
      this.client = null;
      this.handlers.onStatus('연결 해제');
    }
  }

  isConnected(): boolean {
    return this.client?.connected ?? false;
  }
}
