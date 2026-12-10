/** 데이터 테이블 — Carbon 데이터테이블 톤: 헤더 surface-1, 1px 헤어라인, 0px 코너 */

import type { FieldTable } from '../../types/vda';

export function DataTable({ table }: { table: FieldTable }) {
  return (
    <figure className="data-table">
      {table.caption !== undefined && <figcaption className="data-table__caption">{table.caption}</figcaption>}
      <div className="data-table__scroll">
        <table>
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th key={column.key} scope="col">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className={cellIndex === 0 ? 'data-table__lead' : undefined}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note !== undefined && <p className="data-table__note">{table.note}</p>}
    </figure>
  );
}
