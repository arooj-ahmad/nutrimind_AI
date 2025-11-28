import { useState, useEffect } from 'react';
import { Calendar, Target, Dumbbell, Plus, ChevronRight, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useGemini } from '../../hooks/useGemini';

export default function DietPlan() {
  const { user } = useAuth();
  const { getDietPlan, loading: aiLoading, error: aiError } = useGemini();
  const [showForm, setShowForm] = useState(false);
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [formData, setFormData] = useState({
    goal: 'weight_loss',
    duration: 7,
    currentWeight: '',
    targetWeight: '',
    workoutRoutine: '',
    activityLevel: 'moderate',
  });

  useEffect(() => {
    loadPlans();
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) {
      setProfile(data);
      setFormData((prev) => ({
        ...prev,
        currentWeight: data.weight_kg?.toString() || '',
        activityLevel: data.activity_level || 'moderate',
      }));
    }
  };

  const loadPlans = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('diet_plans')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) setPlans(data);
  };

  const generateAISuggestion = async () => {
    const dietaryGoals = {
      goal: formData.goal,
      currentWeight: formData.currentWeight,
      targetWeight: formData.targetWeight,
      duration: formData.duration,
      workoutRoutine: formData.workoutRoutine,
      activityLevel: formData.activityLevel,
    };

    const suggestion = await getDietPlan(profile, dietaryGoals);
    if (suggestion) {
      setAiSuggestion(suggestion);
    }
  };

  const generateDietPlan = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Generate meal plan data
    const days = [];
    const isWeightLoss = formData.goal === 'weight_loss';

    for (let i = 1; i <= formData.duration; i++) {
      const caloriesPerMeal = isWeightLoss ? 300 : 450;

      days.push({
        day: i,
        meals: {
          breakfast: {
            name: 'Healthy Breakfast',
            calories: caloriesPerMeal,
            items: [
              isWeightLoss ? 'Oatmeal with berries' : 'Whole grain toast with avocado',
              'Greek yogurt',
              isWeightLoss ? 'Green tea' : 'Banana smoothie',
            ],
          },
          lunch: {
            name: 'Balanced Lunch',
            calories: caloriesPerMeal + 100,
            items: [
              isWeightLoss ? 'Grilled chicken salad' : 'Chicken breast with quinoa',
              'Mixed vegetables',
              isWeightLoss ? 'Light vinaigrette' : 'Brown rice',
            ],
          },
          dinner: {
            name: 'Nutritious Dinner',
            calories: caloriesPerMeal,
            items: [
              'Baked salmon',
              'Steamed broccoli',
              isWeightLoss ? 'Sweet potato (small)' : 'Sweet potato (large)',
            ],
          },
          snacks: {
            name: 'Healthy Snacks',
            calories: isWeightLoss ? 150 : 250,
            items: [
              isWeightLoss ? 'Apple' : 'Nuts and dried fruits',
              isWeightLoss ? 'Carrots' : 'Protein bar',
            ],
          },
        },
      });
    }

    const planData = {
      user_id: user?.id,
      goal: formData.goal,
      duration_days: formData.duration,
      current_weight: parseFloat(formData.currentWeight),
      target_weight: parseFloat(formData.targetWeight),
      workout_routine: formData.workoutRoutine,
      activity_level: formData.activityLevel,
      plan_data: days,
      ai_suggestion: aiSuggestion,
    };

    const { data, error } = await supabase
      .from('diet_plans')
      .insert(planData)
      .select()
      .single();

    if (data) {
      setPlans([data, ...plans]);
      setSelectedPlan(data);
      setShowForm(false);
      setAiSuggestion(null);
    }

    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-3 rounded-2xl">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              Diet Plan Generator
              <Sparkles className="w-6 h-6 text-blue-500" />
            </h1>
            <p className="text-gray-600">Create AI-powered personalized meal plans for your goals</p>
          </div>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          New Plan
        </button>
      </div>

      {showForm && (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Create New Diet Plan</h3>

          {aiError && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
              {aiError}
            </div>
          )}

          <form onSubmit={generateDietPlan} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Goal *</label>
                <select
                  value={formData.goal}
                  onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="weight_loss">Weight Loss</option>
                  <option value="weight_gain">Weight Gain</option>
                  <option value="maintain">Maintain Weight</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration *</label>
                <select
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value={7}>7 Days</option>
                  <option value={15}>15 Days</option>
                  <option value={20}>20 Days</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Current Weight (kg) *</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.currentWeight}
                  onChange={(e) => setFormData({ ...formData, currentWeight: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target Weight (kg) *</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.targetWeight}
                  onChange={(e) => setFormData({ ...formData, targetWeight: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Activity Level *</label>
                <select
                  value={formData.activityLevel}
                  onChange={(e) => setFormData({ ...formData, activityLevel: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Light</option>
                  <option value="moderate">Moderate</option>
                  <option value="active">Active</option>
                  <option value="very_active">Very Active</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Workout Routine</label>
                <input
                  type="text"
                  value={formData.workoutRoutine}
                  onChange={(e) => setFormData({ ...formData, workoutRoutine: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 30 min cardio, 3x per week"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={generateAISuggestion}
                disabled={aiLoading || !formData.currentWeight || !formData.targetWeight}
                className="px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 flex items-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                {aiLoading ? 'Generating...' : 'Get AI Suggestions'}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50"
              >
                {loading ? 'Generating...' : 'Generate Plan'}
              </button>
            </div>
          </form>

          {aiSuggestion && (
            <div className="mt-6 p-4 bg-violet-50 border border-violet-200 rounded-xl">
              <h4 className="text-lg font-semibold text-violet-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                AI Nutritionist Suggestions
              </h4>
              <div className="text-violet-800 whitespace-pre-line text-sm">
                {aiSuggestion}
              </div>
            </div>
          )}
        </div>
      )}

      {plans.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              onClick={() => setSelectedPlan(plan)}
              className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-lg cursor-pointer transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 capitalize">
                    {plan.goal.replace('_', ' ')} Plan
                  </h3>
                  <p className="text-sm text-gray-600">{plan.duration_days} Days</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Target className="w-4 h-4 text-blue-500" />
                  <span>{plan.current_weight}kg → {plan.target_weight}kg</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Dumbbell className="w-4 h-4 text-cyan-500" />
                  <span className="capitalize">{plan.activity_level.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Created {new Date(plan.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedPlan && selectedPlan.plan_data && (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">
            {selectedPlan.duration_days}-Day Meal Plan
          </h3>

          {selectedPlan.ai_suggestion && (
            <div className="mb-6 p-4 bg-violet-50 border border-violet-200 rounded-xl">
              <h4 className="text-lg font-semibold text-violet-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                AI Nutritionist Suggestions
              </h4>
              <div className="text-violet-800 whitespace-pre-line text-sm">
                {selectedPlan.ai_suggestion}
              </div>
            </div>
          )}

          <div className="space-y-6">
            {selectedPlan.plan_data.map((day) => (
              <div key={day.day} className="border border-gray-200 rounded-xl p-6">
                <h4 className="text-lg font-bold text-gray-800 mb-4">Day {day.day}</h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(day.meals).map(([mealType, meal]) => (
                    <div key={mealType} className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-semibold text-gray-800 capitalize">{mealType}</h5>
                        <span className="text-sm font-medium text-blue-600">{meal.calories} cal</span>
                      </div>
                      <ul className="space-y-1">
                        {meal.items.map((item, idx) => (
                          <li key={idx} className="text-sm text-gray-700">• {item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {plans.length === 0 && !showForm && (
        <div className="text-center py-12">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No diet plans yet. Create your first one!</p>
        </div>
      )}
    </div>
  );
}
