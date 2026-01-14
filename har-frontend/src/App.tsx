import React, { useState, useEffect } from 'react';
import { VideoUploader } from './components/VideoUploader';
import { ResultsDisplay } from './components/ResultsDisplay';
import { LoadingSpinner } from './components/LoadingSpinner';
import { harApi } from './services/api';
import { AnalysisState } from './types';

function App() {
  // État pour stocker le fichier vidéo sélectionné par l'utilisateur.
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  // État composite pour gérer le cycle de vie de l'analyse vidéo (chargement, erreur, résultats).
  const [analysisState, setAnalysisState] = useState<AnalysisState>({
    isLoading: false,
    error: null,
    results: null,
  });

  // État pour suivre la disponibilité du serveur backend.
  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean | null>(null);

  // Au chargement initial du composant, on vérifie si le backend est accessible.
  useEffect(() => {
    checkBackendHealth();
  }, []);

  /**
   * Interroge le point de terminaison de santé du backend pour vérifier sa disponibilité.
   */
  const checkBackendHealth = async () => {
    try {
      await harApi.healthCheck();
      setIsBackendHealthy(true);
    } catch (error) {
      setIsBackendHealthy(false);
      console.error('La vérification de santé du backend a échoué:', error);
    }
  };

  /**
   * Gère le lancement de l'analyse vidéo.
   * Cette fonction est déclenchée lorsque l'utilisateur clique sur "Analyser".
   */
  const handleAnalyze = async () => {
    if (!selectedFile) return;

    // Initialise l'état de chargement et réinitialise les anciennes données.
    setAnalysisState({
      isLoading: true,
      error: null,
      results: null,
    });

    try {
      // Appel à l'API pour analyser la vidéo.
      const response = await harApi.analyzeVideo(selectedFile);
      setAnalysisState({
        isLoading: false,
        error: null,
        results: response.predictions,
      });
    } catch (error: any) {
      // En cas d'erreur, on met à jour l'état pour afficher un message à l'utilisateur.
      setAnalysisState({
        isLoading: false,
        error: error.response?.data?.detail || error.message || "Une erreur est survenue lors de l'analyse.",
        results: null,
      });
    }
  };

  /**
   * Réinitialise l'interface à son état initial,
   * permettant à l'utilisateur de commencer une nouvelle analyse.
   */
  const handleReset = () => {
    setSelectedFile(null);
    setAnalysisState({
      isLoading: false,
      error: null,
      results: null,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                Human Activity Recognition
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Analyse vidéo avancée via le réseau de neurones R3D-18
              </p>
            </div>
            
            {/* Statut du Backend */}
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isBackendHealthy ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-gray-600">
                {isBackendHealthy === null ? 'Vérification...' : isBackendHealthy ? 'Backend Connecté' : 'Backend Hors Ligne'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Colonne de Gauche - Upload */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Téléverser une Vidéo
              </h2>
              <VideoUploader
                onFileSelect={setSelectedFile}
                selectedFile={selectedFile}
              />

              {/* Boutons d'Action */}
              <div className="mt-6 flex space-x-3">
                <button
                  onClick={handleAnalyze}
                  disabled={!selectedFile || analysisState.isLoading || !isBackendHealthy}
                  className={`
                    flex-1 py-3 px-6 rounded-lg font-medium text-white
                    transition-all duration-200 transform
                    ${selectedFile && !analysisState.isLoading && isBackendHealthy
                      ? 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 hover:scale-[1.02] shadow-md hover:shadow-lg'
                      : 'bg-gray-300 cursor-not-allowed'
                    }
                  `}
                >
                  {analysisState.isLoading ? 'Analyse en cours...' : 'Analyser la Vidéo'}
                </button>

                {(selectedFile || analysisState.results) && (
                  <button
                    onClick={handleReset}
                    disabled={analysisState.isLoading}
                    className="px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                  >
                    Réinitialiser
                  </button>
                )}
              </div>

              {/* Alerte Backend Hors Ligne */}
              {isBackendHealthy === false && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <h4 className="text-sm font-medium text-red-800">Serveur Backend Hors Ligne</h4>
                      <p className="text-sm text-red-700 mt-1">
                        Veuillez vous assurer que le serveur FastAPI est démarré sur http://127.0.0.1:8000
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Cartes d'Information */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                  </svg>
                </div>
                <h4 className="text-xs font-medium text-gray-500 uppercase">Architecture</h4>
                <p className="mt-1 text-sm font-semibold text-gray-900">3D ResNet</p>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h4 className="text-xs font-medium text-gray-500 uppercase">Dataset</h4>
                <p className="mt-1 text-sm font-semibold text-gray-900">Kinetics-400</p>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h4 className="text-xs font-medium text-gray-500 uppercase">Traitement</h4>
                <p className="mt-1 text-sm font-semibold text-gray-900">Temps réel</p>
              </div>
            </div>
          </div>

          {/* Colonne de Droite - Résultats */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Résultats de l'Analyse
            </h2>

            {!analysisState.isLoading && !analysisState.results && !analysisState.error && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">Aucun Résultat</h3>
                <p className="text-sm text-gray-500 mt-2 max-w-sm">
                  Téléversez une vidéo et cliquez sur "Analyser la Vidéo" pour voir les activités prédites.
                </p>
              </div>
            )}

            {analysisState.isLoading && <LoadingSpinner />}

            {analysisState.error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h4 className="text-sm font-medium text-red-800">Erreur d'Analyse</h4>
                    <p className="text-sm text-red-700 mt-1">{analysisState.error}</p>
                  </div>
                </div>
              </div>
            )}

            {analysisState.results && (
              <ResultsDisplay predictions={analysisState.results} />
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
           2025/2026 - UM5 FS - Human Activity Recognition Application
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;