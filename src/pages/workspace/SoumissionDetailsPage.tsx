import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getSoumissionById } from "../../services/soumissionService";
import { downloadFile, testFileExists, listSoumissionFiles } from "../../services/fileService";
import { SoumissionDto } from "../../types/Soumission";
import { 
  ArrowLeft, 
  MapPin, 
  User, 
  FileText, 
  Wrench, 
  Users, 
  Building, 
  Clock, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Phone,
  Mail,
  Home,
  Download,
  File,
  Eye
} from "lucide-react";
import ReadOnlyMap from "../../components/workspace/ReadOnlyMap";

const SoumissionDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [soumission, setSoumission] = useState<SoumissionDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("details");
  const [fichiers, setFichiers] = useState<string[]>([]);

  useEffect(() => {
    const fetchSoumission = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const data = await getSoumissionById(parseInt(id));
        console.log('🔍 Soumission récupérée:', data);
        console.log('📁 Fichiers dans la soumission:', data.fichiers);
        setSoumission(data);
        
        // Utiliser directement les fichiers de la soumission
        if (data.fichiers && data.fichiers.length > 0) {
          console.log('✅ Fichiers trouvés dans la soumission:', data.fichiers);
          setFichiers(data.fichiers);
          console.log('🔄 État fichiers mis à jour avec:', data.fichiers);
          
          // 🔍 DIAGNOSTIC - Vérifier l'existence physique des fichiers
          console.log("🔍 DIAGNOSTIC - Test existence physique des fichiers:");
          for (const fileName of data.fichiers) {
            try {
              const exists = await testFileExists(parseInt(id), fileName);
              console.log(`🔍 DIAGNOSTIC - Fichier "${fileName}" existe physiquement:`, exists);
            } catch (testError) {
              console.log(`🔍 DIAGNOSTIC - Erreur test fichier "${fileName}":`, testError);
            }
          }
          
          // Lister les fichiers via l'API
          try {
            const apiFiles = await listSoumissionFiles(parseInt(id));
            console.log("🔍 DIAGNOSTIC - Fichiers via API /soumissions/{id}/files:", apiFiles);
          } catch (listError) {
            console.log("🔍 DIAGNOSTIC - Erreur listing fichiers via API:", listError);
          }
          
        } else {
          console.log('❌ Aucun fichier dans la soumission');
          setFichiers([]);
        }
      } catch (err) {
        setError("Erreur lors du chargement de la soumission");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSoumission();
  }, [id]);

  const handleOpenFile = async (fileName: string) => {
    if (!soumission?.id) {
      alert("Impossible d'ouvrir le fichier : ID de soumission manquant");
      return;
    }
    
    try {
      console.log("🔍 DEBUG - Tentative d'ouverture du fichier:", fileName);
      console.log("🔍 DEBUG - ID soumission:", soumission.id);
      console.log("🔍 DEBUG - URL complète:", `/files/${fileName}`);
      
      const blob = await downloadFile(soumission.id, fileName);
      console.log("🔍 DEBUG - Blob reçu:", blob);
      console.log("🔍 DEBUG - Taille du blob:", blob.size);
      console.log("🔍 DEBUG - Type du blob:", blob.type);
      
      const url = window.URL.createObjectURL(blob);
      console.log("🔍 DEBUG - URL créée:", url);
      
      // Ouvrir le fichier dans un nouvel onglet au lieu de le télécharger
      window.open(url, '_blank');
      
      // Nettoyer l'URL après un délai pour permettre l'ouverture
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
    } catch (err: any) {
      console.error("🚨 Erreur lors de l'ouverture:", err);
      console.error("🚨 Détails de l'erreur:", {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
        url: err.config?.url
      });
      
      // Afficher un message d'information détaillé à l'utilisateur
      const isDetailedError = err.message && err.message.includes('AUCUN ENDPOINT');
      
      if (isDetailedError) {
        alert(`❌ FICHIER NON ACCESSIBLE: ${fileName}

    Le backend n'a pas d'endpoint de téléchargement de fichiers configuré.

    🔧 SOLUTION TEMPORAIRE:
    1. Vérifiez que le fichier existe dans la liste
    2. Contactez l'administrateur pour configurer les endpoints de fichiers
    3. Le fichier peut être accessible directement sur le serveur

    📝 DÉTAILS TECHNIQUES:
    ${err.message}`);
          } else {
            alert(`Erreur lors de l'ouverture du fichier: ${err.message || 'Erreur inconnue'}`);
          }
        }
      };

      const getFileIcon = (fileName: string) => {
        const extension = fileName.split('.').pop()?.toLowerCase();
        switch (extension) {
          case 'pdf':
        return { icon: FileText, color: 'from-red-500 to-red-600', bgColor: 'bg-red-50', textColor: 'text-red-600' };
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return { icon: FileText, color: 'from-green-500 to-green-600', bgColor: 'bg-green-50', textColor: 'text-green-600' };
      case 'doc':
      case 'docx':
        return { icon: FileText, color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50', textColor: 'text-blue-600' };
      case 'xls':
      case 'xlsx':
        return { icon: FileText, color: 'from-emerald-500 to-emerald-600', bgColor: 'bg-emerald-50', textColor: 'text-emerald-600' };
      default:
        return { icon: File, color: 'from-gray-500 to-gray-600', bgColor: 'bg-gray-50', textColor: 'text-gray-600' };
    }
  };

  const handleDownloadFile = async (fileName: string) => {
    if (!soumission?.id) {
      alert("Impossible de télécharger le fichier : ID de soumission manquant");
      return;
    }
    
    try {
      console.log("📥 DEBUG - Tentative de téléchargement du fichier:", fileName);
      console.log("📥 DEBUG - ID soumission:", soumission.id);
      console.log("📥 DEBUG - URL complète:", `/files/${fileName}`);
      
      const blob = await downloadFile(soumission.id, fileName);
      console.log("📥 DEBUG - Blob reçu:", blob);
      console.log("📥 DEBUG - Taille du blob:", blob.size);
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      console.log("✅ Téléchargement réussi:", fileName);
    } catch (err: any) {
      console.error("🚨 Erreur lors du téléchargement:", err);
      console.error("🚨 Détails de l'erreur:", {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
        url: err.config?.url
      });
      
      // Afficher un message d'information détaillé à l'utilisateur
      const isDetailedError = err.message && err.message.includes('AUCUN ENDPOINT');
      
      if (isDetailedError) {
        alert(`❌ FICHIER NON TÉLÉCHARGEABLE: ${fileName}

Le backend n'a pas d'endpoint de téléchargement de fichiers configuré.

🔧 SOLUTION TEMPORAIRE:
1. Vérifiez que le fichier existe dans la liste
2. Contactez l'administrateur pour configurer les endpoints de fichiers
3. Le fichier peut être accessible directement sur le serveur

📝 DÉTAILS TECHNIQUES:
${err.message}`);
      } else {
        alert(`Erreur lors du téléchargement du fichier: ${err.message || 'Erreur inconnue'}`);
      }
    }
  };



  const getStatusConfig = (etat: string) => {
    switch (etat) {
      case 'EN_ATTENTE':
        return { 
          color: 'bg-amber-100 text-amber-800 border-amber-200',
          icon: Clock,
          label: 'En attente'
        };
      case 'EN_COURS':
        return { 
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: Clock,
          label: 'En cours'
        };
      case 'TERMINEE':
        return { 
          color: 'bg-green-100 text-green-800 border-green-200',
          icon: CheckCircle,
          label: 'Terminée'
        };
      case 'ANNULEE':
        return { 
          color: 'bg-red-100 text-red-800 border-red-200',
          icon: XCircle,
          label: 'Annulée'
        };
      default:
        return { 
          color: 'bg-gray-100 text-gray-800 border-gray-200',
          icon: AlertCircle,
          label: etat || 'Non défini'
        };
    }
  };

  const getDemandeurTypeConfig = (type: string) => {
    switch (type) {
      case 'PARTICULIER':
        return { 
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: User
        };
      case 'ENTREPRISE':
        return { 
          color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          icon: Building
        };
      default:
        return { 
          color: 'bg-gray-100 text-gray-800 border-gray-200',
          icon: User
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-xl font-medium text-gray-700">Chargement en cours...</div>
          <div className="text-sm text-gray-500 mt-2">Récupération des détails de la soumission</div>
        </div>
      </div>
    );
  }

  if (error || !soumission) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {error ? "Erreur de chargement" : "Soumission non trouvée"}
          </h2>
          <p className="text-gray-600 mb-8">
            {error || "La soumission que vous recherchez n'existe pas ou a été supprimée."}
          </p>
          <button
            onClick={() => navigate("/workspace/soumissions")}
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <ArrowLeft className="w-5 h-5 inline mr-2" />
            Retour aux soumissions
          </button>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig(soumission.etat || '');
  
  // Extraire le demandeur depuis les contacts
  const demandeur = soumission.contacts?.find(c => c.isDemandeur);
  const demandeurTypeConfig = getDemandeurTypeConfig(demandeur?.contact.type || '');
  const StatusIcon = statusConfig.icon;
  const DemandeurTypeIcon = demandeurTypeConfig.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header avec navigation et statut */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/workspace/soumissions")}
            className="group flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 transition-all duration-200 hover:gap-3"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-200" />
            <span className="font-medium">Retour aux soumissions</span>
          </button>
          
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 relative overflow-hidden">
            {/* Décorations */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-bl-full"></div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-200 rounded-bl-full"></div>
            
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 relative z-10">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Soumission #{soumission.id}
                    </h2>
                    <p className="text-sm text-gray-600">Détails de la soumission</p>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 ${statusConfig.color} font-medium shadow-sm`}>
                  <StatusIcon size={18} />
                  {statusConfig.label}
                </div>
                {soumission.travaux?.some(travail => travail.express) && (
                  <div className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-orange-500 text-white px-4 py-2 rounded-xl font-bold shadow-lg animate-bounce">
                    <span className="text-lg animate-spin" style={{ animationDuration: '2s' }}>⚡</span>
                    EXPRESS
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2 border-b border-gray-200">
            <button
              className={`px-5 py-3 rounded-t-lg transition-all duration-200 flex items-center gap-2 ${
                activeTab === "details" 
                  ? "bg-white text-blue-600 border-b-2 border-blue-600 font-medium" 
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
              onClick={() => setActiveTab("details")}
            >
              <FileText size={18} />
              Détails
            </button>
            <button
              className={`px-5 py-3 rounded-t-lg transition-all duration-200 flex items-center gap-2 ${
                activeTab === "travaux" 
                  ? "bg-white text-blue-600 border-b-2 border-blue-600 font-medium" 
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
              onClick={() => setActiveTab("travaux")}
            >
              <Wrench size={18} />
              Travaux
            </button>
            <button
              className={`px-5 py-3 rounded-t-lg transition-all duration-200 flex items-center gap-2 ${
                activeTab === "intervenants" 
                  ? "bg-white text-blue-600 border-b-2 border-blue-600 font-medium" 
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
              onClick={() => setActiveTab("intervenants")}
            >
              <Users size={18} />
              Intervenants
            </button>
            <button
              className={`px-5 py-3 rounded-t-lg transition-all duration-200 flex items-center gap-2 ${
                activeTab === "fichiers" 
                  ? "bg-white text-blue-600 border-b-2 border-blue-600 font-medium" 
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
              onClick={() => setActiveTab("fichiers")}
            >
              <File size={18} />
              Documents
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informations générales */}
            {(activeTab === "details" || activeTab === "all") && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-3">
                    <FileText size={24} />
                    Informations générales
                  </h2>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="group">
                      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <MapPin className="text-blue-500" size={16} />
                        Adresse
                      </label>
                      <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100 group-hover:border-blue-300 transition-colors duration-200">
                        <span className="text-gray-900 font-medium">
                          {soumission.adresse || "Non définie"}
                        </span>
                      </div>
                    </div>
                    
                    {soumission.lots && soumission.lots.length > 0 && (
                      <div className="group">
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <span className="bg-blue-500 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs">L</span>
                          Lots ({soumission.lots.length})
                        </label>
                        <div className="flex flex-wrap gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
                          {soumission.lots.map((lot, index) => (
                            <span key={index} className="inline-block bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 px-3 py-1.5 rounded-lg text-sm font-medium border border-blue-200">
                              {lot}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {soumission.cadastres && soumission.cadastres.length > 0 && (
                      <div className="group">
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <span className="bg-green-500 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs">C</span>
                          Cadastres ({soumission.cadastres.length})
                        </label>
                        <div className="flex flex-wrap gap-2 p-3 bg-green-50 rounded-xl border border-green-100">
                          {soumission.cadastres.map((cadastre, index) => (
                            <span key={index} className="inline-block bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 px-3 py-1.5 rounded-lg text-sm font-medium border border-green-200">
                              {cadastre}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Carte de localisation */}
                    <div className="col-span-full">
                      <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                        <MapPin className="text-blue-500" size={16} />
                        Localisation sur la carte
                      </label>
                      <ReadOnlyMap soumission={soumission} height="350px" />
                    </div>

                  </div>
                  
                  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {soumission.remarque && (
                      <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 transition-all duration-300 hover:shadow-md">
                        <h3 className="font-semibold text-blue-700 mb-3 flex items-center gap-2">
                          <AlertCircle size={18} />
                          Remarque
                        </h3>
                        <p className="text-gray-800">{soumission.remarque}</p>
                      </div>
                    )}
                    
                    {soumission.commentaire && (
                      <div className="bg-green-50 border border-green-100 rounded-xl p-5 transition-all duration-300 hover:shadow-md">
                        <h3 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                          <AlertCircle size={18} />
                          Commentaire
                        </h3>
                        <p className="text-gray-800">{soumission.commentaire}</p>
                      </div>
                    )}
                  </div>
                  
                  {soumission.instructionsAcces && (
                    <div className="mt-6 bg-indigo-50 border border-indigo-100 rounded-xl p-5 transition-all duration-300 hover:shadow-md">
                      <h3 className="font-semibold text-indigo-700 mb-3 flex items-center gap-2">
                        <MapPin size={18} />
                        Instructions d'accès
                      </h3>
                      <p className="text-gray-800 leading-relaxed">{soumission.instructionsAcces}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Travaux */}
            {(activeTab === "travaux" || activeTab === "all") && soumission.travaux && soumission.travaux.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
                <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-3">
                    <Wrench size={24} />
                    Travaux ({soumission.travaux.length})
                  </h2>
                </div>
                
                <div className="p-6">
                  <div className="space-y-4">
                    {soumission.travaux.map((travail, index) => (
                      <div key={index} className="border border-orange-100 rounded-xl p-5 bg-orange-50 hover:border-orange-300 transition-all duration-200 hover:shadow-md">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="font-semibold text-orange-700 text-lg">
                            {travail.typeTravail || "Travail non spécifié"}
                          </h3>
                          {travail.express && (
                            <span className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-medium shadow-md">
                              ⚡ EXPRESS
                            </span>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="group">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Date souhaitée
                            </label>
                            <div className="p-3 bg-white border border-gray-200 rounded-lg">
                              <p className="text-gray-900">
                                {travail.dateSouhaitee ? 
                                  new Date(travail.dateSouhaitee).toLocaleDateString('fr-FR') : 
                                  "Non définie"
                                }
                              </p>
                            </div>
                          </div>
                          
                          <div className="group">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Date proposée
                            </label>
                            <div className="p-3 bg-white border border-gray-200 rounded-lg">
                              <p className="text-gray-900">
                                {travail.dateProposee ? 
                                  new Date(travail.dateProposee).toLocaleDateString('fr-FR') : 
                                  "Non définie"
                                }
                              </p>
                            </div>
                          </div>
                          
                          <div className="group">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Date limite
                            </label>
                            <div className="p-3 bg-white border border-gray-200 rounded-lg">
                              <p className="text-gray-900">
                                {travail.dateLimite ? 
                                  new Date(travail.dateLimite).toLocaleDateString('fr-FR') : 
                                  "Non définie"
                                }
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        {travail.remarque && (
                          <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Remarque
                            </label>
                            <div className="p-3 bg-white border border-gray-200 rounded-lg">
                              <p className="text-gray-900 text-sm">{travail.remarque}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Intervenants */}
            {(activeTab === "intervenants" || activeTab === "all") && soumission.contacts && soumission.contacts.filter(c => !c.isDemandeur).length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 px-6 py-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-3">
                    <Users size={24} />
                    Intervenants
                  </h2>
                </div>
                
                <div className="p-6">
                  <div className="space-y-6">
                    {[{role: 'Intervenants', intervenants: soumission.contacts.filter(c => !c.isDemandeur)}].map(({role, intervenants}) => (
                      <div key={role} className="border border-purple-100 rounded-xl p-5 bg-purple-50 hover:border-purple-300 transition-all duration-200">
                        <h3 className="font-semibold text-purple-700 mb-4 text-lg">
                          {role.replace(/_/g, ' ').toLowerCase()}
                        </h3>
                        
                        <div className="space-y-4">
                          {intervenants.map((contactData, index) => (
                            <div key={index} className="bg-white border border-purple-100 rounded-xl p-4 hover:shadow-md transition-all duration-200">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="font-semibold text-gray-900 text-lg">
                                    {contactData.contact.nomComplet}
                                  </p>
                                  <div className="flex items-center gap-2 mt-2 text-gray-600">
                                    <Mail size={16} className="text-blue-600" />
                                    <span className="text-sm">{contactData.contact.email}</span>
                                  </div>
                                  {contactData.contact.telephone && (
                                    <div className="flex items-center gap-2 mt-1 text-gray-600">
                                      <Phone size={16} className="text-green-600" />
                                      <span className="text-sm">{contactData.contact.telephone}</span>
                                    </div>
                                  )}
                                  {contactData.commentaire && (
                                    <p className="text-sm text-gray-500 mt-2 p-2 bg-purple-50 rounded-lg border border-purple-100">
                                      💬 {contactData.commentaire}
                                    </p>
                                  )}
                                </div>
                                
                                <div className="flex flex-col gap-2">
                                  {contactData.aContacter && (
                                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium border border-blue-200">
                                      📞 À contacter
                                    </span>
                                  )}
                                  {contactData.aFacturer && (
                                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium border border-green-200">
                                      💰 À facturer
                                    </span>
                                  )}
                                  {contactData.autoriseLivrable && (
                                    <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-medium border border-purple-200">
                                      ✅ Livrable autorisé
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Documents */}
            {(activeTab === "fichiers" || activeTab === "all") && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
                <div className="bg-gradient-to-r from-slate-600 to-gray-700 px-6 py-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-3">
                    <File size={24} />
                    Documents ({fichiers.length})
                  </h2>
                </div>
                
                <div className="p-6">
                  {fichiers.length > 0 ? (
                    <div className="space-y-4">
                       {fichiers.map((fichier, index) => {
                         const fileInfo = getFileIcon(fichier);
                         const FileIcon = fileInfo.icon;
                         return (
                         <div key={index} className={`flex items-center justify-between p-4 ${fileInfo.bgColor} border border-gray-200 rounded-xl hover:shadow-md transition-all duration-200`}>
                           <div className="flex items-center gap-3">
                             <div className={`w-10 h-10 bg-gradient-to-r ${fileInfo.color} rounded-lg flex items-center justify-center shadow-sm`}>
                               <FileIcon className="w-5 h-5 text-white" />
                             </div>
                             <div>
                               <p className="font-medium text-gray-900">{fichier}</p>
                               <p className={`text-xs ${fileInfo.textColor} font-medium`}>
                                 {fichier.split('.').pop()?.toUpperCase()} • Document attaché
                               </p>
                             </div>
                           </div>
                           <div className="flex flex-col gap-2">
                             <div className="flex gap-2">
                               <button 
                                 onClick={() => handleOpenFile(fichier)}
                                 className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                                 title="Ouvrir le fichier dans un nouvel onglet"
                               >
                                 <Eye className="w-4 h-4" />
                                 Ouvrir
                               </button>
                               <button 
                                 onClick={() => handleDownloadFile(fichier)}
                                 className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                                 title="Télécharger le fichier"
                             >
                               <Download className="w-4 h-4" />
                               Télécharger
                             </button>
                           </div>

                         </div>
                         </div>
                         );
                       })}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
                        <File className="w-12 h-12 text-gray-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun document</h3>
                      <p className="text-gray-500">Cette soumission ne contient aucun document attaché</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Colonne latérale */}
          <div className="space-y-6">
            {/* Informations du demandeur */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-4">
                <h2 className="text-xl font-semibold text-white flex items-center gap-3">
                  <User size={24} />
                  Demandeur
                </h2>
              </div>
              
              <div className="p-6">
                <div className="space-y-6">
                  <div className="text-center mb-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
                      <DemandeurTypeIcon size={32} className="text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {demandeur?.contact.nomComplet || "Non défini"}
                    </h3>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border-2 ${demandeurTypeConfig.color} mt-2`}>
                      {demandeur?.contact.type || "Non défini"}
                    </span>
                  </div>
                  
                  <div className="space-y-4">
                    {demandeur?.contact.email && (
                      <div className="group">
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Mail className="text-emerald-500" size={16} />
                          Email
                        </label>
                        <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100 group-hover:border-emerald-300 transition-colors duration-200">
                          <span className="text-gray-900">{demandeur.contact.email}</span>
                        </div>
                      </div>
                    )}
                    
                    {demandeur?.contact.telephone && (
                      <div className="group">
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Phone className="text-emerald-500" size={16} />
                          Téléphone
                        </label>
                        <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100 group-hover:border-emerald-300 transition-colors duration-200">
                          <span className="text-gray-900">{demandeur.contact.telephone}</span>
                        </div>
                      </div>
                    )}
                    
                    {demandeur?.contact.adresse && (
                      <div className="group">
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Home className="text-emerald-500" size={16} />
                          Adresse
                        </label>
                        <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100 group-hover:border-emerald-300 transition-colors duration-200">
                          <span className="text-gray-900">{demandeur.contact.adresse}</span>
                        </div>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-2 gap-3">
                      {demandeur?.contact.codePostal && (
                        <div className="group">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Code postal
                          </label>
                          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 group-hover:border-emerald-300 transition-colors duration-200">
                            <span className="text-gray-900 font-medium">{demandeur.contact.codePostal}</span>
                          </div>
                        </div>
                      )}
                      
                      {demandeur?.contact.municipalite && (
                        <div className="group">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Municipalité
                          </label>
                          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 group-hover:border-emerald-300 transition-colors duration-200">
                            <span className="text-gray-900 font-medium">{demandeur.contact.municipalite}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Rôles du demandeur */}
            {(demandeur?.aFacturer || demandeur?.aContacter || demandeur?.autoriseLivrable) && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
                <div className="bg-gradient-to-r from-violet-500 to-purple-500 px-6 py-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-3">
                    🎭 Rôles du demandeur
                  </h2>
                </div>
                
                <div className="p-6">
                  <div className="space-y-3">
                    {demandeur?.aContacter && (
                      <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-xl">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                          <Phone className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">À contacter</h4>
                          <p className="text-xs text-gray-500">Contact direct nécessaire</p>
                        </div>
                      </div>
                    )}
                    
                    {demandeur?.aFacturer && (
                      <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-100 rounded-xl">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-xs">$</span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">À facturer</h4>
                          <p className="text-xs text-gray-500">Responsable des paiements</p>
                        </div>
                      </div>
                    )}
                    
                    {demandeur?.autoriseLivrable && (
                      <div className="flex items-center gap-3 p-3 bg-purple-50 border border-purple-100 rounded-xl">
                        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">Livrable autorisé</h4>
                          <p className="text-xs text-gray-500">Peut recevoir les documents</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}


          </div>
        </div>
      </div>
    </div>
  );
};

export default SoumissionDetailsPage;