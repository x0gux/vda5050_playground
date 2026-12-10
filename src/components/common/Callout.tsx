/** 콜아웃 — surface-1 밴드 + 왼쪽 3px 강조선 (그림자 없음) */

export function Callout({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <aside className="callout">
      {title !== undefined && <p className="callout__title">{title}</p>}
      <div className="callout__body">{children}</div>
    </aside>
  );
}
