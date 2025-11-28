import { useState, useCallback } from 'react';
import {
  generateHealthAdvice,
  analyzeDietPlan,
  analyzeLabReports,
  chatWithAIDoctor,
  generateRecipeRecommendations,
} from '../services/geminiService';

/**
 * Custom hook for using Gemini AI services
 * Provides loading states, error handling, and response caching
 */
export function useGemini() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  /**
   * Clear current error and response state
   */
  const reset = useCallback(() => {
    setError(null);
    setResponse(null);
  }, []);

  /**
   * Get health advice based on symptoms
   * @param {string} symptoms - User's described symptoms
   * @param {Object} userProfile - User's health profile
   * @returns {Promise<string|null>} - AI response or null on error
   */
  const getHealthAdvice = useCallback(async (symptoms, userProfile) => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateHealthAdvice(symptoms, userProfile);
      setResponse(result);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Failed to get health advice';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Get personalized diet plan
   * @param {Object} userProfile - User's health profile
   * @param {Object} dietaryGoals - User's dietary goals
   * @returns {Promise<string|null>} - AI response or null on error
   */
  const getDietPlan = useCallback(async (userProfile, dietaryGoals) => {
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeDietPlan(userProfile, dietaryGoals);
      setResponse(result);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Failed to generate diet plan';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Analyze lab report data
   * @param {Object} reportData - Lab report data
   * @returns {Promise<string|null>} - AI response or null on error
   */
  const getLabReportAnalysis = useCallback(async (reportData) => {
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeLabReports(reportData);
      setResponse(result);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Failed to analyze lab report';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Chat with AI Doctor
   * @param {Array} conversationHistory - Previous messages
   * @param {string} currentMessage - Current message
   * @param {Object} userProfile - User's health profile
   * @returns {Promise<string|null>} - AI response or null on error
   */
  const chat = useCallback(async (conversationHistory, currentMessage, userProfile) => {
    setLoading(true);
    setError(null);
    try {
      const result = await chatWithAIDoctor(conversationHistory, currentMessage, userProfile);
      setResponse(result);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Failed to get response from AI Doctor';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Get recipe recommendations
   * @param {Object} preferences - User's food preferences
   * @param {Object} restrictions - User's dietary restrictions
   * @returns {Promise<string|null>} - AI response or null on error
   */
  const getRecipes = useCallback(async (preferences, restrictions) => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateRecipeRecommendations(preferences, restrictions);
      setResponse(result);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Failed to get recipe recommendations';
      setError(errorMessage);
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
    getHealthAdvice,
    getDietPlan,
    getLabReportAnalysis,
    chat,
    getRecipes,
  };
}

export default useGemini;
