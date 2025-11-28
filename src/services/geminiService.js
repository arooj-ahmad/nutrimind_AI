/**
 * Gemini AI Service for Health System
 * Provides AI-powered health features using Google Gemini API
 */

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

/**
 * Make a request to the Gemini API
 * @param {string} prompt - The prompt to send to Gemini
 * @returns {Promise<string>} - The generated response text
 */
async function callGeminiAPI(prompt) {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key is not configured');
  }

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      },
      safetySettings: [
        {
          category: 'HARM_CATEGORY_HARASSMENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_HATE_SPEECH',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
      ],
    }),
  });

  if (!response.ok) {
    let errorData = {};
    try {
      errorData = await response.json();
    } catch (parseError) {
      console.error('Failed to parse error response:', parseError);
    }
    throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
    throw new Error('No response generated');
  }

  return data.candidates[0].content.parts[0].text;
}

/**
 * Generate personalized health advice based on symptoms and user profile
 * @param {string} symptoms - User's described symptoms
 * @param {Object} userProfile - User's health profile
 * @returns {Promise<string>} - AI-generated health advice
 */
export async function generateHealthAdvice(symptoms, userProfile) {
  const prompt = `You are an AI health assistant. A user has described the following symptoms: "${symptoms}"

User Health Profile:
- Age: ${userProfile?.age || 'Not specified'}
- Gender: ${userProfile?.gender || 'Not specified'}
- Weight: ${userProfile?.weight_kg || 'Not specified'} kg
- Height: ${userProfile?.height_cm || 'Not specified'} cm
- Activity Level: ${userProfile?.activity_level || 'Not specified'}
- Has Diabetes: ${userProfile?.has_diabetes ? 'Yes' : 'No'}
- Has Heart Condition: ${userProfile?.has_heart_condition ? 'Yes' : 'No'}
- Has Hypertension: ${userProfile?.has_hypertension ? 'Yes' : 'No'}
- Has Kidney Disease: ${userProfile?.has_kidney_disease ? 'Yes' : 'No'}
- Current Medications: ${userProfile?.current_medications || 'None listed'}
- Allergies: ${userProfile?.allergies || 'None listed'}

Please provide:
1. A brief assessment of the symptoms
2. Possible causes (general, non-diagnostic)
3. Recommended lifestyle or home care suggestions
4. When to seek professional medical help

Important: Always remind the user that this is not a medical diagnosis and they should consult a healthcare professional for proper medical advice.`;

  return callGeminiAPI(prompt);
}

/**
 * Generate personalized diet plan based on user profile and goals
 * @param {Object} userProfile - User's health profile
 * @param {Object} dietaryGoals - User's dietary goals
 * @returns {Promise<string>} - AI-generated diet plan
 */
export async function analyzeDietPlan(userProfile, dietaryGoals) {
  const prompt = `You are a nutritionist AI assistant. Create a personalized diet plan for a user.

User Health Profile:
- Age: ${userProfile?.age || 'Not specified'}
- Gender: ${userProfile?.gender || 'Not specified'}
- Current Weight: ${dietaryGoals?.currentWeight || userProfile?.weight_kg || 'Not specified'} kg
- Target Weight: ${dietaryGoals?.targetWeight || 'Not specified'} kg
- Height: ${userProfile?.height_cm || 'Not specified'} cm
- Activity Level: ${dietaryGoals?.activityLevel || userProfile?.activity_level || 'moderate'}
- Dietary Restrictions: ${userProfile?.dietary_restrictions || 'None'}
- Allergies: ${userProfile?.allergies || 'None'}

Health Conditions:
- Has Diabetes: ${userProfile?.has_diabetes ? 'Yes' : 'No'}
- Has Heart Condition: ${userProfile?.has_heart_condition ? 'Yes' : 'No'}
- Has Hypertension: ${userProfile?.has_hypertension ? 'Yes' : 'No'}
- Has Kidney Disease: ${userProfile?.has_kidney_disease ? 'Yes' : 'No'}

Goal: ${dietaryGoals?.goal || 'General health improvement'}
Duration: ${dietaryGoals?.duration || 7} days
Workout Routine: ${dietaryGoals?.workoutRoutine || 'Not specified'}

Please provide:
1. Daily calorie recommendation
2. Macronutrient breakdown (protein, carbs, fats)
3. A sample day's meal plan (breakfast, lunch, dinner, snacks)
4. Foods to include and foods to avoid based on health conditions
5. Helpful tips for achieving the dietary goal

Format the response in a clear, structured way.`;

  return callGeminiAPI(prompt);
}

/**
 * Analyze lab report data and provide insights
 * @param {Object} reportData - Lab report data to analyze
 * @returns {Promise<string>} - AI-generated analysis and insights
 */
export async function analyzeLabReports(reportData) {
  const prompt = `You are a medical AI assistant specialized in interpreting lab results. Analyze the following lab report data:

Report Name: ${reportData?.reportName || 'Lab Report'}
Report Date: ${reportData?.date || 'Not specified'}

Test Results:
${reportData?.results || 'No specific results provided'}

Please provide:
1. A summary of the overall health indicators
2. Explanation of each test result in simple terms
3. Any values that appear to be outside normal ranges
4. Dietary recommendations based on the results
5. Lifestyle suggestions to improve health markers
6. When to follow up with a healthcare provider

Important: Always include a disclaimer that this is an AI interpretation and the user should discuss these results with their healthcare provider for professional medical advice.`;

  return callGeminiAPI(prompt);
}

/**
 * Interactive chat with AI Doctor
 * @param {Array} conversationHistory - Previous messages in the conversation
 * @param {string} currentMessage - User's current message
 * @param {Object} userProfile - User's health profile
 * @returns {Promise<string>} - AI-generated response
 */
export async function chatWithAIDoctor(conversationHistory, currentMessage, userProfile) {
  const historyText = conversationHistory
    .slice(-10) // Keep last 10 messages for context
    .map((msg) => `${msg.role === 'user' ? 'User' : 'AI Doctor'}: ${msg.content}`)
    .join('\n');

  const prompt = `You are an AI Health Assistant (AI Doctor). You provide helpful health information and guidance while always encouraging users to consult healthcare professionals for medical advice.

User Health Profile:
- Age: ${userProfile?.age || 'Not specified'}
- Gender: ${userProfile?.gender || 'Not specified'}
- Weight: ${userProfile?.weight_kg || 'Not specified'} kg
- Height: ${userProfile?.height_cm || 'Not specified'} cm
- Activity Level: ${userProfile?.activity_level || 'Not specified'}
- Has Diabetes: ${userProfile?.has_diabetes ? `Yes (${userProfile?.diabetes_type || 'type unspecified'})` : 'No'}
- Has Heart Condition: ${userProfile?.has_heart_condition ? `Yes (${userProfile?.heart_condition_details || 'details unspecified'})` : 'No'}
- Has Hypertension: ${userProfile?.has_hypertension ? 'Yes' : 'No'}
- Has Kidney Disease: ${userProfile?.has_kidney_disease ? 'Yes' : 'No'}
- Current Medications: ${userProfile?.current_medications || 'None listed'}
- Allergies: ${userProfile?.allergies || 'None listed'}
- Blood Pressure: ${userProfile?.blood_pressure_systolic && userProfile?.blood_pressure_diastolic ? `${userProfile.blood_pressure_systolic}/${userProfile.blood_pressure_diastolic} mmHg` : 'Not recorded'}

${historyText ? `Previous conversation:\n${historyText}\n` : ''}

User's current message: ${currentMessage}

Provide a helpful, empathetic response. Consider the user's health conditions when giving advice. Be conversational but informative. If discussing symptoms or health concerns, always recommend consulting a healthcare professional for proper diagnosis and treatment.`;

  return callGeminiAPI(prompt);
}

/**
 * Generate recipe recommendations based on preferences and restrictions
 * @param {Object} preferences - User's food preferences
 * @param {Object} restrictions - User's dietary restrictions and health conditions
 * @returns {Promise<string>} - AI-generated recipe recommendations
 */
export async function generateRecipeRecommendations(preferences, restrictions) {
  const prompt = `You are a nutrition-focused AI chef. Generate healthy recipe recommendations.

User Preferences:
- Available Ingredients: ${preferences?.ingredients || 'Not specified'}
- Preferred Cuisine: ${preferences?.cuisine || 'Any'}
- Meal Type: ${preferences?.mealType || 'Any'}
- Cooking Time Available: ${preferences?.cookingTime || 'Any'}

Health Considerations:
- Has Diabetes: ${restrictions?.has_diabetes ? 'Yes - prioritize low glycemic index foods' : 'No'}
- Has Heart Condition: ${restrictions?.has_heart_condition ? 'Yes - prioritize heart-healthy, low sodium options' : 'No'}
- Has Hypertension: ${restrictions?.has_hypertension ? 'Yes - prioritize low sodium options' : 'No'}
- Has Kidney Disease: ${restrictions?.has_kidney_disease ? 'Yes - monitor protein and potassium intake' : 'No'}
- Dietary Restrictions: ${restrictions?.dietary_restrictions || 'None'}
- Allergies: ${restrictions?.allergies || 'None'}

Please provide 3 healthy recipe recommendations. For each recipe include:
1. Recipe name
2. Brief description
3. Key ingredients (with approximate amounts)
4. Nutritional highlights (calories, protein, carbs, fat, sodium)
5. Health benefits specific to the user's conditions
6. Any warnings or modifications needed based on health conditions
7. Estimated prep and cooking time
8. Difficulty level (Easy/Medium/Hard)

Format each recipe clearly with headers and bullet points.`;

  return callGeminiAPI(prompt);
}

export default {
  generateHealthAdvice,
  analyzeDietPlan,
  analyzeLabReports,
  chatWithAIDoctor,
  generateRecipeRecommendations,
};
