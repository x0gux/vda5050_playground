/**
 * JSON 콘솔 블록 — Carbon 다크 코드 콘솔 톤(역상 캔버스) + 간단한 구문 강조.
 * // 주석은 원문 매뉴얼의 발행 맥락 설명이므로 그대로 표시한다.
 */

import type { ReactNode } from 'react';
import { CopyButton } from './CopyButton';

const TOKEN_RE = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?)|\b(true|false|null)\b/g;

function highlight(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  for (const match of text.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > lastIndex) nodes.push(text.slice(lastIndex, index));
    const [full, comment, str, colon, num, bool] = match;
    if (comment !== undefined) {
      nodes.push(
        <span key={key} className="tok-comment">
          {comment}
        </span>,
      );
    } else if (str !== undefined) {
      nodes.push(
        <span key={key} className={colon !== undefined ? 'tok-key' : 'tok-string'}>
          {str}
        </span>,
      );
      if (colon !== undefined) nodes.push(colon);
    } else if (num !== undefined) {
      nodes.push(
        <span key={key} className="tok-number">
          {num}
        </span>,
      );
    } else if (bool !== undefined) {
      nodes.push(
        <span key={key} className="tok-bool">
          {bool}
        </span>,
      );
    }
    key += 1;
    lastIndex = index + full.length;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

interface JsonBlockProps {
  json: string;
  title?: string;
  badge?: string;
  topic?: string;
  note?: string;
}

export function JsonBlock({ json, title, badge, topic, note }: JsonBlockProps) {
  const heading = topic ?? title;
  return (
    <figure className="json-block">
      {(heading !== undefined || badge !== undefined) && (
        <figcaption className="json-block__head">
          <span className="json-block__topic">
            {heading}
            {badge !== undefined && <em className="json-block__badge">{badge}</em>}
          </span>
          <CopyButton text={json.replace(/^\s*\/\/.*$/gm, '').trim()} />
        </figcaption>
      )}
      <pre className="json-block__pre">
        <code>{highlight(json)}</code>
      </pre>
      {note !== undefined && <p className="json-block__note">{note}</p>}
    </figure>
  );
}
