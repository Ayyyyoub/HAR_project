export interface Prediction {
  action: string;
  confidence: number;
}

export interface PredictionResponse {
  predictions: Prediction[];
}

export interface AnalysisState {
  isLoading: boolean;
  error: string | null;
  results: Prediction[] | null;
}