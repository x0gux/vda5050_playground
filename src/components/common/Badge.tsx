/** 범용 정사각 배지 — Carbon tag 톤 (0px 코너, 캡션 크기) */

import type { ReactNode } from 'react';

export type BadgeTone = 'blue' | 'green' | 'gray' | 'red' | 'yellow';

const TONE_CLASS: Record<BadgeTone, string> = {
  blue: 'badge--blue',
  green: 'badge--green',
  gray: 'badge--gray',
  red: 'badge--red',
  yellow: 'badge--yellow',
};

export function Badge({ tone = 'gray', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`badge ${TONE_CLASS[tone]}`}>{children}</span>;
}
