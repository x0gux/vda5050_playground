/** 메시지 로그 — 발행/수신 이벤트를 시간 역순 없이 순서대로, JSON은 접어서 표시한다. */

import type { PlaygroundEvent } from '../../types/vda';
import { Button } from '../common/Button';

const KIND_LABEL: Record<PlaygroundEvent['kind'], string> = {
  order: 'order',
  instantActions: 'instantActions',
  state: 'state',
  connection: 'connection',
  error: '오류',
  status: '상태',
};

export function MessageLog({ events, onClear }: { events: PlaygroundEvent[]; onClear: () => void }) {
  return (
    <div className="message-log">
      <div className="message-log__head">
        <h3>메시지 로그</h3>
        <span className="message-log__count">{events.length}건</span>
        <Button variant="ghost" onClick={onClear}>
          로그 지우기
        </Button>
      </div>
      {events.length === 0 ? (
        <p className="message-log__empty">아직 기록된 메시지가 없다. 발행하거나 스트림을 시작하면 로봇 응답이 쌓인다.</p>
      ) : (
        <ul className="message-log__list">
          {events.map((event) => (
            <li key={event.id} className={`message-log__item message-log__item--${event.direction}`}>
              <div className="message-log__row">
                <span className="message-log__time">{event.ts}</span>
                <span className={`log-tag log-tag--${event.direction}`}>
                  {event.direction === 'pub' ? '발행' : '수신'}
                </span>
                <span className="message-log__kind">{KIND_LABEL[event.kind]}</span>
                {event.label !== undefined && <span className="message-log__label">{event.label}</span>}
              </div>
              <div className="message-log__topic">{event.topic}</div>
              {event.payload !== '' && (
                <details>
                  <summary>payload 보기</summary>
                  <pre>{event.payload}</pre>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
