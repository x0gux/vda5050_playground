/** 상단 바 — 전체 개요에서는 포털 타이틀, 벤더 페이지에서는 벤더 문서 타이틀과 배지를 표시한다. */

interface TopBarProps {
  title: string;
  badge: string;
  version?: string;
}

export function TopBar({ title, badge, version }: TopBarProps) {
  return (
    <header className="top-bar">
      <span className="top-bar__logomark" aria-hidden="true" />
      <div className="top-bar__titles">
        <span className="top-bar__title">{title}</span>
        <span className="top-bar__badge">{badge}</span>
      </div>
      {version !== undefined && <span className="top-bar__version">{version}</span>}
    </header>
  );
}
