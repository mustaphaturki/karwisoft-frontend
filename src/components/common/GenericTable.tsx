// src/commun/GenericTable.tsx
import React from 'react';

export interface GenericTableProps<T> {
  headers: string[];
  data: T[];
  renderRow: (item: T, index: number) => React.ReactNode;
}

const GenericTable = <T,>({ headers, data, renderRow }: GenericTableProps<T>) => {
  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100">
      <table className="min-w-full text-sm text-gray-700">
        <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
          <tr>
            {headers.map((header, idx) => (
              <th key={idx} className="px-4 py-3 text-left whitespace-nowrap">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => renderRow(item, index))}
        </tbody>
      </table>
    </div>
  );
};

export default GenericTable;