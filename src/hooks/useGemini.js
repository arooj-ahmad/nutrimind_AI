import { useState, useCallback } from 'react';
import {
  generateHealthAdvice,
  analyzeDietPlan,
  analyzeLabReports,
  chatWithAIDoctor,
  generateRecipeRecommendations,
} from '../services/geminiService';

export function useGemini() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  const reset = useCallback(() => {
    setError(null);
    setResponse(null);
  }, []);

  const execute = useCallback(async (fn, ...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fn(...args);
      setResponse(result);
      return result;
    } catch (err) {
      setError(err.message || 'Failed to execute Gemini request');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    response,
    reset,
    getHealthAdvice: (symptoms, profile) => execute(generateHealthAdvice, symptoms, profile),
    getDietPlan: (profile, goals) => execute(analyzeDietPlan, profile, goals),
    getLabReportAnalysis: (reportData) => execute(analyzeLabReports, reportData),
    chat: (history, message, profile) => execute(chatWithAIDoctor, history, message, profile),
    getRecipes: (prefs, restrictions) => execute(generateRecipeRecommendations, prefs, restrictions),
  };
}

export default useGemini;
