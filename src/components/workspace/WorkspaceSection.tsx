import React, { useState } from "react";
import WorkspaceTable from "./WorkspaceTable";
import WorkspaceMap from "./WorkspaceMap";
import Pagination from "../../components/common/Pagination";

interface Column<T = any> {
  header: string;
  accessor: string;
  render?: (row: T) => React.ReactNode;
}

interface MarkerData {
  id: number;
  position: [number, number];
  label: string;
  type: string;
}

// Correction: Utilisez le même type générique partout
interface WorkspaceSectionProps<T extends { id?: number }> {
  columns: Column<T>[];
  data: T[];
  markers: MarkerData[];
  soumissions?: any[]; // Ajouter la prop soumissions
  demandeurs?: any[]; // Ajouter la prop demandeurs
  onAddClick?: () => void;
  onEditClick?: (item: T) => void;
  onDeleteSelected?: (ids: number[]) => void;
  hideMap?: boolean;
  onMapMarkerAdd?: (newMarker: MarkerData) => void;
  onAddSoumission?: (soumission: any) => void;
  setSelectedPosition?: React.Dispatch<React.SetStateAction<{ lat: number; lng: number } | null>>;
  setSelectedAddress?: React.Dispatch<React.SetStateAction<string | null>>;
  lastMarkerAdded?: MarkerData;
}

// Correction: Alignez le type générique avec l'interface
const WorkspaceSection = <T extends { id?: number }>({
  columns,
  data,
  markers,
  soumissions,
  onAddClick,
  onEditClick,
  onDeleteSelected,
  hideMap = false,
  onMapMarkerAdd,
  lastMarkerAdded,
  setSelectedPosition,
  setSelectedAddress,
}: WorkspaceSectionProps<T>) => {
  console.log("🔍 WorkspaceSection - onAddClick:", !!onAddClick);
  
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

  const handleDeleteSelected = () => {
    if (selectedRows.length === 0) return;
    const confirmed = window.confirm("Voulez-vous supprimer les éléments sélectionnés ?");
    if (confirmed) {
      onDeleteSelected?.(selectedRows);
      setSelectedRows([]);
    }
  };

  // Correction: Gestion de l'id potentiellement undefined
  const selectedItems = paginatedData.filter((row) => row.id !== undefined && selectedRows.includes(row.id));

  return (
    <div className="flex flex-col gap-3 md:gap-6 w-full p-2 md:p-6 bg-white rounded-2xl shadow">
      {/* Carte toujours en premier - forcée avec CSS */}
      {!hideMap && (
        <div className="w-full min-h-[200px] sm:min-h-[250px] md:min-h-[300px] map-container" style={{ order: -1 }}>
          <WorkspaceMap
            markers={markers}
            soumissions={soumissions}
            onAddMarker={onMapMarkerAdd}
            lastMarkerAdded={lastMarkerAdded}
            onAddClick={onAddClick}
            {...(setSelectedPosition && { setSelectedPosition })}
            {...(setSelectedAddress && { setSelectedAddress })}
          />
        </div>
      )}
      
      {/* Fallback pour les très petits écrans - carte réduite mais visible */}
      {hideMap && (
        <div className="w-full min-h-[150px] sm:hidden map-container" style={{ order: -1 }}>
          <div className="w-full h-[150px] bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="text-2xl mb-2">🗺️</div>
              <div className="text-sm">Carte réduite</div>
            </div>
          </div>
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
              {selectedRows.length === 1 && onEditClick && selectedItems[0] && (
                <button
                  onClick={() => onEditClick(selectedItems[0])}
                  className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
                >
                  ✏️ Modifier
                </button>
              )}
              {onDeleteSelected && (
                <button
                  onClick={handleDeleteSelected}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-500"
                >
                  🗑️ Supprimer ({selectedRows.length})
                </button>
              )}
            </>
          )}
          {onAddClick && (
            <button
              onClick={() => {
                console.log("🔍 Bouton Ajouter cliqué");
                onAddClick();
              }}
              className="bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-800"
            >
              + Ajouter
            </button>
          )}
        </div>
      </div>

      <div className="w-full">
        <WorkspaceTable
          columns={[
            { header: "", accessor: "select" },
            ...columns,
          ]}
          data={paginatedData.map((row) => ({
            ...row,
            select: (
              <input
                type="checkbox"
                checked={row.id !== undefined && selectedRows.includes(row.id)}
                onChange={() => row.id !== undefined && toggleRowSelection(row.id)}
                className="form-checkbox h-5 w-5 text-blue-600"
              />
            ),
          }))}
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

export default WorkspaceSection;