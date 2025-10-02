import api from "../services/axios"; // Ton axios configuré
import { Evaluation } from "../types/Evaluation";

const API_URL = "/evaluations";

// 🟢 Get All Evaluations
export const getEvaluations = () => {
  return api.get<Evaluation[]>(API_URL);
};

// 🟢 Add Evaluation
export const addEvaluation = (evaluation: Omit<Evaluation, 'id'>, file: File | null) => {
  const formData = new FormData();
  formData.append("employeId", evaluation.employe.id.toString()); // l'id de l'employé
  formData.append("objectif", evaluation.objectif);
  formData.append("pointsAmelioration", evaluation.pointsAmelioration);
  formData.append("date", evaluation.date);
  formData.append("type", evaluation.type);
  if (file) {
    formData.append("file", file); // fichier document
  }

  // 🔥 ON CHANGE ICI : on POST vers /upload
  return api.post<Evaluation>(`${API_URL}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
};

// 🟢 Update Evaluation
export const updateEvaluation = (evaluation: Evaluation, file: File | null) => {
  const formData = new FormData();
  formData.append("employeId", evaluation.employe.id.toString());
  formData.append("objectif", evaluation.objectif);
  formData.append("pointsAmelioration", evaluation.pointsAmelioration);
  formData.append("date", evaluation.date);
  formData.append("type", evaluation.type);
  if (file) {
    formData.append("file", file); // Nouveau fichier remplacé
  }

  return api.put<Evaluation>(`${API_URL}/${evaluation.id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
};

// 🗑️ Delete Evaluation
export const deleteEvaluation = (id: number) => {
  return api.delete(`${API_URL}/${id}`);
};
