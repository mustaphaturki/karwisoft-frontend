import React, { useState, useRef } from "react";
import { SoumissionDto } from "../types/Soumission";
import { TravailDto } from "../types/Travail";
import ModalWrapper from "../components/common/ModalWrapper";
import AdresseAutocomplete from "../components/common/AdresseAutocomplete";
import ReadOnlyMap from "../components/workspace/ReadOnlyMap";
import { Upload, RefreshCw, Plus, X } from 'lucide-react';
import { updateSoumissionWithCreateDto } from "../services/soumissionService";

interface EditSoumissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  soumission: SoumissionDto;
  onUpdate: (soumission: SoumissionDto) => void;
}

// Interface pour les lots et cadastres
interface LotCadastre {
  lot: string;
  cadastre: string;
}

const EditSoumissionModal: React.FC<EditSoumissionModalProps> = ({
  isOpen,
  onClose,
  soumission,
  onUpdate,
}) => {
  // Créer une copie profonde de l'objet soumission pour éviter les modifications accidentelles
  const soumissionCopy = React.useMemo(() => {
    return JSON.parse(JSON.stringify(soumission));
  }, [soumission]);

  // État principal avec géométrie garantie non-null
  const [formData, setFormData] = useState({
    instructionsAcces: soumissionCopy.instructionsAcces || "",
    etat: soumissionCopy.etat || "En attente",
    dateProposee: soumissionCopy.dateProposee || new Date().toISOString().split('.')[0],
    dateSouhaitee: soumissionCopy.dateSouhaitee || new Date().toISOString().split('.')[0],
    dateLimite: soumissionCopy.dateLimite || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('.')[0],
    remarque: soumissionCopy.remarque || "",
    express: soumissionCopy.express || false,
    adresse: soumissionCopy.adresse || "",
    commentaire: soumissionCopy.commentaire || "",
    geometrie: (soumissionCopy as any).geometrieGeoJson || { type: "Point", coordinates: [0, 0] },
    typeTravail: "",
    lots: soumissionCopy.lots || [],
    cadastres: soumissionCopy.cadastres || []
  });

  const [activeTab, setActiveTab] = useState("travaux");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // States pour les travaux
  const [travaux, setTravaux] = useState<TravailDto[]>(
    soumissionCopy.travaux && soumissionCopy.travaux.length > 0 ? soumissionCopy.travaux : [{
      id: Date.now(),
      typeTravail: "",
      dateSouhaitee: new Date().toISOString().split('T')[0],
      dateProposee: new Date().toISOString().split('T')[0],
      dateLimite: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      express: false,
      remarque: "",
      soumissionId: soumissionCopy.id || 0
    }]
  );

  // States pour les lots et cadastres
  const [lotsCadastres, setLotsCadastres] = useState<LotCadastre[]>(
    soumissionCopy.lots && soumissionCopy.cadastres ? 
    soumissionCopy.lots.map((lot: string, index: number) => ({
      lot: lot || "",
      cadastre: soumissionCopy.cadastres?.[index] || "cadastre_quebec"
    })) : [{
      lot: "",
      cadastre: "cadastre_quebec"
    }]
  );

  // States pour l'upload de fichiers
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Validation des travaux
    const validTravaux = travaux.filter(travail => 
      travail.typeTravail && travail.typeTravail.trim() !== ""
    );
    if (validTravaux.length === 0) {
      newErrors.travaux = "Au moins un travail doit être renseigné.";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    const validationResult = validateForm();
    if (!validationResult) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Debug: Vérifier l'objet soumission original
      console.log('🔍 DEBUG - Objet soumission original:', soumission);
      console.log('🔍 DEBUG - soumission.id:', soumission.id);
      
      // Préparer les données de mise à jour
      const updateData = {
        instructionsAcces: formData.instructionsAcces,
        etat: formData.etat,
        dateProposee: formData.dateProposee,
        dateSouhaitee: formData.dateSouhaitee,
        dateLimite: formData.dateLimite,
        remarque: formData.remarque,
        express: formData.express,
        adresse: formData.adresse,
        commentaire: formData.commentaire,
        geometrieGeoJson: formData.geometrie || { type: "Point", coordinates: [0, 0] },
        lots: lotsCadastres.map(lc => lc.lot).filter(Boolean),
        cadastres: lotsCadastres.map(lc => lc.cadastre).filter(Boolean),
        travaux: travaux.filter(travail => 
          travail.typeTravail && travail.typeTravail.trim() !== ""
        ).map(travail => ({
          // Ne pas inclure l'id du travail pour la mise à jour
          typeTravail: travail.typeTravail,
          dateSouhaitee: travail.dateSouhaitee,
          dateProposee: travail.dateProposee,
          dateLimite: travail.dateLimite,
          express: travail.express,
          remarque: travail.remarque
        })),
        // Fichiers (préserver les fichiers existants)
        fichiers: soumissionCopy.fichiers || []
      };

      // Fonction de nettoyage pour supprimer tous les champs 'id'
      const cleanData = (obj: any): any => {
        if (obj === null || obj === undefined) return obj;
        if (Array.isArray(obj)) {
          return obj.map(cleanData);
        }
        if (typeof obj === 'object') {
          const cleaned: any = {};
          for (const [key, value] of Object.entries(obj)) {
            if (key !== 'id') {
              cleaned[key] = cleanData(value);
            }
          }
          return cleaned;
        }
        return obj;
      };

      // Nettoyer les données pour supprimer tous les champs 'id'
      const cleanedUpdateData = cleanData(updateData);

      // Debug: Afficher les données envoyées
      console.log('🔍 DEBUG - Données de mise à jour (avant nettoyage):', JSON.stringify(updateData, null, 2));
      console.log('🔍 DEBUG - Données de mise à jour (après nettoyage):', JSON.stringify(cleanedUpdateData, null, 2));
      console.log('🔍 DEBUG - Géométrie:', formData.geometrie);
      console.log('🔍 DEBUG - Travaux:', travaux);
      
      // Mettre à jour la soumission avec les données nettoyées
      console.log('🔍 DEBUG - Appel de updateSoumissionWithCreateDto...');
      const updatedSoumission = await updateSoumissionWithCreateDto(soumission.id!, cleanedUpdateData);
      console.log('🔍 DEBUG - Mise à jour réussie, données retournées:', updatedSoumission);
      
      // Appeler onUpdate pour mettre à jour l'état parent
      console.log('🔍 DEBUG - Appel de onUpdate...');
      onUpdate(updatedSoumission);
      console.log('🔍 DEBUG - onUpdate terminé, fermeture du modal...');
      onClose();
    } catch (error: any) {
      console.error('🔍 DEBUG - Erreur lors de la mise à jour de la soumission:', error);
      console.error('🔍 DEBUG - Type d\'erreur:', typeof error);
      console.error('🔍 DEBUG - Message d\'erreur:', error instanceof Error ? error.message : error);
      if (error.response) {
        console.error('🔍 DEBUG - Réponse d\'erreur:', error.response.data);
        console.error('🔍 DEBUG - Status:', error.response.status);
      }
      setErrors({ submit: "Erreur lors de la mise à jour de la soumission. Veuillez réessayer." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddressSelect = (address: string, lat: number, lng: number) => {
    setFormData(prev => ({
      ...prev,
      adresse: address,
      geometrie: {
        type: "Point",
        coordinates: [lng, lat]
      } as any
    }));
  };

  // Fonctions pour les travaux
  const updateTravail = (index: number, field: keyof TravailDto, value: string | number | boolean) => {
    setTravaux(prev => prev.map((travail, i) => 
      i === index ? { ...travail, [field]: value } : travail
    ));
  };

  // Fonctions pour les lots et cadastres
  const addLotCadastre = () => {
    setLotsCadastres(prev => [...prev, { lot: "", cadastre: "cadastre_quebec" }]);
  };

  const updateLotCadastre = (index: number, field: 'lot' | 'cadastre', value: string) => {
    setLotsCadastres(prev => prev.map((lc, i) => 
      i === index ? { ...lc, [field]: value } : lc
    ));
  };

  const removeLotCadastre = (index: number) => {
    setLotsCadastres(prev => prev.filter((_, i) => i !== index));
  };

  // Fonctions pour les fichiers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Onglet Travaux
  const renderTravauxTab = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-green-800 rounded-full flex items-center justify-center">
          <RefreshCw className="h-5 w-5 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Travaux</h3>
          <p className="text-sm text-gray-600">Modifiez les travaux à effectuer</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Type de travail</label>
            <select 
              value={travaux[0]?.typeTravail || ""} 
              onChange={(e) => updateTravail(0, 'typeTravail', e.target.value)}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500"
            >
              <option value="">Sélectionnez un type</option>
              <option value="CERTIFICAT_LOCALISATION">Certificat de localisation</option>
              <option value="BORNAGE">Bornage</option>
              <option value="PIQUETAGE">Piquetage</option>
              <option value="ARPENTAGE">Arpentage</option>
              <option value="LEVE_TOPOGRAFIQUE">Levé topographique</option>
              <option value="IMPLANTATION">Implantation</option>
              <option value="CONTROLE_QUALITE">Contrôle qualité</option>
              <option value="Autre">Autre</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date souhaitée</label>
            <input 
              type="date" 
              value={travaux[0]?.dateSouhaitee || ""} 
              onChange={(e) => updateTravail(0, 'dateSouhaitee', e.target.value)}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date proposée</label>
            <input 
              type="date" 
              value={travaux[0]?.dateProposee || ""} 
              onChange={(e) => updateTravail(0, 'dateProposee', e.target.value)}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date limite</label>
            <input 
              type="date" 
              value={travaux[0]?.dateLimite || ""} 
              onChange={(e) => updateTravail(0, 'dateLimite', e.target.value)}
              className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500"
            />
          </div>
        </div>
        
        <div className="mt-6">
          <div className="flex items-center mb-4">
            <input
              type="checkbox"
              checked={travaux[0]?.express || false}
              onChange={(e) => updateTravail(0, 'express', e.target.checked)}
              className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
            />
            <label className="ml-3 text-sm font-medium text-gray-900">Travail express</label>
          </div>
        </div>
        
        <div className="mt-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Remarque</label>
          <textarea
            value={travaux[0]?.remarque || ""}
            onChange={(e) => updateTravail(0, 'remarque', e.target.value)}
            className="w-full px-4 py-3 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-500 resize-none"
            rows={3}
            placeholder="Ajoutez des détails sur le travail à effectuer..."
          />
        </div>
      </div>
    </div>
  );

  // Onglet Localisation
  const renderLocalisationTab = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-purple-800 rounded-full flex items-center justify-center">
          <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Localisation</h3>
          <p className="text-sm text-gray-600">Modifiez l'emplacement et les informations de localisation</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Adresse</label>
            <div className="relative">
              <AdresseAutocomplete
                onSelect={handleAddressSelect}
                defaultValue={formData.adresse}
              />
            </div>
          </div>
          
          {/* Carte de prévisualisation */}
          {formData.geometrie && (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Prévisualisation sur la carte</h4>
              <ReadOnlyMap 
                soumission={{
                  id: soumission.id,
                  adresse: formData.adresse,
                  geometrieGeoJson: formData.geometrie,
                  etat: formData.etat,
                  contacts: soumission.contacts || [],
                  travaux: travaux
                }}
                height="300px"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">Lots et Cadastres</h4>
              <button
                type="button"
                onClick={addLotCadastre}
                className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
              >
                <Plus className="h-4 w-4" />
                Ajouter
              </button>
            </div>

            <div className="space-y-4">
              {lotsCadastres.map((lc, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Lot</label>
                    <input
                      type="text"
                      value={lc.lot}
                      onChange={(e) => updateLotCadastre(index, 'lot', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-500"
                      placeholder="Ex: LOT-001"
                    />
                  </div>

                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Cadastre</label>
                      <input
                        type="text"
                        value={lc.cadastre}
                        onChange={(e) => updateLotCadastre(index, 'cadastre', e.target.value)}
                        placeholder="Ex: CAD-001"
                        className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-500"
                      />
                    </div>
                    {lotsCadastres.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLotCadastre(index)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer cette entrée"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Onglet Infos
  const renderInfosTab = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-full flex items-center justify-center">
          <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Informations</h3>
          <p className="text-sm text-gray-600">Informations générales et instructions d'accès</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-6">
        <div className="space-y-6">
          {/* Instructions d'accès */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Instructions d'accès</h4>
            <div className="bg-white border-2 border-indigo-200 rounded-xl p-4">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Instructions pour accéder au site</label>
              <textarea
                value={formData.instructionsAcces}
                onChange={(e) => setFormData(prev => ({ ...prev, instructionsAcces: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 resize-none transition-all duration-200"
                rows={4}
                placeholder="Instructions détaillées pour accéder au site (horaires, restrictions, points d'entrée, etc.)..."
              />
            </div>
          </div>

          {/* État de la soumission */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">État de la soumission</label>
            <select
              name="etat"
              value={formData.etat}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
            >
              <option value="EN_ATTENTE">En attente</option>
              <option value="EN_COURS">En cours</option>
              <option value="TERMINE">Terminé</option>
              <option value="ANNULE">Annulé</option>
            </select>
          </div>

          {/* Express et remarque */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center p-3 bg-white rounded-lg border border-indigo-200 hover:border-indigo-300 transition-colors">
                <input
                  type="checkbox"
                  name="express"
                  checked={formData.express}
                  onChange={(e) => setFormData(prev => ({ ...prev, express: e.target.checked }))}
                  className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded transition-all duration-200"
                />
                <label className="ml-3 block text-sm font-medium text-gray-900">⚡ Soumission express</label>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Remarque générale</label>
              <input
                type="text"
                name="remarque"
                value={formData.remarque}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500"
                placeholder="Remarque générale"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Onglet Détails
  const renderDetailsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-orange-600 to-orange-800 rounded-full flex items-center justify-center">
          <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">Détails</h3>
          <p className="text-sm text-gray-600">Informations complémentaires et fichiers</p>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Commentaire général</label>
            <textarea
              name="commentaire"
              value={formData.commentaire}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:ring-4 focus:ring-orange-100 focus:border-orange-500 resize-none"
              rows={4}
              placeholder="Description générale du projet..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Fichiers</label>
            
            {/* Zone de drag & drop */}
            <div 
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 ${
                isDragOver 
                  ? 'border-orange-400 bg-orange-50' 
                  : 'border-orange-200 hover:border-orange-300'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={triggerFileInput}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                <Upload className="h-4 w-4" />
                Sélectionner des fichiers
              </button>
              <p className="text-sm text-gray-600 mt-2">Glissez-déposez ou cliquez pour sélectionner</p>
            </div>

            {/* Liste des fichiers uploadés */}
            {uploadedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                <h4 className="text-sm font-semibold text-gray-700">Fichiers sélectionnés ({uploadedFiles.length})</h4>
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                          <Upload className="h-4 w-4 text-orange-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{file.name}</p>
                          <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                        title="Supprimer ce fichier"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Onglets avec icônes comme AddSoumissionModal
  const tabs = [
    { id: "travaux", label: "Travaux", icon: <RefreshCw className="h-5 w-5" /> },
    { id: "localisation", label: "Localisation", icon: <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg> },
    { id: "infos", label: "Infos", icon: <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
    { id: "details", label: "Détails", icon: <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> }
  ];

  return (
    <ModalWrapper 
      isOpen={isOpen} 
      onClose={onClose} 
      title="" 
      width="max-w-7xl"
    >
      <div className="w-full mx-auto">
        {/* En-tête du modal */}
        <div className="flex items-center gap-4 mb-8 pb-6 border-b-2 border-gray-200">
          <div className="w-16 h-16 bg-gradient-to-r from-orange-600 to-red-700 rounded-2xl flex items-center justify-center shadow-lg">
            <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Modifier la soumission</h2>
            <p className="text-base text-gray-600 mt-1">Soumission #{soumission.id}</p>
          </div>
        </div>

        {/* Onglets */}
        <div className="flex space-x-1 mb-8 bg-gradient-to-r from-gray-50 to-gray-100 p-2 rounded-2xl border-2 border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-6 py-4 rounded-xl font-semibold text-sm transition-all duration-300 transform hover:scale-105 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg shadow-orange-500/25'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </div>
            </button>
          ))}
        </div>

        <form className="space-y-6">
          <div>
            {activeTab === "infos" && renderInfosTab()}
            {activeTab === "travaux" && renderTravauxTab()}
            {activeTab === "localisation" && renderLocalisationTab()}
            {activeTab === "details" && renderDetailsTab()}
          </div>

          {errors.submit && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}
          
          {/* Boutons d'action */}
          <div className="flex justify-end space-x-4 pt-8 border-t-2 border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-4 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-8 py-4 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl hover:from-orange-700 hover:to-red-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold flex items-center gap-3"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Modification en cours...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Enregistrer les modifications
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </ModalWrapper>
  );
};

export default EditSoumissionModal;