import api from "../services/axios";
import { TravailDto } from "../types/Travail";

// ✅ CORRECTION: Ajout du préfixe /api puisque le baseURL ne l'inclut plus
const API_URL = '/travaux';

export const getTravaux = async (): Promise<TravailDto[]> => {
  console.log("🔍 DEBUG - travailService - Making API call to:", API_URL);
  try {
    const response = await api.get<TravailDto[]>(API_URL);
    console.log("🔍 DEBUG - travailService - Response:", response);
    console.log("🔍 DEBUG - travailService - Response data:", response.data);
    console.log("🔍 DEBUG - travailService - Response data length:", response.data?.length);
    
    if (response.data && response.data.length > 0) {
      console.log("🔍 DEBUG - travailService - Premier travail:", response.data[0]);
    }
    
    return response.data;
  } catch (error) {
    console.error("🔍 DEBUG - travailService - Error:", error);
    return [];
  }
};

export const getTravailById = async (id: number): Promise<TravailDto> => {
  const response = await api.get<TravailDto>(`${API_URL}/${id}`);
  return response.data;
};

export const createTravail = async (travail: TravailDto): Promise<TravailDto> => {
  console.log("🔍 DEBUG - travailService - Creating travail:", travail);
  console.log("🔍 DEBUG - travailService - API URL:", API_URL);
  
  try {
    console.log("🔍 DEBUG - travailService - Appel à api.post...");
    const response = await api.post<TravailDto>(API_URL, travail);
    console.log("🔍 DEBUG - travailService - Created travail:", response.data);
    return response.data;
  } catch (error) {
    console.error("🔍 DEBUG - travailService - Error creating travail:", error);
    console.error("🔍 DEBUG - travailService - Error details:", {
      message: (error as any).message,
      status: (error as any).response?.status,
      data: (error as any).response?.data
    });
    throw error;
  }
};

export const updateTravail = async (id: number, travail: TravailDto): Promise<TravailDto> => {
  const response = await api.put<TravailDto>(`${API_URL}/${id}`, travail);
  return response.data;
};

export const deleteTravail = async (id: number): Promise<void> => {
  await api.delete(`${API_URL}/${id}`);
};

// Endpoints de recherche spécifiques (correspondent au Java controller)
export const getTravauxBySoumission = async (soumissionId: number): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/soumission/${soumissionId}`);
  return response.data;
};

export const getTravauxByType = async (typeTravail: string): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/type/${encodeURIComponent(typeTravail)}`);
  return response.data;
};

export const getTravauxByExpress = async (express: boolean): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/express/${express}`);
  return response.data;
};

export const getTravauxByDateSouhaitee = async (dateSouhaitee: string): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/date-souhaitee/${encodeURIComponent(dateSouhaitee)}`);
  return response.data;
};

export const getTravauxByDateProposee = async (dateProposee: string): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/date-proposee/${encodeURIComponent(dateProposee)}`);
  return response.data;
};

export const getTravauxByDateLimite = async (dateLimite: string): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/date-limite/${encodeURIComponent(dateLimite)}`);
  return response.data;
};

// Nouveaux endpoints du Java controller
export const getTravauxByDateSouhaiteeBetween = async (startDate: string, endDate: string): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/date-souhaitee/entre?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`);
  return response.data;
};

export const getTravauxByDateProposeeBetween = async (startDate: string, endDate: string): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/date-proposee/entre?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`);
  return response.data;
};

export const getTravauxByDateLimiteBefore = async (date: string): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/date-limite/avant/${encodeURIComponent(date)}`);
  return response.data;
};

// Legacy endpoints for backward compatibility
export const getTravauxByTypeTravail = async (typeTravail: string): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/type-travail/${encodeURIComponent(typeTravail)}`);
  return response.data;
};

export const getTravauxByRemarque = async (remarque: string): Promise<TravailDto[]> => {
  const response = await api.get<TravailDto[]>(`${API_URL}/remarque/${encodeURIComponent(remarque)}`);
  return response.data;
}; 