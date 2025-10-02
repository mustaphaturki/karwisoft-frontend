// src/pages/workspace/RegistresPage.tsx
import React, { useState } from "react";
import { Registre } from "../../types/Registre";
import Pagination from "../../components/common/Pagination";

import AddRegistreModal from "../../modals/AddRegistreModal";
import EditRegistreModal from "../../modals/EditRegistreModal";
import { FileText, Plus, Pencil, Trash2, Search } from "lucide-react";

const RegistresPage: React.FC = () => {
  const [data, setData] = useState<Registre[]>([{
    id: 1,
    minute: "M-001",
    dossier: "UG-1-1",
    numero_plan: "PLAN-001",
    date: "2025-05-01",
    type_operation: "Bornage",
    proprietaire: "Entreprise A",
    lots: "Lot 7, Lot 8",
    remarque: "Nécessite vérification",
    adresse: "123 Rue des Lilas",
    note_speciale: "Ajout de clôture demandé",
    fichiers: ["plan.pdf", "contrat.pdf"]
  }, {
    id: 2,
    minute: "M-002",
    dossier: "UG-1-2",
    numero_plan: "PLAN-002",
    date: "2025-05-05",
    type_operation: "Implantation",
    proprietaire: "Entreprise B",
    lots: "Lot 3",
    remarque: "RAS",
    adresse: "456 Rue des Pins",
    note_speciale: "Urgence",
    fichiers: []
  }]);

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRowIds, setSelectedRowIds] = useState<number[]>([]);
  const [expandedRowId, setExpandedRowId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editItem, setEditItem] = useState<Registre | null>(null);
  const itemsPerPage = 5;

  const filteredData = data.filter((item) =>
    Object.values(item).some((val) =>
      typeof val === "string" && val.toLowerCase().includes(search.toLowerCase())
    )
  );

  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleRowSelection = (id: number) => {
    setSelectedRowIds((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  const handleDelete = () => {
    if (selectedRowIds.length > 0) {
      const confirmDelete = window.confirm("Supprimer les registres sélectionnés ?");
      if (confirmDelete) {
        setData((prev) => prev.filter((r) => !selectedRowIds.includes(r.id)));
        setSelectedRowIds([]);
      }
    }
  };

  return (
    <div className="p-4 sm:p-6 bg-white rounded-2xl shadow-md w-full">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-3">
        <h3 className="text-xl font-bold text-blue-900">📋 Registres</h3>
        <div className="flex items-center gap-3">
          {selectedRowIds.length > 0 && (
            <>
              {selectedRowIds.length === 1 && (
                <button
                  onClick={() => {
                    const item = data.find((r) => r.id === selectedRowIds[0]);
                    if (item) setEditItem(item);
                  }}
                  className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md shadow"
                >
                  <Pencil size={16} /> <strong>Modifier</strong>
                </button>
              )}
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md shadow"
              >
                <Trash2 size={16} /> <strong>Supprimer ({selectedRowIds.length})</strong>
              </button>
            </>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 text-white bg-blue-900 hover:bg-blue-800 px-4 py-2 rounded-md text-sm"
          >
            <Plus size={16} /> Ajouter
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="relative w-full sm:w-1/3">
          <Search className="absolute top-2.5 left-3 text-gray-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-md w-full text-sm"
            placeholder="Rechercher..."
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg shadow-sm">
        <table className="w-full text-sm text-left text-gray-700 min-w-[900px]">
          <thead className="text-xs text-gray-500 uppercase bg-gray-50">
            <tr>
              <th className="px-4 py-3">
                <input
                  type="checkbox"
                  onChange={(e) =>
                    setSelectedRowIds(
                      e.target.checked ? paginatedData.map((row) => row.id) : []
                    )
                  }
                  checked={
                    selectedRowIds.length === paginatedData.length && paginatedData.length > 0
                  }
                />
              </th>
              {["ID", "Minute", "Dossier", "Date", "Opération", "Propriétaire", "Voir plus"].map((title, idx) => (
                <th key={idx} className="px-4 py-3 whitespace-nowrap">{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row) => (
              <React.Fragment key={row.id}>
                <tr
                  className={`border-b transition duration-150 ease-in-out ${
                    selectedRowIds.includes(row.id) ? "bg-blue-100" : "hover:bg-blue-50"
                  }`}
                >
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={selectedRowIds.includes(row.id)}
                      onChange={() => toggleRowSelection(row.id)}
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">{row.id}</td>
                  <td className="px-4 py-3">{row.minute}</td>
                  <td className="px-4 py-3">{row.dossier}</td>
                  <td className="px-4 py-3">{row.date}</td>
                  <td className="px-4 py-3">{row.type_operation}</td>
                  <td className="px-4 py-3">{row.proprietaire}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setExpandedRowId((prev) => (prev === row.id ? null : row.id))}
                      className="text-blue-600 hover:text-blue-800 text-xs font-semibold"
                    >
                      {expandedRowId === row.id ? "▲ Moins" : "▼ Plus"}
                    </button>
                  </td>
                </tr>
                {expandedRowId === row.id && (
                  <tr className="bg-blue-50">
                    <td colSpan={8} className="p-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div><span className="text-gray-500">📌 Numéro de plan</span><br />{row.numero_plan}</div>
                        <div><span className="text-gray-500">📦 Lots</span><br />{row.lots}</div>
                        <div><span className="text-gray-500">📝 Remarque</span><br />{row.remarque}</div>
                        <div><span className="text-gray-500">📍 Adresse</span><br />{row.adresse}</div>
                        <div><span className="text-gray-500">⚠️ Note spéciale</span><br />{row.note_speciale}</div>
                        <div>
                          <span className="text-gray-500">📁 Fichiers</span><br />
                          {row.fichiers.length > 0 ? row.fichiers.map((file, idx) => (
                            <div key={idx}>
                              <a
                                href={`/uploads/${file}`}
                                download
                                className="flex items-center gap-1.5 text-blue-700 hover:underline"
                              >
                                <FileText size={16} className="text-blue-600" />
                                <span>{file}</span>
                              </a>
                            </div>
                          )) : <span className="italic text-gray-400">Aucun</span>}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6">
        <Pagination
          totalItems={filteredData.length}
          itemsPerPage={itemsPerPage}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>

      <AddRegistreModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={(newRegistre) => {
          setData((prev) => [...prev, { ...newRegistre, id: Math.max(...prev.map(r => r.id)) + 1 }]);
          setShowAddModal(false);
        }}
      />

      {editItem && (
        <EditRegistreModal
          isOpen={!!editItem}
          onClose={() => setEditItem(null)}
          registre={editItem}
          onUpdate={(updated) => {
            setData((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
            setEditItem(null);
          }}
        />
      )}
    </div>
  );
};

export default RegistresPage;
