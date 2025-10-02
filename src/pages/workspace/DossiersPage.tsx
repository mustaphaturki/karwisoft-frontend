// src/pages/workspace/DossiersPage.tsx
import React, { useState } from "react";
import { Dossier } from "../../types/Dossier";
import AddDossierModal from "../../modals/workspace/AddDossierModal";
import EditDossierModal from "../../modals/EditDossierModal";
import ModalWrapper from "../../components/common/ModalWrapper";
import {
  FileText,
  Download,
  CalendarDays,
  User,
  ClipboardSignature
} from "lucide-react";
import DossierSection from "../../components/workspace/DossierSection";

const DossiersPage: React.FC = () => {
  const [data, setData] = useState<Dossier[]>([
    {
      id: 1,
      code: "UG-1-1",
      date_dossier: "2025-05-01",
      pourcentage: 100,
      proprietaire: "Entreprise A",
      avancement: "Signé",
      date_acceptation: "2025-05-01",
      date_contractuelle: "2025-05-01",
      date_livraison: "2025-05-10",
      minute: "123",
      date_minute: "2025-05-01",
      cadastre: "12345678",
      numero_plan: "PLAN-001",
      remarque: "Urgent",
      note: "Livrer avant échéance",
      agent_recherche: "Ali",
      etat_recherche: "Finalisé",
      agent_calcul: "Sami",
      etat_calcul: "Finalisé",
      agent_plan: "Karim",
      etat_plan: "Finalisé",
      agent_rapport: "Aucun",
      etat_rapport: "En cours",
      etat_leve: "Levé",
      arpenteur: "Mohamed"
    }
  ]);

  const [expandedRowId, setExpandedRowId] = useState<number | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editItem, setEditItem] = useState<Dossier | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<string[] | null>(null);

  const handleAdd = (dossier: Dossier) => {
    const newId = data.length > 0 ? Math.max(...data.map((d) => d.id)) + 1 : 1;
    setData((prev) => [...prev, { ...dossier, id: newId }]);
  };

  const handleUpdate = (updated: Dossier) => {
    setData((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleDelete = (ids: number[]) => {
    setData((prev) => prev.filter((d) => !ids.includes(d.id)));
  };

  const columns = [
    { header: "ID", accessor: "id" },
    { header: "Code", accessor: "code" },
    { header: "Propriétaire", accessor: "proprietaire" },
    { header: "Avancement", accessor: "avancement" },
    { header: "Cadastre", accessor: "cadastre" },
    { header: "Date", accessor: "date_dossier" },
    {
      header: "",
      accessor: "expand",
      render: (row: Dossier) => (
        <button
          onClick={() => setExpandedRowId((prev) => (prev === row.id ? null : row.id))}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          {expandedRowId === row.id ? "▲ Moins" : "▼ Plus"}
        </button>
      )
    }
  ];

  const markers = data.map((item) => ({
    id: item.id,
    position: [45.5081, -73.5612] as [number, number],
    label: `${item.code} - ${item.cadastre}`,
    type: item.avancement
  }));

  return (
    <div className="pb-10">
      <DossierSection
        columns={columns}
        data={data}
        markers={markers}
        onAddClick={() => setShowAddModal(true)}
        onEditClick={(item) => setEditItem(item)}
        onDeleteSelected={handleDelete}
        expandedRowRenderer={(item) => (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bg-blue-50/40 p-6 rounded-xl border border-blue-100 shadow-sm text-sm">
            {[{
              icon: <ClipboardSignature size={16} />, label: "Plan", value: item.numero_plan
            }, {
              icon: <User size={16} />, label: "Remarque", value: item.remarque || <span className="text-gray-400">Aucune remarque</span>
            }, {
              icon: <User size={16} />, label: "Note", value: <span className="italic">{item.note || <span className="text-gray-400">Aucune note</span>}</span>
            }, {
              icon: <User size={16} />, label: "Recherche", value: `${item.agent_recherche} • ${item.etat_recherche}`
            }, {
              icon: <User size={16} />, label: "Calcul", value: `${item.agent_calcul} • ${item.etat_calcul}`
            }, {
              icon: <User size={16} />, label: "Plan (Agent)", value: `${item.agent_plan} • ${item.etat_plan}`
            }, {
              icon: <User size={16} />, label: "Rapport", value: `${item.agent_rapport || "Non assigné"} • ${item.etat_rapport}`
            }, {
              icon: <User size={16} />, label: "Levée", value: `${item.etat_leve.toLowerCase()} • ${item.arpenteur}`
            }, {
              icon: <CalendarDays size={16} />, label: "Date d’acceptation", value: item.date_acceptation || "N/A"
            }, {
              icon: <CalendarDays size={16} />, label: "Date contractuelle", value: item.date_contractuelle || "N/A"
            }, {
              icon: <CalendarDays size={16} />, label: "Date de livraison", value: item.date_livraison || "Non livrée"
            }, {
              icon: <FileText size={16} />, label: "Minute", value: <>{item.minute}<p className="text-xs text-gray-500">Date : {item.date_minute || 'N/A'}</p></>
            }].map((field, index) => (
              <div key={index} className="space-y-1 border-b pb-3 last:border-none">
                <div className="flex items-center gap-2 text-blue-600/80 text-xs font-semibold uppercase tracking-wide">
                  {field.icon}
                  <span>{field.label}</span>
                </div>
                <div className="text-gray-700">{field.value}</div>
              </div>
            ))}
          </div>
        )}
        expandedRowId={expandedRowId}
        setExpandedRowId={setExpandedRowId}
      />

      <AddDossierModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} onAdd={handleAdd} />

      {editItem && (
        <EditDossierModal
          isOpen
          onClose={() => setEditItem(null)}
          dossier={editItem}
          onUpdate={handleUpdate}
        />
      )}

      <ModalWrapper
        isOpen={!!selectedFiles}
        onClose={() => setSelectedFiles(null)}
        title={`Fichiers joints (${selectedFiles?.length || 0})`}
      >
        <div className="space-y-3">
          {selectedFiles?.length ? (
            <ul className="divide-y divide-gray-200">
              {selectedFiles.map((file, idx) => (
                <li key={idx} className="py-2.5 group">
                  <div className="flex items-center justify-between hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors">
                    <div className="flex items-center gap-3 truncate">
                      <div className="p-1.5 bg-blue-50 rounded-lg">
                        <FileText size={18} className="text-blue-600" />
                      </div>
                      <span className="truncate text-gray-700">{file}</span>
                    </div>
                    <a
                      href={`/uploads/${file}`}
                      download
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-blue-600 p-1.5 rounded-lg transition-colors duration-200"
                      title="Télécharger"
                    >
                      <Download size={18} />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center py-8 text-center">
              <FileText className="text-gray-300 mb-3" size={40} />
              <p className="text-gray-500 font-medium">Aucun fichier disponible</p>
              <p className="text-sm text-gray-400 mt-1">Déposez ou ajoutez des fichiers via le formulaire</p>
            </div>
          )}
        </div>
      </ModalWrapper>
    </div>
  );
};

export default DossiersPage;
