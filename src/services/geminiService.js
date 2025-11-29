const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

async function callGeminiAPI(prompt) {
  if (!GEMINI_API_KEY) throw new Error('Gemini API key is not configured');

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, topK: 40, topP: 0.95, maxOutputTokens: 1024 },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      ],
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
  }

  const data = await response.json();

  // Correct parsing for Gemini 2.5 Pro
  const text =
    data?.candidates?.[0]?.content?.[0]?.text ||
    data?.candidates?.[0]?.content?.[0]?.parts?.[0]?.text ||
    null;

  if (!text) throw new Error('No response generated. Check API key, model, or prompt.');

  return text;
}

// Example: Health advice
export async function generateHealthAdvice(symptoms, userProfile) {
  const prompt = `You are an AI health assistant. Symptoms: "${symptoms}"
User: ${JSON.stringify(userProfile, null, 2)}
Provide assessment, possible causes, lifestyle suggestions, and when to seek medical help.
Reminder: Not a diagnosis.`;
  return callGeminiAPI(prompt);
}

// Example: Diet plan
export async function analyzeDietPlan(userProfile, dietaryGoals) {
  const prompt = `You are a nutrition AI. User profile: ${JSON.stringify(userProfile)}
Dietary goals: ${JSON.stringify(dietaryGoals)}
Provide daily calories, macronutrients, sample meal plan, foods to include/avoid, and tips.`;
  return callGeminiAPI(prompt);
}

// Example: Lab reports
export async function analyzeLabReports(reportData) {
  const prompt = `You are a medical AI. Lab report: ${JSON.stringify(reportData)}
Provide summary, explanations, dietary suggestions, lifestyle tips, and follow-up advice.`;
  return callGeminiAPI(prompt);
}

// Example: Chat with AI doctor
export async function chatWithAIDoctor(conversationHistory, currentMessage, userProfile) {
  const historyText = conversationHistory
    .slice(-10)
    .map(msg => `${msg.role === 'user' ? 'User' : 'AI Doctor'}: ${msg.content}`)
    .join('\n');

  const prompt = `You are an AI doctor. User profile: ${JSON.stringify(userProfile)}
Previous conversation: ${historyText}
Current message: ${currentMessage}
Provide a helpful, empathetic response.`;
  return callGeminiAPI(prompt);
}

// Example: Recipe recommendations
export async function generateRecipeRecommendations(preferences, restrictions) {
  const prompt = `You are a nutrition AI chef. Preferences: ${JSON.stringify(preferences)}
Restrictions: ${JSON.stringify(restrictions)}
Provide 3 healthy recipes with ingredients, nutrition, health benefits, and prep time.`;
  return callGeminiAPI(prompt);
}

export default {
  generateHealthAdvice,
  analyzeDietPlan,
  analyzeLabReports,
  chatWithAIDoctor,
  generateRecipeRecommendations,
};
