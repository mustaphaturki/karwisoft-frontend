import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CheckCircleIcon, EyeIcon } from '@heroicons/react/24/outline';
import { Politique } from '../types/Politique';
import Topbar from '../components/Topbar';
import api from '../services/axios';
import PolitiqueFormModal from "../modals/PolitiqueFormModal";

const PolitiquePage: React.FC = () => {
  const { user } = useAuth();
  const [politiques, setPolitiques] = useState<Politique[]>([]);
  const [confirmedMap, setConfirmedMap] = useState<{ [key: number]: boolean }>({});
  const [confirmationDates, setConfirmationDates] = useState<{ [key: number]: string }>({});
  const [checkboxCheckedMap, setCheckboxCheckedMap] = useState<{ [key: number]: boolean }>({});
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [hasPreviewedMap, setHasPreviewedMap] = useState<{ [key: number]: boolean }>({});
  const [showModal, setShowModal] = useState(false);
  const [editingPolitique, setEditingPolitique] = useState<Politique | null>(null);

  useEffect(() => {
    api.get('/v1/politiques')
      .then((res) => {
        setPolitiques(res.data);
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (user && politiques.length > 0) {
      const fetchConfirmations = async () => {
        const map: { [key: number]: boolean } = {};
        const dateMap: { [key: number]: string } = {};
        await Promise.all(politiques.map(async (p) => {
          try {
            const res = await api.get(`/v1/politiques/confirmations/check?userId=${user.id}&politiqueId=${p.id}`);
            map[p.id] = res.data.confirmed === true;
            if (res.data.dateConfirmation) {
              dateMap[p.id] = res.data.dateConfirmation;
            }
          } catch {
            map[p.id] = false;
          }
        }));
        setConfirmedMap(map);
        setConfirmationDates(dateMap);
      };
      fetchConfirmations();
    }
  }, [user, politiques]);

  const handleEdit = (politique: Politique) => {
    setEditingPolitique(politique);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Voulez-vous vraiment supprimer cette politique ?")) {
      try {
        await api.delete(`/v1/politiques/${id}`);
        setPolitiques(politiques.filter(p => p.id !== id));
      } catch (error) {
        alert("Erreur lors de la suppression.");
      }
    }
  };

  const handleConfirm = async (politiqueId: number) => {
    if (!user?.id) {
      alert("Utilisateur non identifié.");
      return;
    }
    if (!checkboxCheckedMap[politiqueId]) {
      alert("Veuillez cocher la case de confirmation.");
      return;
    }
    const today = new Date().toISOString().slice(0, 10); // Format YYYY-MM-DD
    try {
      await api.post('/v1/politiques/confirmations', {
        userId: user.id,
        politiqueId,
        dateConfirmation: today
      });
      const res = await api.get(`/v1/politiques/confirmations/check?userId=${user.id}&politiqueId=${politiqueId}`);
      setConfirmedMap(prev => ({ ...prev, [politiqueId]: res.data.confirmed === true }));
      if (res.data.dateConfirmation) {
        setConfirmationDates(prev => ({ ...prev, [politiqueId]: res.data.dateConfirmation }));
      }
    } catch (error) {
      alert("Erreur lors de la confirmation.");
    }
  };

  return (
    <div className="w-screen h-screen bg-gray-100 overflow-auto">
      <Topbar />
      <div className="pt-24 px-6 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-blue-900 mb-6">Politiques de l’entreprise</h2>

        {user?.role === 'ADMIN' && (
          <div className="flex justify-end mb-8">
            <button
              onClick={() => { setEditingPolitique(null); setShowModal(true); }}
              className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-md shadow-sm hover:bg-blue-800 transition text-sm font-medium"
            >
              + Ajouter une politique
            </button>
          </div>
        )}

        <div className="space-y-8">
          {politiques.map((p, idx) => (
            <div key={p.id} className="bg-gradient-to-br from-blue-50 to-white p-8 rounded-2xl shadow-md border border-blue-100 mb-8 transition-transform duration-200 hover:scale-[1.01]">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-block bg-blue-100 text-blue-800 px-4 py-1 rounded-full text-base font-semibold">{`Politique #${idx + 1}`}</span>
                  {confirmedMap[p.id] && (
                    <CheckCircleIcon className="w-6 h-6 text-green-600" />
                  )}
                </div>
                <div className="text-lg font-bold text-blue-900 mb-1">{p.titre}</div>
                <div className="text-sm text-gray-700 mb-2">{p.description}</div>
                {p.filePath && (
                  <button
                    onClick={() => {
                      setPreviewUrl(`/api/v1/politiques/docs/${p.filePath}`);
                      setHasPreviewedMap(prev => ({ ...prev, [p.id]: true }));
                    }}
                    className={`flex items-center gap-1 text-blue-700 hover:underline text-base font-medium mb-2 ${hasPreviewedMap[p.id] ? 'font-bold' : ''}`}
                  >
                    <EyeIcon className="w-5 h-5 mr-1" /> Prévisualiser
                    {hasPreviewedMap[p.id] && <span className="ml-2 text-green-600 text-xs">(vu)</span>}
                  </button>
                )}
                {user?.role === 'ADMIN' && (
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleEdit(p)}
                      className="px-4 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-xs font-medium border border-gray-300"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="px-4 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-xs font-medium border border-red-200"
                    >
                      Supprimer
                    </button>
                  </div>
                )}
                {user?.role !== 'ADMIN' && confirmedMap[p.id] && (
                  <div className="mt-4 bg-green-50 border border-green-200 rounded-lg px-6 py-4 flex items-center gap-2">
                    <CheckCircleIcon className="w-6 h-6 text-green-600" />
                    <span className="text-green-800 font-semibold text-lg">Politique confirmée.</span>
                    {confirmationDates[p.id] && (
                      <span className="ml-2 text-xs text-green-800 bg-green-100 px-2 py-1 rounded">Confirmée le {confirmationDates[p.id]}</span>
                    )}
                  </div>
                )}
                {user?.role !== 'ADMIN' && !confirmedMap[p.id] && (
                  <div className="flex flex-col gap-3 mt-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        required
                        className="h-4 w-4 accent-blue-700"
                        checked={checkboxCheckedMap[p.id] || false}
                        onChange={e => setCheckboxCheckedMap(prev => ({ ...prev, [p.id]: e.target.checked }))}
                        disabled={p.filePath ? !hasPreviewedMap[p.id] : false}
                      />
                      <label className={`text-sm text-gray-700 ${p.filePath && !hasPreviewedMap[p.id] ? 'opacity-50' : ''}`}>J’ai lu et compris cette politique</label>
                    </div>
                    <button
                      onClick={() => handleConfirm(p.id)}
                      disabled={p.filePath ? (!hasPreviewedMap[p.id] || !checkboxCheckedMap[p.id]) : !checkboxCheckedMap[p.id]}
                      className="mt-2 bg-blue-700 text-white px-6 py-2 rounded-lg hover:bg-blue-800 transition font-semibold shadow disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Confirmer
                    </button>
                    {p.filePath && (
                      <span className="text-xs text-red-500 mt-1">Veuillez prévisualiser le document avant de confirmer.</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {previewUrl && typeof previewUrl === 'string' && previewUrl.length > 0 ? (
          <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center px-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl p-6 relative">
              <button
                onClick={() => setPreviewUrl(null)}
                className="absolute top-2 right-2 px-3 py-1 bg-gray-200 rounded"
              >
                Fermer
              </button>
              <iframe
                src={previewUrl}
                title="Aperçu du document"
                className="w-full h-[600px] border rounded"
              />
            </div>
          </div>
        ) : null}

        {showModal && (
          <PolitiqueFormModal
            initialData={editingPolitique || undefined}
            onClose={() => { setShowModal(false); setEditingPolitique(null); }}
            onSave={() => {
              api.get('/v1/politiques').then(res => setPolitiques(res.data));
              setShowModal(false);
              setEditingPolitique(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default PolitiquePage;