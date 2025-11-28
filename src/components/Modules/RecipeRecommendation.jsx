import { useState, useEffect } from 'react';
import { UtensilsCrossed, Search, AlertCircle, Heart, Flame, Clock, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useGemini } from '../../hooks/useGemini';

export default function RecipeRecommendation() {
  const { user } = useAuth();
  const { getRecipes, loading: aiLoading, error: aiError } = useGemini();
  const [profile, setProfile] = useState(null);
  const [ingredients, setIngredients] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState(null);

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) setProfile(data);
  };

  const generateRecipes = async () => {
    if (!ingredients.trim()) return;

    setLoading(true);
    const ingredientList = ingredients.split(',').map(i => i.trim());

    // Get AI recommendations
    const preferences = {
      ingredients: ingredients,
      mealType: 'Any',
    };

    const restrictions = {
      has_diabetes: profile?.has_diabetes,
      has_heart_condition: profile?.has_heart_condition,
      has_hypertension: profile?.has_hypertension,
      has_kidney_disease: profile?.has_kidney_disease,
      dietary_restrictions: profile?.dietary_restrictions,
      allergies: profile?.allergies,
    };

    const aiResult = await getRecipes(preferences, restrictions);
    if (aiResult) {
      setAiRecommendations(aiResult);
    }

    // Generate mock recipes as fallback/supplement
    const mockRecipes = [
      {
        id: '1',
        name: 'Grilled Chicken Salad',
        ingredients: ['chicken breast', 'lettuce', 'tomatoes', 'olive oil', 'lemon'],
        nutrition: { calories: 320, protein: 35, carbs: 12, fat: 15, sodium: 280 },
        tags: profile?.has_diabetes ? ['diabetic-friendly', 'low-carb'] : ['low-carb'],
        warnings: profile?.has_hypertension ? [] : [],
        prepTime: 20,
        difficulty: 'Easy',
      },
      {
        id: '2',
        name: 'Salmon with Vegetables',
        ingredients: ['salmon', 'broccoli', 'carrots', 'garlic', 'herbs'],
        nutrition: { calories: 380, protein: 32, carbs: 18, fat: 22, sodium: 320 },
        tags: ['heart-healthy', 'omega-3-rich'],
        warnings: profile?.has_heart_condition ? [] : [],
        prepTime: 25,
        difficulty: 'Medium',
      },
      {
        id: '3',
        name: 'Quinoa Buddha Bowl',
        ingredients: ['quinoa', 'chickpeas', 'avocado', 'spinach', 'tahini'],
        nutrition: { calories: 420, protein: 18, carbs: 52, fat: 16, sodium: 240 },
        tags: ['vegetarian', 'high-fiber', 'low-sodium'],
        warnings: [],
        prepTime: 30,
        difficulty: 'Easy',
      },
    ];

    const enhancedRecipes = mockRecipes.map(recipe => {
      const warnings = [];

      if (profile?.has_hypertension && recipe.nutrition.sodium > 300) {
        warnings.push('High sodium - monitor portion size');
      }

      if (profile?.has_diabetes && recipe.nutrition.carbs > 45) {
        warnings.push('Higher carb content - adjust insulin accordingly');
      }

      if (profile?.has_heart_condition && recipe.nutrition.fat > 20) {
        warnings.push('Monitor fat intake with heart conditions');
      }

      return { ...recipe, warnings };
    });

    await supabase.from('recipe_searches').insert({
      user_id: user?.id,
      ingredients: ingredientList,
      results: enhancedRecipes,
      ai_recommendations: aiResult,
    });

    setRecipes(enhancedRecipes);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-3 rounded-2xl">
          <UtensilsCrossed className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
            Recipe Recommendations
            <Sparkles className="w-6 h-6 text-emerald-500" />
          </h1>
          <p className="text-gray-600">AI-powered personalized recipes based on your health profile</p>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Enter Available Ingredients (comma-separated)
        </label>

        {aiError && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            {aiError}
          </div>
        )}

        <div className="flex gap-3">
          <input
            type="text"
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
            placeholder="e.g., chicken, tomatoes, lettuce, olive oil"
            className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <button
            onClick={generateRecipes}
            disabled={loading || aiLoading}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            <Search className="w-5 h-5" />
            {loading || aiLoading ? 'Searching...' : 'Find Recipes'}
          </button>
        </div>
      </div>

      {profile && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
          <p className="text-sm text-blue-900">
            <strong>Health Profile Active:</strong> Recommendations tailored for{' '}
            {[
              profile.has_diabetes && 'diabetes',
              profile.has_heart_condition && 'heart health',
              profile.has_hypertension && 'hypertension',
              profile.has_kidney_disease && 'kidney health',
            ]
              .filter(Boolean)
              .join(', ') || 'general wellness'}
          </p>
        </div>
      )}

      {aiRecommendations && (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-emerald-500" />
            AI-Powered Recipe Recommendations
          </h3>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <div className="text-emerald-900 whitespace-pre-line text-sm">
              {aiRecommendations}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recipes.map((recipe) => (
          <div
            key={recipe.id}
            className="bg-white/80 backdrop-blur-lg rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-lg transition-all"
          >
            <div className="h-40 bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              <UtensilsCrossed className="w-16 h-16 text-white/80" />
            </div>

            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-2">{recipe.name}</h3>

              <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {recipe.prepTime} min
                </span>
                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-medium">
                  {recipe.difficulty}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span className="text-gray-700">{recipe.nutrition.calories} cal</span>
                </div>
                <div className="text-gray-700">Protein: {recipe.nutrition.protein}g</div>
                <div className="text-gray-700">Carbs: {recipe.nutrition.carbs}g</div>
                <div className="text-gray-700">Sodium: {recipe.nutrition.sodium}mg</div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {recipe.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-teal-50 text-teal-700 rounded-lg text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {recipe.warnings.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-amber-800 space-y-1">
                      {recipe.warnings.map((warning, idx) => (
                        <p key={idx}>• {warning}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {recipes.length === 0 && !loading && !aiLoading && (
        <div className="text-center py-12">
          <UtensilsCrossed className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Enter ingredients to get AI-powered personalized recipe recommendations</p>
        </div>
      )}
    </div>
  );
}
