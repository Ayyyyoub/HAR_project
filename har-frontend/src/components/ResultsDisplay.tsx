import React from 'react';
import { Prediction } from '../types';

interface ResultsDisplayProps {
  predictions: Prediction[];
}

/**
 * Composant React dédié à l'affichage des résultats de l'analyse.
 * Il met en évidence la prédiction principale et liste les autres résultats de manière claire.
 */
export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ predictions }) => {
  // La meilleure prédiction est toujours le premier élément du tableau.
  const topPrediction = predictions[0];

  /**
   * Retourne une classe de couleur de fond en dégradé Tailwind CSS en fonction du score de confiance.
   * Améliore la lisibilité en associant une couleur à la fiabilité de la prédiction.
   * @param confidence Le score de confiance (entre 0 et 1).
   */
  const getConfidenceColor = (confidence: number): string => {
    if (confidence > 0.7) return 'from-green-500 to-emerald-500'; // Confiance élevée
    if (confidence > 0.4) return 'from-blue-500 to-cyan-500';    // Confiance moyenne
    return 'from-orange-500 to-amber-500';                       // Confiance faible
  };

  /**
   * Fonction similaire à `getConfidenceColor` mais spécifiquement pour les barres de progression.
   */
  const getBarColor = (confidence: number): string => {
    if (confidence > 0.7) return 'bg-gradient-to-r from-green-500 to-emerald-500';
    if (confidence > 0.4) return 'bg-gradient-to-r from-blue-500 to-cyan-500';
    return 'bg-gradient-to-r from-orange-500 to-amber-500';
  };

  return (
    <div className="space-y-6">
      {/* Carte de la Prédiction Principale */}
      <div className={`bg-gradient-to-r ${getConfidenceColor(topPrediction.confidence)} rounded-xl p-6 text-white shadow-lg`}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-medium opacity-90">Prédiction Principale</h3>
          <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
            <span className="text-sm font-semibold">
              {(topPrediction.confidence * 100).toFixed(1)}%
            </span>
          </div>
        </div>
        <h2 className="text-3xl font-bold capitalize">
          {topPrediction.action.replace(/_/g, " ")}
        </h2>
      </div>

      {/* Liste de Toutes les Prédictions */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900">
            Résultats Détaillés
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Top 5 des activités prédites avec les scores de confiance
          </p>
        </div>

        <div className="divide-y divide-gray-100">
          {predictions.map((prediction, index) => (
            <div
              key={index}
              className="px-6 py-4 hover:bg-gray-50 transition-colors duration-150"
            >
              <div className="flex items-center space-x-4">
                {/* Badge de Classement */}
                <div className="flex-shrink-0">
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-bold text-white
                    ${index === 0 ? 'bg-gradient-to-br from-primary-500 to-primary-600' : 'bg-gray-400'}
                  `}>
                    {index + 1}
                  </div>
                </div>

                {/* Nom de l'Activité et Barre de Progression */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-base font-medium text-gray-900 capitalize truncate">
                      {prediction.action.replace(/_/g, " ")}
                    </h4>
                    <span className="ml-4 text-base font-semibold text-gray-700">
                      {(prediction.confidence * 100).toFixed(2)}%
                    </span>
                  </div>

                  {/* Barre de Progression */}
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full ${getBarColor(prediction.confidence)} transition-all duration-500 ease-out`}
                      style={{ width: `${prediction.confidence * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Informations sur le Modèle */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Modèle</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">R3D-18</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Dataset</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">Kinetics-400</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Classes</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">400</p>
          </div>
        </div>
      </div>
    </div>
  );
};