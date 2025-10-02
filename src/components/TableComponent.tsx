import React from 'react';

interface Column<T> {
  key: string;
  title: string;
  render?: (item: T) => React.ReactNode;
}

interface TableComponentProps<T> {
  columns: Column<T>[];
  data: T[];
  selectedIds: number[];
  onSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelectOne: (id: number, checked: boolean) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  itemsPerPage: number;
  totalItems: number;
  getId: (item: T) => number; // Function to get ID from item
}

const TableComponent = <T,>({
  columns,
  data,
  selectedIds,
  onSelectAll,
  onSelectOne,
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  totalItems,
  getId,
}: TableComponentProps<T>) => {
  return (
    <>
      <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100">
        <table className="min-w-full text-sm text-gray-700">
          {/* Table header */}
          <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.length > 0 && selectedIds.length === data.length}
                  onChange={onSelectAll}
                  className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                />
              </th>
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3 text-left">
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          {/* Table body */}
          <tbody>
            {data.map((item) => {
              const id = getId(item);
              return (
                <tr 
                  key={id} 
                  className={`border-b hover:bg-gray-50 ${selectedIds.includes(id) ? "bg-blue-100" : ""}`}
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(id)}
                      onChange={(e) => onSelectOne(id, e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-500"
                    />
                  </td>
                  {columns.map((col) => (
                    <td key={`${id}-${col.key}`} className="px-4 py-3">
                      {col.render ? col.render(item) : (item as any)[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Affichage de {(currentPage - 1) * itemsPerPage + 1} à{' '}
            {Math.min(currentPage * itemsPerPage, totalItems)} sur {totalItems} éléments
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded border ${
                currentPage === 1
                  ? 'bg-gray-100 text-gray-400'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              Précédent
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`px-3 py-1 rounded border ${
                  currentPage === page
                    ? 'bg-blue-900 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
            
            <button
              onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded border ${
                currentPage === totalPages
                  ? 'bg-gray-100 text-gray-400'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              Suivant
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default TableComponent;