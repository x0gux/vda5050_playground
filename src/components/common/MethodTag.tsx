/**
 * Swagger 스타일 메서드 태그의 MQTT 버전 —
 * PUBLISH(파랑) / SUBSCRIBE(초록) 솔리드 정사각 태그로 토픽 방향을 표시한다.
 */

import type { Direction } from '../../types/vda';

export function MethodTag({ direction }: { direction: Direction }) {
  return (
    <span className={`method-tag method-tag--${direction}`}>
      {direction === 'out' ? 'PUBLISH' : 'SUBSCRIBE'}
    </span>
  );
}
