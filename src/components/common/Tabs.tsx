/** 탭 스트립 — Carbon product-tab: 선택 탭은 2px 파란 밑줄 */

import { useState, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export function Tabs({ items }: { items: TabItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? '');
  const active = items.find((item) => item.id === activeId) ?? items[0];
  if (items.length === 0 || active === undefined) return null;

  return (
    <div className="tabs">
      <div className="tabs__strip" role="tablist">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === active.id}
            className={`tabs__tab ${item.id === active.id ? 'tabs__tab--selected' : ''}`}
            onClick={() => setActiveId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="tabs__panel">{active.content}</div>
    </div>
  );
}
