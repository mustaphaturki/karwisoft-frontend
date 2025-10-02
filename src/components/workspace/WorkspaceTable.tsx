// WorkspaceTable.tsx
import React from "react";

interface Column {
  header: string;
  accessor: string;
  render?: (row: any) => React.ReactNode;
}

interface WorkspaceTableProps {
  columns: Column[];
  data: Record<string, any>[];
}

const WorkspaceTable: React.FC<WorkspaceTableProps> = ({ columns, data }) => {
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
          {data.map((row, idx) => (
            <tr
              key={idx}
              className="hover:bg-blue-50 transition duration-150 ease-in-out"
            >
              {columns.map((column, colIdx) => (
                <td key={colIdx} className="px-4 py-3 whitespace-nowrap">
                  {column.render ? column.render(row) : row[column.accessor]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default WorkspaceTable;
