/**
 * 플레이그라운드 패널 — 토픽 페이지의 인터랙티브 영역.
 * OUT 토픽: 폼 → JSON 편집기 → 발행(Mock/Live) → state 로그
 * IN 토픽: 구독 시뮬레이터(주기 state · connection 이벤트 · 오류 주입) 또는 Live 구독
 */

import { useState } from 'react';
import type { TopicSection, VendorDef } from '../../types/vda';
import { usePlayground } from '../../hooks/usePlayground';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { SectionHeading } from '../common/SectionHeading';
import { SegmentedControl } from '../common/SegmentedControl';
import { BrokerSettings } from './BrokerSettings';
import { MessageLog } from './MessageLog';
import { PayloadBuilder } from './PayloadBuilder';

interface PlaygroundPanelProps {
  vendor: VendorDef;
  section: TopicSection;
}

export function PlaygroundPanel({ vendor, section }: PlaygroundPanelProps) {
  const api = usePlayground(vendor, section);
  const [json, setJson] = useState('');
  const isOut = section.direction === 'out';
  const isLive = api.settings.mode === 'live';

  return (
    <section className="playground">
      <SectionHeading
        aside={
          <SegmentedControl
            value={api.settings.mode}
            options={[
              { value: 'mock', label: 'Mock' },
              { value: 'live', label: 'Live' },
            ]}
            onChange={(value) => api.patchSettings({ mode: value as 'mock' | 'live' })}
          />
        }
      >
        플레이그라운드
      </SectionHeading>

      <p className="playground__hint">
        {isOut
          ? isLive
            ? 'Live 모드 — WebSocket MQTT 브로커에 연결해 실제 토픽으로 발행한다. 브로커가 WebSocket을 지원해야 한다.'
            : 'Mock 모드 — 벤더 규칙을 검증하고 로봇의 state 응답(수락 → 주행 → 완료)을 재현한다.'
          : isLive
            ? 'Live 모드 — 브로커에 구독해 실제 보고 메시지를 수신한다.'
            : `Mock 구독 시뮬레이터 — ${section.streamNote ?? '주기 state 보고를 재현한다.'}`}
      </p>

      {isLive && (
        <BrokerSettings
          settings={api.settings}
          patch={api.patchSettings}
          connected={api.streaming}
          onConnect={isOut ? api.connectLive : api.startStream}
          onDisconnect={api.disconnectLive}
        />
      )}

      {isOut ? (
        <div className="playground__editor">
          <PayloadBuilder vendor={vendor} section={section} onJson={setJson} />
          <label className="json-editor">
            <span className="text-input__label">발행 payload — 직접 수정할 수 있다</span>
            <textarea
              spellCheck={false}
              value={json}
              onChange={(event) => setJson(event.target.value)}
              rows={16}
            />
          </label>
          <div className="playground__actions">
            <Button variant="primary" onClick={() => api.publish(json)}>
              발행 (publish)
            </Button>
            <Button variant="ghost" onClick={() => api.clearEvents()}>
              로그 지우기
            </Button>
          </div>
        </div>
      ) : (
        <div className="playground__simulator">
          <div className="playground__actions">
            {api.streaming ? (
              <Button variant="secondary" onClick={api.stopStream}>
                스트림 정지
              </Button>
            ) : (
              <Button variant="primary" onClick={api.startStream}>
                {isLive ? '구독 시작' : '상태 스트림 시작'}
              </Button>
            )}
            {section.id === 'state' && !isLive && (
              <>
                <Button variant="tertiary" onClick={api.injectError}>
                  비상 정지 오류 주입
                </Button>
                <Button variant="ghost" onClick={api.clearError}>
                  오류 해제
                </Button>
              </>
            )}
            {section.id === 'connection' && !isLive && (
              <>
                <Button variant="tertiary" onClick={() => api.emitConnection('ONLINE')}>
                  ONLINE 보고
                </Button>
                <Button variant="tertiary" onClick={() => api.emitConnection('OFFLINE')}>
                  OFFLINE 보고
                </Button>
                <Button variant="ghost" onClick={() => api.emitConnection('CONNECTIONBROKEN')}>
                  CONNECTIONBROKEN 보고
                </Button>
              </>
            )}
          </div>
          <p className="playground__status">
            <Badge tone={api.streaming ? 'green' : 'gray'}>{api.streaming ? '스트리밍 중' : '대기'}</Badge>
            {api.status}
          </p>
        </div>
      )}

      {isOut && (
        <p className="playground__status">
          <Badge tone="blue">{api.settings.mode === 'mock' ? 'Mock' : 'Live'}</Badge>
          {api.status}
        </p>
      )}

      <MessageLog events={api.events} onClear={api.clearEvents} />
    </section>
  );
}
