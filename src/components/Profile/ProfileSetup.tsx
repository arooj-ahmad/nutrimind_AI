import { useState } from 'react';
import { User, Heart, Activity, AlertCircle } from 'lucide-react';
import { supabase, UserProfile } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface ProfileSetupProps {
  onComplete: () => void;
}

export default function ProfileSetup({ onComplete }: ProfileSetupProps) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: user?.email || '',
    age: '',
    gender: '',
    weight_kg: '',
    height_cm: '',
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    has_diabetes: false,
    diabetes_type: '',
    has_heart_condition: false,
    heart_condition_details: '',
    has_hypertension: false,
    has_kidney_disease: false,
    allergies: '',
    current_medications: '',
    dietary_restrictions: '',
    activity_level: 'moderate',
    medical_history: '',
  });

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const profileData: any = {
        id: user?.id,
        full_name: formData.full_name,
        email: formData.email,
        age: formData.age ? parseInt(formData.age) : null,
        gender: formData.gender,
        weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
        height_cm: formData.height_cm ? parseFloat(formData.height_cm) : null,
        blood_pressure_systolic: formData.blood_pressure_systolic ? parseInt(formData.blood_pressure_systolic) : null,
        blood_pressure_diastolic: formData.blood_pressure_diastolic ? parseInt(formData.blood_pressure_diastolic) : null,
        has_diabetes: formData.has_diabetes,
        diabetes_type: formData.diabetes_type,
        has_heart_condition: formData.has_heart_condition,
        heart_condition_details: formData.heart_condition_details,
        has_hypertension: formData.has_hypertension,
        has_kidney_disease: formData.has_kidney_disease,
        allergies: formData.allergies,
        current_medications: formData.current_medications,
        dietary_restrictions: formData.dietary_restrictions,
        activity_level: formData.activity_level,
        medical_history: formData.medical_history,
      };

      const { error } = await supabase
        .from('user_profiles')
        .upsert(profileData);

      if (error) throw error;

      onComplete();
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-emerald-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-gradient-to-br from-teal-500 to-blue-600 p-3 rounded-2xl">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-800">Complete Your Profile</h2>
              <p className="text-gray-600">Help us personalize your healthcare experience</p>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex gap-2">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`flex-1 h-2 rounded-full transition-all ${
                    s <= step ? 'bg-gradient-to-r from-teal-500 to-blue-600' : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-2">Step {step} of 3</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <User className="w-5 h-5 text-teal-600" />
                  Basic Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={formData.full_name}
                      onChange={(e) => updateField('full_name', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Age *</label>
                    <input
                      type="number"
                      value={formData.age}
                      onChange={(e) => updateField('age', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => updateField('gender', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg) *</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.weight_kg}
                      onChange={(e) => updateField('weight_kg', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm) *</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.height_cm}
                      onChange={(e) => updateField('height_cm', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Activity Level *</label>
                    <select
                      value={formData.activity_level}
                      onChange={(e) => updateField('activity_level', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      required
                    >
                      <option value="sedentary">Sedentary</option>
                      <option value="light">Light</option>
                      <option value="moderate">Moderate</option>
                      <option value="active">Active</option>
                      <option value="very_active">Very Active</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-red-500" />
                  Medical Conditions
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-teal-50 rounded-xl">
                    <input
                      type="checkbox"
                      checked={formData.has_diabetes}
                      onChange={(e) => updateField('has_diabetes', e.target.checked)}
                      className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
                    />
                    <label className="font-medium text-gray-700">Diabetes</label>
                  </div>

                  {formData.has_diabetes && (
                    <div className="ml-8">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Diabetes Type</label>
                      <select
                        value={formData.diabetes_type}
                        onChange={(e) => updateField('diabetes_type', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
                      >
                        <option value="">Select type</option>
                        <option value="type1">Type 1</option>
                        <option value="type2">Type 2</option>
                        <option value="gestational">Gestational</option>
                      </select>
                    </div>
                  )}

                  <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl">
                    <input
                      type="checkbox"
                      checked={formData.has_heart_condition}
                      onChange={(e) => updateField('has_heart_condition', e.target.checked)}
                      className="w-5 h-5 text-red-600 rounded focus:ring-red-500"
                    />
                    <label className="font-medium text-gray-700">Heart Condition</label>
                  </div>

                  {formData.has_heart_condition && (
                    <div className="ml-8">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Details</label>
                      <input
                        type="text"
                        value={formData.heart_condition_details}
                        onChange={(e) => updateField('heart_condition_details', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
                        placeholder="e.g., Coronary artery disease"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
                    <input
                      type="checkbox"
                      checked={formData.has_hypertension}
                      onChange={(e) => updateField('has_hypertension', e.target.checked)}
                      className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <label className="font-medium text-gray-700">Hypertension (High Blood Pressure)</label>
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-xl">
                    <input
                      type="checkbox"
                      checked={formData.has_kidney_disease}
                      onChange={(e) => updateField('has_kidney_disease', e.target.checked)}
                      className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                    />
                    <label className="font-medium text-gray-700">Kidney Disease</label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Systolic BP (mmHg)</label>
                    <input
                      type="number"
                      value={formData.blood_pressure_systolic}
                      onChange={(e) => updateField('blood_pressure_systolic', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
                      placeholder="120"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Diastolic BP (mmHg)</label>
                    <input
                      type="number"
                      value={formData.blood_pressure_diastolic}
                      onChange={(e) => updateField('blood_pressure_diastolic', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
                      placeholder="80"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                  Additional Information
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Allergies</label>
                  <textarea
                    value={formData.allergies}
                    onChange={(e) => updateField('allergies', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 h-24"
                    placeholder="List any food or medication allergies"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Medications</label>
                  <textarea
                    value={formData.current_medications}
                    onChange={(e) => updateField('current_medications', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 h-24"
                    placeholder="List all medications you're currently taking"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Dietary Restrictions</label>
                  <textarea
                    value={formData.dietary_restrictions}
                    onChange={(e) => updateField('dietary_restrictions', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 h-24"
                    placeholder="e.g., Vegetarian, gluten-free, lactose intolerant"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Medical History</label>
                  <textarea
                    value={formData.medical_history}
                    onChange={(e) => updateField('medical_history', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 h-32"
                    placeholder="Any relevant medical history, surgeries, or conditions"
                  />
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-6 border-t">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition-all"
                >
                  Previous
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  className="flex-1 bg-gradient-to-r from-teal-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-teal-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Complete Profile'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
