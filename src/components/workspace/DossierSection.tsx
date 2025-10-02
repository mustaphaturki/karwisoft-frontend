// src/components/workspace/DossierSection.tsx
import React, { useState } from "react";
import DossierTable from "./DossierTable";
import WorkspaceMap from "./WorkspaceMap";
import Pagination from "../../components/common/Pagination";

interface Column<T = any> {
  header: string;
  accessor: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

interface MarkerData {
  id: number;
  position: [number, number];
  label: string;
  type: string;
}

interface DossierSectionProps<T = any> {
  columns: Column<T>[];
  data: T[];
  markers: MarkerData[];
  onAddClick?: () => void;
  onEditClick?: (item: T) => void;
  onDeleteSelected?: (ids: number[]) => void;
  hideMap?: boolean;
  expandedRowRenderer?: (item: T) => React.ReactNode;
  expandedRowId: number | null;
  setExpandedRowId: React.Dispatch<React.SetStateAction<number | null>>;
}

const DossierSection = <T extends { id: number }>({
  columns,
  data,
  markers,
  onAddClick,
  onEditClick,
  onDeleteSelected,
  hideMap = false,
  expandedRowRenderer,
  expandedRowId,
  setExpandedRowId,
}: DossierSectionProps<T>) => {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const itemsPerPage = 5;

  const filteredData = data.filter((item) =>
    Object.values(item).some((val: unknown) =>
      typeof val === "string" && val.toLowerCase().includes(search.toLowerCase())
    )
  );

  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleRowSelection = (id: number) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  const selectedItems = paginatedData.filter((row) => selectedRows.includes(row.id));

  const handleDeleteSelected = () => {
    if (selectedRows.length === 0) return;
    const confirmed = window.confirm("Voulez-vous supprimer les éléments sélectionnés ?");
    if (confirmed) {
      onDeleteSelected?.(selectedRows);
      setSelectedRows([]);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full p-6 bg-white rounded-2xl shadow">
      {!hideMap && (
        <div className="w-full">
          <WorkspaceMap markers={markers} />
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <input
          type="text"
          placeholder="🔍 Rechercher..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="px-4 py-2 border border-gray-300 rounded-md w-full md:w-1/3"
        />
        <div className="flex gap-3">
          {selectedRows.length > 0 && (
            <>
              {selectedRows.length === 1 && (
                <button
                  onClick={() => onEditClick?.(selectedItems[0])}
                  className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
                >
                  ✏️ Modifier
                </button>
              )}
              <button
                onClick={handleDeleteSelected}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-500"
              >
                🗑️ Supprimer ({selectedRows.length})
              </button>
            </>
          )}
          {onAddClick && (
            <button
              onClick={onAddClick}
              className="bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-800"
            >
              + Ajouter
            </button>
          )}
        </div>
      </div>

      <div className="w-full">
        <DossierTable
          columns={[
            { header: "", accessor: "select" },
            ...columns,
          ]}
          data={paginatedData.map((row) => ({
            ...row,
            select: (
              <input
                type="checkbox"
                checked={selectedRows.includes(row.id)}
                onChange={() => toggleRowSelection(row.id)}
              />
            ),
          }))}
          expandedRowId={expandedRowId}
          onToggleExpand={(id) =>
            setExpandedRowId((prev) => (prev === id ? null : id))
          }
          expandedRowRenderer={expandedRowRenderer}
        />
        <Pagination
          totalItems={filteredData.length}
          itemsPerPage={itemsPerPage}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default DossierSection;