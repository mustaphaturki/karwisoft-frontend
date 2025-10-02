import React, { useState, useEffect } from "react";

import { useNavigate } from "react-router-dom";
import WorkspaceSection from "../../components/workspace/WorkspaceSection";
import AddSoumissionModal from "../../modals/workspace/AddSoumissionModal";
import EditSoumissionModal from "../../modals/EditSoumissionModal";
import { 
  getSoumissions, 
  createSoumission, 
  deleteSoumission 
} from "../../services/soumissionService";

import { SoumissionDto } from "../../types/Soumission";
import MarkerData from "../../types/MarkerData";

const SoumissionsPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<SoumissionDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markers, setMarkers] = useState<MarkerData[]>([]);
  const [lastMarkerAdded, setLastMarkerAdded] = useState<MarkerData | undefined>(undefined);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editItem, setEditItem] = useState<SoumissionDto | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);

  // Charger les soumissions depuis l'API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Charger les soumissions
        const soumissions = await getSoumissions();
        
        // Valider et nettoyer les données
        const validatedSoumissions = soumissions.map((soumission: any) => ({
          ...soumission,
          // Nettoyer les adresses avec doublons et espaces
          adresse: soumission.adresse ? 
            soumission.adresse.split(',').map((part: string) => part.trim()).filter((part: string, index: number, arr: string[]) => 
              part && arr.indexOf(part) === index // Supprimer les doublons et parties vides
            ).join(', ') : "",
        }));
        
        setData(validatedSoumissions);
        setLoading(false);
      } catch (err) {
        console.error("🔍 DEBUG - Erreur lors du chargement des soumissions:", err);
        setError(`Erreur lors du chargement des données: ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Recalculer les markers à chaque changement de data
  useEffect(() => {
    console.log('🔍 DEBUG - Recalcul des markers, data.length:', data.length);
    const updatedMarkers = data.map((item) => {
      // Utiliser le premier travail pour le type de travail
      const firstTravail = item.travaux?.[0];
      const typeTravail = firstTravail?.typeTravail || "Travail non défini";
      
      // Utiliser geometrieGeoJson ou geometrie si disponible, sinon position par défaut
      const geometry = (item as any).geometrieGeoJson || (item as any).geometrie;
      if (geometry && geometry.type === 'Point' && geometry.coordinates) {
        return {
          id: item.id || 0,
          position: [geometry.coordinates[1], geometry.coordinates[0]] as [number, number],
          label: `${typeTravail} - ${item.adresse}`,
          type: typeTravail,
        };
      }
      return {
        id: item.id || 0,
        position: [0, 0] as [number, number],
        label: `${typeTravail} - ${item.adresse}`,
        type: typeTravail,
      };
    });
    console.log('🔍 DEBUG - Nouveaux markers calculés:', updatedMarkers);
    setMarkers(updatedMarkers);
  }, [data]);

  const handleMapMarkerAdd = async (newMarker: MarkerData) => {
    const newSoumission: SoumissionDto = {
      id: 0, // Sera remplacé par l'API
      etat: "Nouveau",
      remarque: "",
      express: false,
      adresse: selectedAddress || newMarker.label,
      commentaire: "",
      geometrieGeoJson: {},
      lots: [],
      cadastres: [],
      fichiers: [],
      instructionsAcces: "",
      travaux: [{
        typeTravail: newMarker.type,
        dateSouhaitee: new Date().toISOString().split('T')[0],
        dateProposee: new Date().toISOString().split('T')[0],
        dateLimite: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        express: false,
        remarque: "",
      }],
      contacts: []
    };

    try {
      const created = await createSoumission(newSoumission as any);
      setData(prev => [created, ...prev]);
      setLastMarkerAdded(newMarker);
    } catch (err) {
      setError("Erreur lors de la création de la soumission");
      console.error(err);
    }
  };
  
  const handleAdd = async (soumission: SoumissionDto) => {
    try {
      // If the soumission already has an id, it was already created by the modal
      if (soumission.id) {
        console.log("🔍 DEBUG - Soumission already created, just updating state");
        setData(prev => [soumission, ...prev]);
        setShowAddModal(false);
      } else {
        // This should not happen anymore since the modal handles creation
        console.log("🔍 DEBUG - Creating soumission from handleAdd (should not happen)");
        const created = await createSoumission(soumission as any);
        setData(prev => [created, ...prev]);
        setShowAddModal(false);
      }
    } catch (err) {
      setError("Erreur lors de l'ajout de la soumission");
      console.error(err);
    }
  };

  const handleUpdate = async (updated: SoumissionDto) => {
    console.log('🔍 DEBUG - handleUpdate appelé avec:', updated);
    if (!updated.id) {
      console.log('🔍 DEBUG - Pas d\'ID, sortie');
      return;
    }
    
    try {
      console.log('🔍 DEBUG - Validation des données mises à jour...');
      // Validation des données mises à jour
      if (!updated.adresse || !updated.etat) {
        console.warn('🔍 DEBUG - Données incomplètes:', { adresse: updated.adresse, etat: updated.etat });
      }
      
      console.log('🔍 DEBUG - Mise à jour de l\'état local...');
      // Mettre à jour directement l'état local avec les données mises à jour
      // Pas besoin de refaire un appel API car la mise à jour a déjà été effectuée
      setData(prev => {
        const newData = prev.map(s => s.id === updated.id ? updated : s);
        console.log('🔍 DEBUG - Nouvel état des données:', newData);
        return newData;
      });
      console.log('🔍 DEBUG - Fermeture du modal d\'édition...');
      setEditItem(null);
      console.log('🔍 DEBUG - handleUpdate terminé avec succès');
    } catch (err) {
      console.error('🔍 DEBUG - Erreur dans handleUpdate:', err);
      setError("Erreur lors de la mise à jour de la soumission");
    }
  };

  const handleDelete = async (ids: number[]) => {
    try {
      await Promise.all(ids.map(id => deleteSoumission(id)));
      setData(prev => prev.filter(s => !ids.includes(s.id || 0)));
    } catch (err) {
      setError("Erreur lors de la suppression de la soumission");
      console.error(err);
    }
  };

  const columns = [
    { header: "ID", accessor: "id" },
    { 
      header: "Contacts", 
      accessor: "contacts",
      render: (item: SoumissionDto) => {
        const contacts = item.contacts || [];
        if (contacts.length === 0) return "Aucun contact";
        return contacts.map((c: any) => c.contact?.nomComplet || "Contact sans nom").join(", ");
      }
    },
    { 
      header: "Type", 
      accessor: "travaux",
      render: (item: SoumissionDto) => item.travaux?.[0]?.typeTravail || "Non défini"
    },
    { 
      header: "État", 
      accessor: "etat",
      render: (item: SoumissionDto) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{item.etat}</span>
          {item.express && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold rounded-full animate-pulse shadow-sm">
              ⚡ EXPRESS
            </span>
          )}
        </div>
      )
    },
    { header: "Adresse", accessor: "adresse" },
    { 
      header: "Date souhaitée", 
      accessor: "dateSouhaitee",
      render: (item: SoumissionDto) => {
        const firstTravail = item.travaux?.[0];
        return firstTravail?.dateSouhaitee ? new Date(firstTravail.dateSouhaitee).toLocaleDateString() : "Non définie";
      }
    },
    {
      header: "Actions",
      accessor: "actions",
      render: (item: SoumissionDto) => (
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/workspace/soumissions/${item.id}`)}
            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 flex items-center gap-1"
          >
            👁️ Consulter
          </button>
        </div>
      )
    },
  ];

  if (loading) return <div>Chargement en cours...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  console.log('🔍 DEBUG - Rendu SoumissionsPage avec:', { 
    dataLength: data.length, 
    markersLength: markers.length,
    soumissions: data 
  });

  return (
    <>
      <WorkspaceSection<SoumissionDto>
          columns={columns}
          data={data}
          markers={markers}
          soumissions={data}
          onAddClick={() => {
            console.log("🔍 Ouverture du modal d'ajout");
            setShowAddModal(true);
          }}
          onEditClick={(item) => setEditItem(item)}
          onDeleteSelected={handleDelete}
          hideMap={false}
          onMapMarkerAdd={handleMapMarkerAdd}
          onAddSoumission={handleAdd}
          setSelectedPosition={setSelectedPosition} 
          setSelectedAddress={setSelectedAddress}
          lastMarkerAdded={lastMarkerAdded}
        />

      <AddSoumissionModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAdd}
        currentPosition={selectedPosition ?? undefined}
        currentAddress={selectedAddress ?? undefined}
      />

      {editItem && (
        <EditSoumissionModal
          isOpen={!!editItem}
          onClose={() => setEditItem(null)}
          soumission={editItem}
          onUpdate={handleUpdate}
        />
      )}
    </>
  );
};

export default SoumissionsPage;