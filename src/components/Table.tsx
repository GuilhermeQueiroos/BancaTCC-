import type { ReactNode } from 'react';

export interface Column<T> {
  header: string;
  render: (item: T) => ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (item: T) => number | string;
  renderActions?: (item: T) => ReactNode;
  rowClassName?: (item: T) => string;
  emptyMessage?: string;
}

export default function Table<T>({
  columns,
  data,
  rowKey,
  renderActions,
  rowClassName,
  emptyMessage = 'Nenhum registro encontrado.',
}: TableProps<T>) {
  const totalColunas = columns.length + (renderActions ? 1 : 0);

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead>
          <tr>
            {columns.map((coluna) => (
              <th key={coluna.header}>{coluna.header}</th>
            ))}
            {renderActions && <th>Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={totalColunas} className="text-center text-muted py-4">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr key={rowKey(item)} className={rowClassName ? rowClassName(item) : ''}>
                {columns.map((coluna) => (
                  <td key={coluna.header}>{coluna.render(item)}</td>
                ))}
                {renderActions && <td>{renderActions(item)}</td>}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
