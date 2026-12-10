/**
 * 플레이그라운드 상태 머신 — 토픽 페이지의 Mock/Live 발행·구독을 통제한다.
 * Mock은 벤더 인식 MockRobot, Live는 WebSocket MQTT 클라이언트를 구동하며
 * 두 경로 모두 동일한 PlaygroundEvent 스트림으로 로그에 쌓인다.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { findTopicTemplate, topicTemplateResolved } from '../data/vendors';
import { LiveMqtt } from '../services/mqtt/mqttClient';
import { MockRobot } from '../services/mock/mockRobot';
import type { ConnectionSettings, PlaygroundEvent, TopicSection, VendorDef } from '../types/vda';
import { useConnectionSettings } from './useConnectionSettings';

const MAX_EVENTS = 60;

export interface PlaygroundApi {
  settings: ConnectionSettings;
  patchSettings: (patch: Partial<ConnectionSettings>) => void;
  events: PlaygroundEvent[];
  status: string;
  streaming: boolean;
  publish: (payload: string) => void;
  startStream: () => void;
  stopStream: () => void;
  emitConnection: (state: 'ONLINE' | 'OFFLINE' | 'CONNECTIONBROKEN') => void;
  injectError: () => void;
  clearError: () => void;
  connectLive: () => void;
  disconnectLive: () => void;
  clearEvents: () => void;
}

export function usePlayground(vendor: VendorDef, section: TopicSection): PlaygroundApi {
  const [settings, patchSettings] = useConnectionSettings(vendor);
  const [events, setEvents] = useState<PlaygroundEvent[]>([]);
  const [status, setStatus] = useState('Mock 대기 중 — 발행하면 로봇 응답이 기록됩니다.');
  const [streaming, setStreaming] = useState(false);

  const robotRef = useRef<MockRobot | null>(null);
  const liveRef = useRef<LiveMqtt | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const pushEvent = useCallback((event: PlaygroundEvent) => {
    setEvents((previous) => [...previous.slice(-(MAX_EVENTS - 1)), event]);
  }, []);

  const ensureMock = useCallback((): MockRobot => {
    if (robotRef.current === null) {
      robotRef.current = new MockRobot(
        vendor,
        settingsRef.current.serialNumber,
        section.streamIntervalMs ?? 3000,
        { onEvent: pushEvent },
      );
    }
    robotRef.current.setSerialNumber(settingsRef.current.serialNumber);
    return robotRef.current;
  }, [vendor, section.streamIntervalMs, pushEvent]);

  const connectLive = useCallback(() => {
    if (liveRef.current === null) {
      liveRef.current = new LiveMqtt({ onEvent: pushEvent, onStatus: setStatus });
    }
    const serial = settingsRef.current.serialNumber;
    void liveRef.current
      .connect(
        {
          url: settingsRef.current.url,
          username: settingsRef.current.username,
          password: settingsRef.current.password,
          clientId: `vda5050-playground-${Math.random().toString(16).slice(2, 10)}`,
        },
        [findTopicTemplate(vendor, 'state'), findTopicTemplate(vendor, 'connection')]
          .map((template) => topicTemplateResolved(template, '+'))
          .filter((topic) => topic !== ''),
      )
      .finally(() => {
        void serial;
      });
  }, [vendor, pushEvent]);

  const disconnectLive = useCallback(() => {
    liveRef.current?.disconnect();
    setStreaming(false);
  }, []);

  const publish = useCallback(
    (payload: string) => {
      if (settingsRef.current.mode === 'mock') {
        ensureMock().publish(topicTemplateResolved(section.topicTemplate, settingsRef.current.serialNumber), payload);
        return;
      }
      if (liveRef.current === null) {
        connectLive();
        setStatus('브로커 연결을 시도합니다 — 연결 상태를 확인한 뒤 다시 발행해 주세요.');
        return;
      }
      const qos = section.qos.startsWith('QoS 1') ? 1 : 0;
      liveRef.current.publish(
        topicTemplateResolved(section.topicTemplate, settingsRef.current.serialNumber),
        payload,
        qos === 1 ? 1 : 0,
      );
    },
    [section.topicTemplate, section.qos, ensureMock, connectLive],
  );

  const startStream = useCallback(() => {
    if (settingsRef.current.mode === 'mock') {
      ensureMock().startStateStream(section.streamIntervalMs);
      setStreaming(true);
      return;
    }
    connectLive();
    setStreaming(true);
  }, [section.streamIntervalMs, ensureMock, connectLive]);

  const stopStream = useCallback(() => {
    robotRef.current?.stopStateStream();
    setStreaming(false);
  }, []);

  const emitConnection = useCallback((state: 'ONLINE' | 'OFFLINE' | 'CONNECTIONBROKEN') => {
    ensureMock().emitConnection(state);
  }, [ensureMock]);

  const injectError = useCallback(() => ensureMock().injectError(), [ensureMock]);
  const clearError = useCallback(() => ensureMock().clearError(), [ensureMock]);

  const clearEvents = useCallback(() => setEvents([]), []);

  // 페이지/모드 전환 시 Mock·Live 리소스를 정리한다.
  useEffect(() => {
    return () => {
      robotRef.current?.dispose();
      robotRef.current = null;
      liveRef.current?.disconnect();
      liveRef.current = null;
      setStreaming(false);
    };
  }, [vendor.id, section.id, settings.mode]);

  return {
    settings,
    patchSettings,
    events,
    status,
    streaming,
    publish,
    startStream,
    stopStream,
    emitConnection,
    injectError,
    clearError,
    connectLive,
    disconnectLive,
    clearEvents,
  };
}
