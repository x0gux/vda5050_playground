/** 가이드 블록 렌더러 — guide/example 섹션의 blocks 배열을 순서대로 그린다. */

import type { Block } from '../../types/vda';
import { Callout } from '../common/Callout';
import { DataTable } from '../common/DataTable';
import { JsonBlock } from '../common/JsonBlock';

export function GuideBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="guide-blocks">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'h3':
            return <h3 key={index}>{block.text}</h3>;
          case 'p':
            return <p key={index} className="guide-blocks__p">{block.text}</p>;
          case 'bullets':
            return (
              <ul key={index}>
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            );
          case 'table':
            return <DataTable key={index} table={block.table} />;
          case 'code':
            return <JsonBlock key={index} json={block.json} title={block.title} badge={block.badge} note={block.note} />;
          case 'note':
            return (
              <Callout key={index} title={block.title}>
                {block.text}
              </Callout>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
