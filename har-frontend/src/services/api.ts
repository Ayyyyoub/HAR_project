import axios from 'axios';
import { PredictionResponse } from '../types';

// Configuration de l'URL de base pour toutes les requêtes API.
const API_BASE_URL = 'http://127.0.0.1:8000';

// Création d'une instance d'Axios pour communiquer avec le backend FastAPI.
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    // Le type de contenu est défini sur 'multipart/form-data' car nous envoyons des fichiers.
    'Content-Type': 'multipart/form-data',
  },
});

/**
 * Objet contenant toutes les méthodes pour interagir avec l'API HAR (Human Activity Recognition).
 */
export const harApi = {
  /**
   * Envoie une vidéo au backend pour analyse.
   * @param file Le fichier vidéo sélectionné par l'utilisateur.
   * @returns Une promesse qui se résout avec les prédictions du modèle.
   */
  async analyzeVideo(file: File): Promise<PredictionResponse> {
    const formData = new FormData();
    // 'file' doit correspondre au nom du paramètre attendu par l'endpoint FastAPI.
    formData.append('file', file);

    const response = await api.post<PredictionResponse>('/predict', formData);
    return response.data;
  },

  /**
   * Vérifie l'état de santé du serveur backend.
   * Utile pour informer l'utilisateur si le service est opérationnel.
   * @returns Une promesse qui se résout avec le statut du serveur.
   */
  async healthCheck(): Promise<{ status: string }> {
    const response = await api.get('/health');
    return response.data;
  },
};