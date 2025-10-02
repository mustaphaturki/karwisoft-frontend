import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, Folder, ArrowLeft, Plus, Upload, Search, Pencil, Trash } from 'lucide-react';
import Topbar from '../components/Topbar';
import Pagination from '../components/common/Pagination';
import AddItemModal from '../modals/AddItemModal';
import EditItemModal from '../modals/EditItemModal';

interface DriveItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  modified: string;
  size: string;
}

const initialItems: DriveItem[] = [
  { id: '1', name: 'plan1.pdf', type: 'file', modified: '2022-11-30 17:13:53', size: '2.4 MB' },
  { id: '2', name: 'rapport2.docx', type: 'file', modified: '2022-09-06 07:35:17', size: '1.1 MB' },
  { id: '3', name: 'Projects', type: 'folder', modified: '2022-11-30 17:51:46', size: '-' },
  { id: '4', name: 'photo3.jpg', type: 'file', modified: '2022-11-12 09:45:53', size: '3.7 MB' },
  { id: '5', name: 'Documents', type: 'folder', modified: '2022-11-30 16:02:31', size: '-' },
  { id: '6', name: 'data.xlsx', type: 'file', modified: '2022-09-06 07:35:52', size: '5.2 MB' },
];

const FolderDetailPage: React.FC = () => {
  const { folderName } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState<DriveItem[]>(initialItems);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<DriveItem | null>(null);
  const [itemType, setItemType] = useState<'file' | 'folder'>('file');

  const itemsPerPage = 6;

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleAddItem = (name: string) => {
    const newItem: DriveItem = {
      id: Date.now().toString(),
      name,
      type: itemType,
      modified: new Date().toISOString(),
      size: itemType === 'folder' ? '-' : '0 KB',
    };
    setItems([newItem, ...items]);
    setAddModalOpen(false);
  };

  const handleEditItem = (newName: string) => {
    if (!editItem) return;
    setItems((prev) =>
      prev.map((item) => 
        item.id === editItem.id 
          ? { ...item, name: newName, modified: new Date().toISOString() } 
          : item
      )
    );
    setEditItem(null);
  };

  const handleDelete = (id: string) => {
    const item = items.find(i => i.id === id);
    if (item && confirm(`Supprimer ${item.type === 'folder' ? 'le dossier' : 'le fichier'} "${item.name}" ?`)) {
      setItems(items.filter((i) => i.id !== id));
    }
  };

  const handleNavigate = (item: DriveItem) => {
    if (item.type === 'folder') {
      navigate(`/drive/${encodeURIComponent(item.name)}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 w-full">
      <Topbar />
      <div className="pt-24 w-screen px-4 md:px-6 lg:px-8">
        <main className="w-full max-w-[1440px] mx-auto bg-white rounded-lg shadow-sm px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-blue-900 hover:text-blue-800 font-medium"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h3 className="text-2xl font-bold text-blue-900">Dossier</h3>
              <h2 className="text-3xl font-bold text-blue-900">{folderName}</h2>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Rechercher..."
                className="w-full pl-10 pr-4 py-2 rounded-md border border-gray-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <button
                className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-medium px-4 py-2 rounded-lg"
                onClick={() => {
                  setItemType('folder');
                  setAddModalOpen(true);
                }}
              >
                <Plus size={25} />  Dossier
              </button>
              <button
                className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-medium px-4 py-2 rounded-lg"
                onClick={() => {
                  setItemType('file');
                  setAddModalOpen(true);
                }}
              >
                <Plus size={25} />  Fichier
              </button>
              <button className="flex items-center gap-2 bg-blue-900 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition">
                <Upload size={16} /> Importer
              </button>
            </div>
          </div>

          <div className="w-full border rounded-lg">
            <table className="w-full text-sm text-left text-gray-700">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="px-4 py-3">Nom</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Modifié le</th>
                  <th className="px-4 py-3">Taille</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.length > 0 ? (
                  paginatedItems.map((item) => (
                    <tr key={item.id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-2 min-w-[250px]">
                        <div className="flex items-center gap-2">
                          {item.type === 'folder' ? (
                            <Folder size={16} className="text-yellow-500" />
                          ) : (
                            <FileText size={16} className="text-blue-500" />
                          )}
                          <button
                            onClick={() => handleNavigate(item)}
                            className={`text-left ${item.type === 'folder' ? 'text-blue-700 hover:underline' : 'text-gray-700'}`}
                          >
                            {item.name}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-2 capitalize">{item.type}</td>
                      <td className="px-4 py-2">{new Date(item.modified).toLocaleString()}</td>
                      <td className="px-4 py-2">{item.size}</td>
                      <td className="px-4 py-2 flex gap-2">
                        <button
                          className="text-blue-600 hover:text-blue-800"
                          onClick={() => setEditItem(item)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="text-red-600 hover:text-red-800"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-gray-400">
                      Aucun élément trouvé
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            totalItems={filteredItems.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </main>

        {addModalOpen && (
          <AddItemModal
            type={itemType}
            onClose={() => setAddModalOpen(false)}
            onSave={handleAddItem}
          />
        )}

        {editItem && (
          <EditItemModal
            initialName={editItem.name}
            type={editItem.type}
            onClose={() => setEditItem(null)}
            onSave={handleEditItem}
          />
        )}
      </div>
    </div>
  );
};

export default FolderDetailPage;