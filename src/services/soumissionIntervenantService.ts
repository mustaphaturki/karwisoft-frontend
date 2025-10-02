import api from "./axios";
import { SoumissionIntervenantDto } from "../types/SoumissionIntervenantDto";

// ✅ ADAPTATION: Retour à l'ancien pattern pour être compatible avec le backend actuel
// Le backend utilise encore /api/soumission-intervenants
const API_URL = '/soumission-intervenants';

/**
 * Service pour gérer les associations soumission-intervenant
 * Correspond au Java SoumissionIntervenantController
 * ✅ ADAPTATION: URLs adaptées pour être compatibles avec le backend actuel
 */
export class SoumissionIntervenantService {

  /**
   * Récupère tous les intervenants d'une soumission
   * ✅ ADAPTATION: GET /api/soumission-intervenants/soumission/{soumissionId}
   */
  static async getIntervenantsBySoumission(soumissionId: number): Promise<SoumissionIntervenantDto[]> {
    try {
      const response = await api.get<SoumissionIntervenantDto[]>(`${API_URL}/soumission/${soumissionId}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des intervenants de la soumission:', error);
      throw error;
    }
  }

  /**
   * Récupère toutes les soumissions d'un intervenant
   * ✅ ADAPTATION: GET /api/soumission-intervenants/intervenant/{intervenantId}
   */
  static async getSoumissionsByIntervenant(intervenantId: number): Promise<SoumissionIntervenantDto[]> {
    try {
      const response = await api.get<SoumissionIntervenantDto[]>(`${API_URL}/intervenant/${intervenantId}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des soumissions de l\'intervenant:', error);
      throw error;
    }
  }

  /**
   * Récupère les intervenants à contacter pour une soumission
   * ✅ ADAPTATION: GET /api/soumission-intervenants/soumission/{soumissionId}/a-contacter
   */
  static async getIntervenantsAContacter(soumissionId: number): Promise<SoumissionIntervenantDto[]> {
    try {
      const response = await api.get<SoumissionIntervenantDto[]>(`${API_URL}/soumission/${soumissionId}/a-contacter`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des intervenants à contacter:', error);
      throw error;
    }
  }

  /**
   * Récupère les intervenants à facturer pour une soumission
   * ✅ ADAPTATION: GET /api/soumission-intervenants/soumission/{soumissionId}/a-facturer
   */
  static async getIntervenantsAFacturer(soumissionId: number): Promise<SoumissionIntervenantDto[]> {
    try {
      const response = await api.get<SoumissionIntervenantDto[]>(`${API_URL}/soumission/${soumissionId}/a-facturer`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des intervenants à facturer:', error);
      throw error;
    }
  }

  /**
   * Récupère les intervenants autorisés pour livraison pour une soumission
   * ✅ ADAPTATION: GET /api/soumission-intervenants/soumission/{soumissionId}/autorise-livrable
   */
  static async getIntervenantsAutoriseLivrable(soumissionId: number): Promise<SoumissionIntervenantDto[]> {
    try {
      const response = await api.get<SoumissionIntervenantDto[]>(`${API_URL}/soumission/${soumissionId}/autorise-livrable`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des intervenants autorisés pour livraison:', error);
      throw error;
    }
  }

  /**
   * Crée une nouvelle association soumission-intervenant
   * ✅ ADAPTATION: POST /api/soumission-intervenants
   */
  static async createAssociation(association: SoumissionIntervenantDto): Promise<SoumissionIntervenantDto> {
    try {
      console.log('=== DEBUG: Création d\'association soumission-intervenant ===');
      console.log('API URL:', API_URL);
      console.log('Données envoyées:', JSON.stringify(association, null, 2));

      console.log('🔍 DEBUG - Appel à api.post pour créer l\'association...');
      const response = await api.post<SoumissionIntervenantDto>(API_URL, association);
      
      console.log('=== DEBUG: Association créée ===');
      console.log('Réponse:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('🔍 DEBUG - Erreur lors de la création de l\'association:', error);
      console.error('🔍 DEBUG - Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        status: (error as any)?.response?.status,
        data: (error as any)?.response?.data
      });
      throw error;
    }
  }

  /**
   * Met à jour une association soumission-intervenant existante
   * ✅ ADAPTATION: PUT /api/soumission-intervenants/{soumissionId}/{intervenantId}
   */
  static async updateAssociation(
    soumissionId: number, 
    intervenantId: number, 
    association: Partial<SoumissionIntervenantDto>
  ): Promise<SoumissionIntervenantDto> {
    try {
      console.log('=== DEBUG: Mise à jour d\'association soumission-intervenant ===');
      console.log('soumissionId:', soumissionId);
      console.log('intervenantId:', intervenantId);
      console.log('Données envoyées:', JSON.stringify(association, null, 2));

      const response = await api.put<SoumissionIntervenantDto>(
        `${API_URL}/${soumissionId}/${intervenantId}`, 
        association
      );
      
      console.log('=== DEBUG: Association mise à jour ===');
      console.log('Réponse:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'association:', error);
      throw error;
    }
  }

  /**
   * Supprime une association soumission-intervenant
   * ✅ ADAPTATION: DELETE /api/soumission-intervenants/{soumissionId}/{intervenantId}
   */
  static async deleteAssociation(soumissionId: number, intervenantId: number): Promise<void> {
    try {
      console.log('=== DEBUG: Suppression d\'association soumission-intervenant ===');
      console.log('soumissionId:', soumissionId);
      console.log('intervenantId:', intervenantId);

      await api.delete(`${API_URL}/${soumissionId}/${intervenantId}`);
      
      console.log('=== DEBUG: Association supprimée avec succès ===');
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'association:', error);
      throw error;
    }
  }

  /**
   * Ajoute plusieurs intervenants à une soumission
   */
  static async addIntervenantsToSoumission(
    soumissionId: number, 
    intervenants: Omit<SoumissionIntervenantDto, 'soumissionId'>[]
  ): Promise<SoumissionIntervenantDto[]> {
    try {
      console.log('=== DEBUG: Ajout de plusieurs intervenants à une soumission ===');
      console.log('soumissionId:', soumissionId);
      console.log('Nombre d\'intervenants:', intervenants.length);

      const associations = intervenants.map(intervenant => ({
        ...intervenant,
        soumissionId
      }));

      const results: SoumissionIntervenantDto[] = [];
      
      for (const association of associations) {
        try {
          const result = await this.createAssociation(association);
          results.push(result);
        } catch (error) {
          console.error('Erreur lors de l\'ajout de l\'intervenant:', association.nomComplet, error);
          // Continue avec les autres intervenants même si un échoue
        }
      }

      console.log('=== DEBUG: Intervenants ajoutés ===');
      console.log('Nombre d\'associations créées:', results.length);
      
      return results;
    } catch (error) {
      console.error('Erreur lors de l\'ajout des intervenants à la soumission:', error);
      throw error;
    }
  }

  /**
   * Récupère les statistiques des associations pour une soumission
   */
  static async getAssociationStatistics(soumissionId: number): Promise<{
    total: number;
    aContacter: number;
    aFacturer: number;
    autoriseLivrable: number;
  }> {
    try {
      const allIntervenants = await this.getIntervenantsBySoumission(soumissionId);
      
      const statistics = {
        total: allIntervenants.length,
        aContacter: allIntervenants.filter(i => i.aContacter).length,
        aFacturer: allIntervenants.filter(i => i.aFacturer).length,
        autoriseLivrable: allIntervenants.filter(i => i.autoriseLivrable).length,
      };

      console.log('=== DEBUG: Statistiques des associations ===');
      console.log('Statistiques:', statistics);
      
      return statistics;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      throw error;
    }
  }

  /**
   * Valide les données d'une association avant envoi
   */
  private static validateAssociation(association: SoumissionIntervenantDto): boolean {
    if (!association.soumissionId || association.soumissionId <= 0) {
      console.error('soumissionId invalide:', association.soumissionId);
      return false;
    }

    if (!association.intervenantId || association.intervenantId <= 0) {
      console.error('intervenantId invalide:', association.intervenantId);
      return false;
    }

    if (!association.nomComplet || association.nomComplet.trim() === '') {
      console.error('nomComplet invalide:', association.nomComplet);
      return false;
    }

    if (!association.typeContact || association.typeContact.trim() === '') {
      console.error('typeContact invalide:', association.typeContact);
      return false;
    }

    if (!association.contact || association.contact.trim() === '') {
      console.error('contact invalide:', association.contact);
      return false;
    }

    if (!association.type || association.type.trim() === '') {
      console.error('type invalide:', association.type);
      return false;
    }

    return true;
  }

  /**
   * Crée une association avec validation
   */
  static async createAssociationWithValidation(association: SoumissionIntervenantDto): Promise<SoumissionIntervenantDto> {
    if (!this.validateAssociation(association)) {
      throw new Error('Données d\'association invalides');
    }

    return this.createAssociation(association);
  }
}

// Export des fonctions individuelles pour une utilisation plus simple
export const getIntervenantsBySoumission = SoumissionIntervenantService.getIntervenantsBySoumission;
export const getSoumissionsByIntervenant = SoumissionIntervenantService.getSoumissionsByIntervenant;
export const getIntervenantsAContacter = SoumissionIntervenantService.getIntervenantsAContacter;
export const getIntervenantsAFacturer = SoumissionIntervenantService.getIntervenantsAFacturer;
export const getIntervenantsAutoriseLivrable = SoumissionIntervenantService.getIntervenantsAutoriseLivrable;
export const createAssociation = SoumissionIntervenantService.createAssociation;
export const updateAssociation = SoumissionIntervenantService.updateAssociation;
export const deleteAssociation = SoumissionIntervenantService.deleteAssociation;
export const addIntervenantsToSoumission = SoumissionIntervenantService.addIntervenantsToSoumission;
export const getAssociationStatistics = SoumissionIntervenantService.getAssociationStatistics;
export const createAssociationWithValidation = SoumissionIntervenantService.createAssociationWithValidation;