/** 복사 버튼 — 클립보드 훅을 사용하는 1회성 복사 */

import { useClipboard } from '../../hooks/useClipboard';
import { Button } from './Button';

export function CopyButton({ text, label = '복사' }: { text: string; label?: string }) {
  const [copied, copy] = useClipboard();
  return (
    <Button variant="ghost" className="copy-button" onClick={() => copy(text)}>
      {copied ? '복사됨' : label}
    </Button>
  );
}
