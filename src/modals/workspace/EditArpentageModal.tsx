// src/modals/EditArpentageModal.tsx
import React, { useState, useEffect } from "react";
import { Arpentage } from "../../types/Arpentage";
import ModalWrapper from "../../components/common/ModalWrapper";
import AdresseAutocomplete from "../../components/common/AdresseAutocomplete";

interface EditArpentageModalProps {
  isOpen: boolean;
  onClose: () => void;
  arpentage: Arpentage;
  onUpdate: (updated: Arpentage) => void;
}

const EditArpentageModal: React.FC<EditArpentageModalProps> = ({
  isOpen,
  onClose,
  arpentage,
  onUpdate,
}) => {
  const [formData, setFormData] = useState<Arpentage>(arpentage);

  useEffect(() => {
    setFormData(arpentage);
  }, [arpentage]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]:
        name === "longitude" || name === "latitude"
          ? parseFloat(value)
          : value,
    });
  };

  const handleSubmit = () => {
    onUpdate(formData);
    onClose();
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="✏️ Modifier un arpentage">
      <form className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Intervenant */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Intervenant *
            </label>
            <input
              name="intervenant"
              value={formData.intervenant}
              onChange={handleChange}
              placeholder="Nom complet"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type *
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              {["Implantation", "Piquetage", "Bornage", "Localisation", "Autre"].map(
                (t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                )
              )}
            </select>
          </div>

          {/* Adresse autocomplete */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Adresse *
            </label>
            <AdresseAutocomplete
              defaultValue={formData.adresse}
              onSelect={(adresse, lat, lon) =>
                setFormData((prev) => ({
                  ...prev,
                  adresse,
                  latitude: lat,
                  longitude: lon,
                }))
              }
            />
          </div>

          {/* Longitude */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Longitude *
            </label>
            <input
              name="longitude"
              type="number"
              value={formData.longitude}
              onChange={handleChange}
              placeholder="-73.12345"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Latitude */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Latitude *
            </label>
            <input
              name="latitude"
              type="number"
              value={formData.latitude}
              onChange={handleChange}
              placeholder="45.67890"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-4 pt-2 border-t mt-4 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2 rounded-md bg-blue-900 text-white hover:bg-blue-800 font-semibold shadow"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
};

export default EditArpentageModal;
