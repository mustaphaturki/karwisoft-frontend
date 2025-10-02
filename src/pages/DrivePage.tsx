// DrivePage.tsx (Complet avec modals + pagination)
import React, { useState } from 'react';
import { Folder, Upload, Search, Plus, Pencil, Trash } from 'lucide-react';
import Topbar from '../components/Topbar';
import Pagination from '../components/common/Pagination';
import AddFolderModal from '../modals/AddFolderModal';
import EditFolderModal from '../modals/EditFolderModal';
import { useNavigate } from 'react-router-dom';

interface FolderItem {
  name: string;
  modified: string;
  size: string;
}

const initialFolders: FolderItem[] = [
  { name: '1_Soumissions', modified: '2022-11-30 17:13:53', size: '-' },
  { name: '2-1_levé_terrain_fichier(s)_brute(s)', modified: '2022-09-06 07:35:17', size: '-' },
  { name: '2-2_dossier_en_cours_de_traitement', modified: '2022-11-30 17:51:46', size: '-' },
  { name: '3_dossiers_archivés', modified: '2022-11-12 09:45:53', size: '-' },
  { name: '4_greffe numérique', modified: '2022-11-30 16:02:31', size: '-' },
  { name: '5_Données', modified: '2022-09-06 07:35:52', size: '-' },
  { name: '6_info', modified: '2022-08-18 22:59:38', size: '-' },
  { name: '7_modèles', modified: '2022-10-04 13:40:20', size: '-' },
];

const DrivePage: React.FC = () => {
  const [folders, setFolders] = useState<FolderItem[]>(initialFolders);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editFolder, setEditFolder] = useState<FolderItem | null>(null);
  const navigate = useNavigate(); 


  const itemsPerPage = 6;

  const filteredFolders = folders.filter((folder) =>
    folder.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedFolders = filteredFolders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleAddFolder = (name: string) => {
    const newFolder: FolderItem = {
      name,
      modified: new Date().toISOString(),
      size: '-',
    };
    setFolders([newFolder, ...folders]);
    setAddModalOpen(false);
  };

  const handleEditFolder = (newName: string) => {
    if (!editFolder) return;
    setFolders((prev) =>
      prev.map((f) => (f === editFolder ? { ...f, name: newName, modified: new Date().toISOString() } : f))
    );
    setEditFolder(null);
  };

  const handleDelete = (name: string) => {
    if (confirm(`Supprimer le dossier "${name}" ?`)) {
      setFolders(folders.filter((f) => f.name !== name));
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 w-full">
      <Topbar />
      <div className="pt-24 w-screen px-4 md:px-6 lg:px-8">
        <main className="w-full max-w-[1440px] mx-auto bg-white rounded-lg shadow-sm px-4 py-6 overflow-x-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div>
              <h3 className="text-2xl font-bold text-blue-900">Drive Local</h3>
              <p className="text-sm text-gray-500">Gestion du stockage</p>
            </div>
            <div className="flex gap-2">
              <button
                className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-medium px-4 py-2 rounded-lg"
                onClick={() => setAddModalOpen(true)}
              >
                <Plus size={16} /> Nouveau dossier
              </button>
              <button className="flex items-center gap-2 bg-blue-900 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition">
                <Upload size={16} /> Importer
              </button>
            </div>
          </div>

          <div className="mb-4 relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Rechercher..."
              className="w-full pl-10 pr-4 py-2 rounded-md border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="w-full border rounded-lg">
            <table className="w-full text-sm text-left text-gray-700">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="px-4 py-3">Nom</th>
                  <th className="px-4 py-3">Modifié le</th>
                  <th className="px-4 py-3">Taille</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedFolders.length > 0 ? (
                  paginatedFolders.map((folder, index) => (
                    <tr key={index} className="border-t hover:bg-gray-50">
                        <td className="px-4 py-2 min-w-[250px]">
                            <div className="flex items-center gap-2">
                            <Folder size={16} className="text-yellow-500" />
                            <button
                                onClick={() => navigate(`/drive/${encodeURIComponent(folder.name)}`)}
                                className="text-left text-blue-700 hover:underline"
                            >
                                {folder.name}
                            </button>
                            </div>
                        </td>
                        <td className="px-4 py-2">{new Date(folder.modified).toLocaleString()}</td>
                        <td className="px-4 py-2">{folder.size}</td>
                        <td className="px-4 py-2 flex gap-2">
                            <button
                            className="text-blue-600 hover:text-blue-800"
                            onClick={() => setEditFolder(folder)}
                            >
                            <Pencil size={16} />
                            </button>
                            <button
                            className="text-red-600 hover:text-red-800"
                            onClick={() => handleDelete(folder.name)}
                            >
                            <Trash size={16} />
                            </button>
                        </td>
                        </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="text-center py-6 text-gray-400">
                      Aucun dossier trouvé
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            totalItems={filteredFolders.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </main>

        {addModalOpen && (
          <AddFolderModal
            onClose={() => setAddModalOpen(false)}
            onSave={handleAddFolder}
          />
        )}

        {editFolder && (
          <EditFolderModal
            initialName={editFolder.name}
            onClose={() => setEditFolder(null)}
            onSave={handleEditFolder}
          />
        )}
      </div>
    </div>
  );
};

export default DrivePage;
