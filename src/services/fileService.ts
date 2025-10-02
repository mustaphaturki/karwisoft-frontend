import api from './axios';

export interface FileUploadResponse {
  success: boolean;
  uploadedFiles: string[];
  totalFiles: number;
  message: string;
  error?: string;
}

export const uploadFilesToSoumission = async (soumissionId: number, files: File[]): Promise<FileUploadResponse> => {
  if (!files || files.length === 0) {
    throw new Error('Aucun fichier à uploader');
  }

  const formData = new FormData();
  
  // Ajouter chaque fichier avec le nom 'files' (correspond au @RequestParam("files") du backend)
  files.forEach((file, index) => {
    console.log(`📎 Ajout du fichier ${index + 1}:`, file.name, `(${file.size} bytes)`);
    formData.append('files', file);
  });

  try {
    console.log('🔍 Upload de', files.length, 'fichiers pour la soumission', soumissionId);
    console.log('📤 URL d\'upload:', `/soumissions/${soumissionId}/upload-files`);
            console.log('📤 URL complète:', `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/soumissions/${soumissionId}/upload-files`);
    console.log('📦 FormData contenu:', Array.from(formData.entries()));
    
    // Test: Essayer d'abord sans headers du tout
    const response = await api.post<FileUploadResponse>(`/soumissions/${soumissionId}/upload-files`, formData, {
      timeout: 30000, // 30 secondes timeout
    });
    
    console.log('=== ✅ UPLOAD RÉUSSI ===');
    console.log('Réponse:', response.data);
    console.log('Fichiers uploadés:', response.data.uploadedFiles);
    
    return response.data;
  } catch (error: any) {
    console.error('=== ❌ ERREUR UPLOAD ===');
    console.error('URL:', `/soumissions/${soumissionId}/upload-files`);
    console.error('Nombre de fichiers:', files.length);
    console.error('Erreur complète:', error);
    
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Status Text:', error.response.statusText);
      console.error('Headers de réponse:', error.response.headers);
      console.error('Data de réponse:', error.response.data);
    } else if (error.request) {
      console.error('Pas de réponse reçue:', error.request);
    } else {
      console.error('Erreur de configuration:', error.message);
    }
    
    // Essayer une approche alternative avec XMLHttpRequest
    console.log('🔄 Tentative avec approche alternative...');
    return await uploadWithXHR(soumissionId, files);
  }
};

// Fonction alternative avec XMLHttpRequest natif
const uploadWithXHR = async (soumissionId: number, files: File[]): Promise<FileUploadResponse> => {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    
    const xhr = new XMLHttpRequest();
    const token = localStorage.getItem('accessToken');
            const url = `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/soumissions/${soumissionId}/upload-files`;
    
    console.log('🔄 XHR Upload vers:', url);
    
    xhr.open('POST', url);
    
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }
    
    // Ne pas définir Content-Type - le navigateur le fait automatiquement
    
    xhr.onload = () => {
      console.log('XHR Status:', xhr.status);
      console.log('XHR Response:', xhr.responseText);
      
      if (xhr.status === 200) {
        try {
          const response = JSON.parse(xhr.responseText);
          resolve(response);
        } catch (e) {
          resolve({
            success: true,
            uploadedFiles: [],
            totalFiles: files.length,
            message: 'Upload réussi via XHR'
          });
        }
      } else {
        reject(new Error(`XHR Error: ${xhr.status} - ${xhr.statusText}`));
      }
    };
    
    xhr.onerror = () => {
      console.error('XHR Error:', xhr.status, xhr.statusText);
      reject(new Error(`XHR Network Error: ${xhr.status}`));
    };
    
    xhr.send(formData);
  });
};

export interface GetFilesResponse {
  soumissionId: number;
  files: string[];
  fileCount: number;
}

export const getSoumissionFiles = async (soumissionId: number): Promise<string[]> => {
  try {
    const response = await api.get<GetFilesResponse>(`/soumissions/${soumissionId}/files`);
    console.log('📁 Fichiers récupérés:', response.data);
    return response.data.files || [];
  } catch (error) {
    console.error('Erreur lors de la récupération des fichiers:', error);
    return [];
  }
};

export interface DeleteFileResponse {
  success: boolean;
  deletedFile: string;
  remainingFiles: number;
  message: string;
}

export const deleteSoumissionFile = async (soumissionId: number, fileName: string): Promise<DeleteFileResponse> => {
  try {
    const response = await api.delete<DeleteFileResponse>(`/soumissions/${soumissionId}/files/${fileName}`);
    console.log('✅ Réponse suppression:', response.data);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la suppression du fichier:', error);
    throw error;
  }
};

// Fonction de test pour vérifier si un fichier existe
export const testFileExists = async (soumissionId: number, fileName: string): Promise<boolean> => {
  try {
    console.log("🔍 TEST - Vérification existence fichier:", fileName);
    console.log("🔍 TEST - ID soumission:", soumissionId);
    
    const response = await api.head(`/files/${fileName}`);
    console.log("✅ TEST - Fichier existe! Status:", response.status);
    return true;
  } catch (error: any) {
    console.log("❌ TEST - Fichier n'existe pas. Status:", error.response?.status);
    return false;
  }
};

// Fonction pour lister les fichiers d'une soumission
export const listSoumissionFiles = async (soumissionId: number): Promise<string[]> => {
  try {
    console.log("📁 LIST - Récupération fichiers pour soumission:", soumissionId);
    
    const response = await api.get(`/soumissions/${soumissionId}/files`);
    console.log("✅ LIST - Fichiers trouvés:", response.data);
    
    return response.data.files || [];
  } catch (error: any) {
    console.error("❌ LIST - Erreur récupération fichiers:", error);
    return [];
  }
};

export const downloadFile = async (soumissionId: number, fileName: string): Promise<Blob> => {
  // Utiliser l'endpoint générique comme tous les autres contrôleurs
  try {
    console.log("🔍 DEBUG fileService - Téléchargement fichier:", fileName);
    console.log("🔍 DEBUG fileService - ID soumission:", soumissionId);
    console.log("🔍 DEBUG fileService - Utilisation de l'endpoint générique:", `/files/${fileName}`);
    
    const response = await api.get(`/files/${fileName}`, {
      responseType: 'blob'
    });
    
    console.log("✅ DEBUG fileService - Réponse reçue avec endpoint générique:");
    console.log("✅ DEBUG fileService - Status:", response.status);
    console.log("✅ DEBUG fileService - Headers:", response.headers);
    console.log("✅ DEBUG fileService - Data type:", typeof response.data);
    console.log("✅ DEBUG fileService - Data size:", response.data.size);
    
    return response.data;
  } catch (error: any) {
    console.error('🚨 DEBUG fileService - Erreur avec endpoint générique:', error);
    console.error('🚨 DEBUG fileService - Status:', error.response?.status);
    console.error('🚨 DEBUG fileService - URL tentée:', `/files/${fileName}`);
    
    // Essayer avec un nom de fichier préfixé par l'ID de soumission
    try {
      const prefixedFileName = `soumission_${soumissionId}_${fileName}`;
      console.log("🔄 DEBUG fileService - Essai avec nom préfixé:", prefixedFileName);
      
      const response = await api.get(`/files/${prefixedFileName}`, {
        responseType: 'blob'
      });
      
      console.log("✅ DEBUG fileService - Succès avec nom préfixé!");
      return response.data;
    } catch (prefixError: any) {
      console.error('🚨 DEBUG fileService - Échec avec nom préfixé aussi:', prefixError);
      
      // Essayer avec le chemin complet incluant l'ID de soumission
      try {
        const pathFileName = `${soumissionId}/${fileName}`;
        console.log("🔄 DEBUG fileService - Essai avec chemin:", pathFileName);
        
        const response = await api.get(`/files/${pathFileName}`, {
          responseType: 'blob'
        });
        
        console.log("✅ DEBUG fileService - Succès avec chemin!");
        return response.data;
      } catch (pathError: any) {
        console.error('🚨 DEBUG fileService - Tous les essais ont échoué');
        
        // L'endpoint générique /files/{filename} devrait fonctionner comme pour tous les autres contrôleurs
        throw new Error(`❌ FICHIER INTROUVABLE: "${fileName}"

🔍 Le backend indique que le fichier n'existe pas physiquement.

📋 VÉRIFICATIONS NÉCESSAIRES:
1. L'upload du fichier a-t-il réussi ?
2. Le fichier est-il sauvegardé avec le bon nom ?
3. Le fichier est-il dans le bon dossier ?

🛠️ SOLUTION BACKEND:
Vérifiez que l'upload des fichiers des soumissions fonctionne correctement.
Le FileStorageService ne trouve pas le fichier "${fileName}".

Erreur originale: ${error.message}`);
      }
    }
  }
}; 