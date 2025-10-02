// src/components/workspace/DossierTable.tsx
import React from "react";

interface Column {
  header: string;
  accessor: string;
  render?: (row: any) => React.ReactNode;
}

interface DossierTableProps {
  columns: Column[];
  data: Record<string, any>[];
  expandedRowId: number | null;
  onToggleExpand: (id: number) => void;
  expandedRowRenderer?: (row: any) => React.ReactNode;
}

const DossierTable: React.FC<DossierTableProps> = ({
  columns,
  data,
  expandedRowId,
  expandedRowRenderer,
}) => {
  return (
    <div className="w-full overflow-x-auto bg-white rounded-2xl shadow-md ring-1 ring-gray-100">
      <table className="w-full min-w-[900px] text-sm text-gray-700">
        <thead>
          <tr>
            {columns.map((column, idx) => (
              <th
                key={idx}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 bg-gray-50"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <React.Fragment key={row.id}>
              <tr className="hover:bg-blue-50 transition duration-150 ease-in-out border-b border-gray-100">
                {columns.map((column, colIdx) => (
                  <td key={colIdx} className="px-4 py-3 whitespace-nowrap">
                    {column.render ? column.render(row) : row[column.accessor]}
                  </td>
                ))}
              </tr>
              {expandedRowId === row.id && expandedRowRenderer && (
                <tr className="bg-gray-50">
                  <td colSpan={columns.length} className="px-4 py-4">
                    {expandedRowRenderer(row)}
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DossierTable;
