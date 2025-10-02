import  { useState, useEffect, ReactNode } from "react";
import {
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

interface GenericCrudProps<T> {
  title: string;
  data: T[];
  columns: { label: string; key: keyof T }[];
  renderRow: (item: T) => ReactNode;
  emptyItem: Omit<T, "id">;
  onAdd?: (item: Omit<T, "id">) => void;
  onEdit?: (item: T) => void;
  onDelete?: (ids: number[]) => void;
}

const GenericCrudPage = <T extends { id: number }>({
  title,
  data,
  columns,
  renderRow,
  emptyItem,
  onAdd,
  onEdit,
  onDelete,
}: GenericCrudProps<T>) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<T | null>(null);
  const [formItem, setFormItem] = useState<Omit<T, "id">>(emptyItem);
  const [filteredData, setFilteredData] = useState<T[]>(data);

  useEffect(() => {
    setFilteredData(
      data.filter((item) =>
        Object.values(item)
          .join(" ")
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      )
    );
  }, [searchQuery, data]);

  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handleSave = () => {
    if (editingItem) {
      onEdit && onEdit({ ...editingItem, ...formItem } as T);
    } else {
      onAdd && onAdd(formItem);
    }
    setIsModalOpen(false);
    setFormItem(emptyItem);
    setEditingItem(null);
  };

  const handleDelete = () => {
    onDelete && onDelete(selectedIds);
    setSelectedIds([]);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-blue-900">{title}</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-900 text-white rounded-lg px-4 py-2 flex items-center hover:bg-blue-700"
        >
          <PlusIcon className="w-5 h-5 mr-2" /> Ajouter
        </button>
      </div>

      <input
        type="text"
        placeholder="🔍 Rechercher..."
        className="w-full border rounded-lg px-4 py-2 mb-4"
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      <table className="w-full text-left">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-2">
              <input
                type="checkbox"
                checked={selectedIds.length === paginatedData.length && paginatedData.length > 0}
                onChange={(e) =>
                  setSelectedIds(
                    e.target.checked ? paginatedData.map((item) => item.id) : []
                  )
                }
              />
            </th>
            {columns.map((col) => (
              <th key={String(col.key)} className="px-4 py-2">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paginatedData.map((item) => (
            <tr key={item.id} className="border-b">
              <td className="px-4 py-2">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(item.id)}
                  onChange={(e) =>
                    setSelectedIds((prev) =>
                      e.target.checked
                        ? [...prev, item.id]
                        : prev.filter((id) => id !== item.id)
                    )
                  }
                />
              </td>
              {renderRow(item)}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-between items-center mt-4">
        {selectedIds.length > 0 && (
          <div>
            <button
              onClick={handleDelete}
              className="bg-red-600 text-white px-3 py-1 rounded flex items-center"
            >
              <TrashIcon className="w-4 h-4 mr-1" /> Supprimer ({selectedIds.length})
            </button>
          </div>
        )}

        <div className="flex gap-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
            className="border rounded px-3 py-1"
          >
            Précédent
          </button>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
            className="border rounded px-3 py-1"
          >
            Suivant
          </button>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl mb-4">
              {editingItem ? "Modifier" : "Ajouter"} {title}
            </h2>

            {columns.map((col) => (
              <input
                key={String(col.key)}
                type="text"
                placeholder={col.label}
                className="w-full mb-2 border px-4 py-2 rounded"
                value={String((formItem as any)[col.key] || "")}
                onChange={(e) =>
                  setFormItem({ ...formItem, [col.key]: e.target.value })
                }
              />
            ))}

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded border"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded bg-blue-900 text-white"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenericCrudPage;
