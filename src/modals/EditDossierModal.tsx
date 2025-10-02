// src/modals/EditDossierModal.tsx
import React, { useState, useEffect } from "react";
import { Dossier } from "../types/Dossier";
import ModalWrapper from "../components/common/ModalWrapper";

const agentOptions = ["-- Sélectionner --", "Karim B.", "Fatma D.", "Sami L.", "Aymen Z."];
const etatOptions = ["En cours", "Finalisé", "A corriger"];
const avancementOptions = ["Signé", "En attente", "Terminé", "En révision"];
const etatLeveOptions = ["A lever", "Levé", "A reprendre", "Reporté"];
const arpenteurs = ["-- Sélectionner --", "Mohamed T.", "Nadia R.", "Youssef B.", "Aymen Z."];

interface EditDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  dossier: Dossier;
  onUpdate: (updated: Dossier) => void;
}

const EditDossierModal: React.FC<EditDossierModalProps> = ({
  isOpen,
  onClose,
  dossier,
  onUpdate,
}) => {
  const [formData, setFormData] = useState<Dossier>(dossier);

  useEffect(() => {
    setFormData(dossier);
  }, [dossier]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "pourcentage" ? parseFloat(value) : value,
    });
  };

  const handleSubmit = () => {
    onUpdate(formData);
    onClose();
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="✏️ Modifier le dossier">
      <form className="space-y-6 text-sm text-gray-800">
        {/* Section 1 : Infos générales */}
        <div>
          <h3 className="text-base font-semibold text-blue-900 mb-2">📌 Informations générales</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1">Code dossier *</label>
              <input name="code" value={formData.code} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="block mb-1">Date de création *</label>
              <input type="date" name="date_dossier" value={formData.date_dossier} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="block mb-1">Propriétaire *</label>
              <input name="proprietaire" value={formData.proprietaire} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="block mb-1">Cadastre *</label>
              <input name="cadastre" value={formData.cadastre} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="block mb-1">Numéro de plan</label>
              <input name="numero_plan" value={formData.numero_plan || ""} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="block mb-1">Pourcentage d’avancement</label>
              <input type="number" name="pourcentage" value={formData.pourcentage} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="block mb-1">Statut du dossier</label>
              <select name="avancement" value={formData.avancement} onChange={handleChange} className="input">
                {avancementOptions.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="block mb-1">Date d’acceptation</label>
              <input type="date" name="date_acceptation" value={formData.date_acceptation} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="block mb-1">Date contractuelle</label>
              <input type="date" name="date_contractuelle" value={formData.date_contractuelle} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="block mb-1">Date de livraison</label>
              <input type="date" name="date_livraison" value={formData.date_livraison || ""} onChange={handleChange} className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1">Remarque</label>
              <input name="remarque" value={formData.remarque || ""} onChange={handleChange} className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="block mb-1">Note interne</label>
              <input name="note" value={formData.note || ""} onChange={handleChange} className="input" />
            </div>
          </div>
        </div>

        {/* Section 2 : Suivi technique */}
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
                  <select name={name} value={(formData as any)[name]} onChange={handleChange} className="input">
                    {agentOptions.map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block mb-1">État</label>
                  <select name={state} value={(formData as any)[state]} onChange={handleChange} className="input">
                    {etatOptions.map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Section 3 : Terrain */}
        <div>
          <h3 className="text-base font-semibold text-blue-900 mb-2">📍 Intervention terrain</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1">État levé</label>
              <select name="etat_leve" value={formData.etat_leve} onChange={handleChange} className="input">
                {etatLeveOptions.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="block mb-1">Arpenteur</label>
              <select name="arpenteur" value={formData.arpenteur} onChange={handleChange} className="input">
                {arpenteurs.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4 pt-4 border-t">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md border-gray-300 text-gray-700 hover:bg-gray-100">
            Annuler
          </button>
          <button type="button" onClick={handleSubmit} className="px-5 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 font-semibold shadow">
            Enregistrer
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

export default EditDossierModal;
