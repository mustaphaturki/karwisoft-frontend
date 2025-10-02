// src/modals/AddDossierModal.tsx
import React, { useState, useEffect } from "react";
import { Dossier } from "../../types/Dossier";
import ModalWrapper from "../../components/common/ModalWrapper";

interface AddDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (dossier: Dossier) => void;
}

const AddDossierModal: React.FC<AddDossierModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState<Omit<Dossier, "id">>({
    code: "",
    date_dossier: new Date().toISOString().slice(0, 10),
    pourcentage: 0,
    proprietaire: "",
    avancement: "Signé",
    date_acceptation: "",
    date_contractuelle: "",
    date_livraison: "",
    minute: "",
    date_minute: "",
    cadastre: "",
    numero_plan: "",
    remarque: "",
    note: "",
    agent_recherche: "",
    etat_recherche: "En cours",
    agent_calcul: "",
    etat_calcul: "En cours",
    agent_plan: "",
    etat_plan: "En cours",
    agent_rapport: "",
    etat_rapport: "En cours",
    etat_leve: "A lever",
    arpenteur: "",
  });

  useEffect(() => {
    if (isOpen) {
      setFormData(prev => ({
        ...prev,
        date_dossier: new Date().toISOString().slice(0, 10)
      }));
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "pourcentage" ? Math.min(100, Math.max(0, parseFloat(value))) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newDossier: Dossier = { ...formData, id: Date.now() };
    onAdd(newDossier);
    onClose();
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="📁 Nouveau dossier d’arpentage">
      <form className="space-y-6 text-sm text-gray-800" onSubmit={handleSubmit}>
        <div>
          <h3 className="text-base font-semibold text-blue-900 mb-2">📌 Informations générales</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1">Code dossier <span className="text-red-500">*</span></label>
              <input
                name="code"
                value={formData.code}
                onChange={handleChange}
                className="input"
                placeholder="Ex: UG-3-2"
                required
                autoFocus
              />
            </div>
            <div>
              <label className="block mb-1">Date de création <span className="text-red-500">*</span></label>
              <input
                type="date"
                name="date_dossier"
                value={formData.date_dossier}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
            <div>
              <label className="block mb-1">Propriétaire <span className="text-red-500">*</span></label>
              <input
                name="proprietaire"
                value={formData.proprietaire}
                onChange={handleChange}
                className="input"
                placeholder="Nom du client"
                required
              />
            </div>
            <div>
              <label className="block mb-1">Cadastre <span className="text-red-500">*</span></label>
              <input
                name="cadastre"
                value={formData.cadastre}
                onChange={handleChange}
                className="input"
                placeholder="Ex: 1234A-5678"
                required
              />
            </div>
            <div>
              <label className="block mb-1">Numéro de plan</label>
              <input
                name="numero_plan"
                value={formData.numero_plan || ""}
                onChange={handleChange}
                className="input"
                placeholder="Ex: PLAN-2023-001"
              />
            </div>
            <div>
              <label className="block mb-1">Avancement (%)</label>
              <input
                type="number"
                name="pourcentage"
                value={formData.pourcentage}
                onChange={handleChange}
                className="input"
                min="0"
                max="100"
                step="1"
              />
            </div>
            <div>
              <label className="block mb-1">Statut du dossier</label>
              <select
                name="avancement"
                value={formData.avancement}
                onChange={handleChange}
                className="input"
              >
                {["En attente", "Signé", "En révision", "Terminé"].map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1">Date d’acceptation</label>
              <input
                type="date"
                name="date_acceptation"
                value={formData.date_acceptation}
                onChange={handleChange}
                className="input"
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <label className="block mb-1">Date contractuelle</label>
              <input
                type="date"
                name="date_contractuelle"
                value={formData.date_contractuelle}
                onChange={handleChange}
                className="input"
              />
            </div>
            <div>
              <label className="block mb-1">Date de livraison</label>
              <input
                type="date"
                name="date_livraison"
                value={formData.date_livraison}
                onChange={handleChange}
                className="input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1">Remarques</label>
              <input
                name="remarque"
                value={formData.remarque || ""}
                onChange={handleChange}
                className="input"
                placeholder="Informations complémentaires..."
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1">Note interne</label>
              <input
                name="note"
                value={formData.note || ""}
                onChange={handleChange}
                className="input"
                placeholder="Notes confidentielles..."
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-base font-semibold text-blue-900 mb-2">📐 Suivi technique</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Agent recherche", name: "agent_recherche", state: "etat_recherche" },
              { label: "Agent calcul", name: "agent_calcul", state: "etat_calcul" },
              { label: "Agent plan", name: "agent_plan", state: "etat_plan" },
              { label: "Agent rapport", name: "agent_rapport", state: "etat_rapport" },
            ].map(({ label, name, state }) => (
              <React.Fragment key={name}>
                <div>
                  <label className="block mb-1">{label}</label>
                  <select
                    name={name}
                    value={(formData as any)[name]}
                    onChange={handleChange}
                    className="input"
                  >
                    {["Non attribué", "Karim B.", "Fatma D.", "Sami L.", "Autre"].map(v => (
                      <option key={v} value={v === "Non attribué" ? "" : v}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-1">État</label>
                  <select
                    name={state}
                    value={(formData as any)[state]}
                    onChange={handleChange}
                    className="input"
                  >
                    {["Non commencé", "En cours", "À valider", "A corriger", "Finalisé"].map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-base font-semibold text-blue-900 mb-2">📍 Intervention terrain</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1">État levé</label>
              <select
                name="etat_leve"
                value={formData.etat_leve}
                onChange={handleChange}
                className="input"
              >
                {["A lever", "Planifié", "En cours", "A reprendre", "Reporté", "Terminé"].map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1">Arpenteur</label>
              <select
                name="arpenteur"
                value={formData.arpenteur}
                onChange={handleChange}
                className="input"
              >
                {["Non attribué", "Mohamed T.", "Aymen G.", "Nadia R.", "Autre"].map(v => (
                  <option key={v} value={v === "Non attribué" ? "" : v}>{v}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border rounded-md border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 font-semibold shadow transition-colors"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

export default AddDossierModal;