import { useState, useEffect } from 'react';
import { User, Edit2, Save, X } from 'lucide-react';
import { supabase, UserProfile } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export default function ProfileView() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    age: '',
    gender: '',
    weight_kg: '',
    height_cm: '',
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    activity_level: '',
    allergies: '',
    current_medications: '',
    dietary_restrictions: '',
    medical_history: '',
  });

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

    if (data) {
      setProfile(data);
      setFormData({
        full_name: data.full_name || '',
        age: data.age?.toString() || '',
        gender: data.gender || '',
        weight_kg: data.weight_kg?.toString() || '',
        height_cm: data.height_cm?.toString() || '',
        blood_pressure_systolic: data.blood_pressure_systolic?.toString() || '',
        blood_pressure_diastolic: data.blood_pressure_diastolic?.toString() || '',
        activity_level: data.activity_level || '',
        allergies: data.allergies || '',
        current_medications: data.current_medications || '',
        dietary_restrictions: data.dietary_restrictions || '',
        medical_history: data.medical_history || '',
      });
    }
  };

  const handleSave = async () => {
    setLoading(true);

    const updates = {
      id: user?.id,
      full_name: formData.full_name,
      age: formData.age ? parseInt(formData.age) : null,
      gender: formData.gender,
      weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
      height_cm: formData.height_cm ? parseFloat(formData.height_cm) : null,
      blood_pressure_systolic: formData.blood_pressure_systolic ? parseInt(formData.blood_pressure_systolic) : null,
      blood_pressure_diastolic: formData.blood_pressure_diastolic ? parseInt(formData.blood_pressure_diastolic) : null,
      activity_level: formData.activity_level,
      allergies: formData.allergies,
      current_medications: formData.current_medications,
      dietary_restrictions: formData.dietary_restrictions,
      medical_history: formData.medical_history,
      updated_at: new Date().toISOString(),
    };

    await supabase.from('user_profiles').upsert(updates);

    await loadProfile();
    setEditing(false);
    setLoading(false);
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-teal-500 to-blue-600 p-3 rounded-2xl">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
            <p className="text-gray-600">Manage your health information</p>
          </div>
        </div>

        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="px-6 py-3 bg-gradient-to-r from-teal-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all flex items-center gap-2"
          >
            <Edit2 className="w-5 h-5" />
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={() => setEditing(false)}
              className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 flex items-center gap-2"
            >
              <X className="w-5 h-5" />
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-teal-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 flex items-center gap-2"
            >
              <Save className="w-5 h-5" />
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>

      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Personal Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            {editing ? (
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
              />
            ) : (
              <p className="text-gray-800 py-3">{profile.full_name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <p className="text-gray-800 py-3">{profile.email}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
            {editing ? (
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
              />
            ) : (
              <p className="text-gray-800 py-3">{profile.age || 'Not set'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
            {editing ? (
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            ) : (
              <p className="text-gray-800 py-3 capitalize">{profile.gender || 'Not set'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
            {editing ? (
              <input
                type="number"
                step="0.1"
                value={formData.weight_kg}
                onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
              />
            ) : (
              <p className="text-gray-800 py-3">{profile.weight_kg || 'Not set'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
            {editing ? (
              <input
                type="number"
                step="0.1"
                value={formData.height_cm}
                onChange={(e) => setFormData({ ...formData, height_cm: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
              />
            ) : (
              <p className="text-gray-800 py-3">{profile.height_cm || 'Not set'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Activity Level</label>
            {editing ? (
              <select
                value={formData.activity_level}
                onChange={(e) => setFormData({ ...formData, activity_level: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
              >
                <option value="sedentary">Sedentary</option>
                <option value="light">Light</option>
                <option value="moderate">Moderate</option>
                <option value="active">Active</option>
                <option value="very_active">Very Active</option>
              </select>
            ) : (
              <p className="text-gray-800 py-3 capitalize">{profile.activity_level?.replace('_', ' ')}</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Medical Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Blood Pressure (Systolic)</label>
            {editing ? (
              <input
                type="number"
                value={formData.blood_pressure_systolic}
                onChange={(e) => setFormData({ ...formData, blood_pressure_systolic: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
              />
            ) : (
              <p className="text-gray-800 py-3">{profile.blood_pressure_systolic || 'Not set'} mmHg</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Blood Pressure (Diastolic)</label>
            {editing ? (
              <input
                type="number"
                value={formData.blood_pressure_diastolic}
                onChange={(e) => setFormData({ ...formData, blood_pressure_diastolic: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500"
              />
            ) : (
              <p className="text-gray-800 py-3">{profile.blood_pressure_diastolic || 'Not set'} mmHg</p>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Allergies</label>
            {editing ? (
              <textarea
                value={formData.allergies}
                onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 h-24"
              />
            ) : (
              <p className="text-gray-800 py-3">{profile.allergies || 'None listed'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Current Medications</label>
            {editing ? (
              <textarea
                value={formData.current_medications}
                onChange={(e) => setFormData({ ...formData, current_medications: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 h-24"
              />
            ) : (
              <p className="text-gray-800 py-3">{profile.current_medications || 'None listed'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Dietary Restrictions</label>
            {editing ? (
              <textarea
                value={formData.dietary_restrictions}
                onChange={(e) => setFormData({ ...formData, dietary_restrictions: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 h-24"
              />
            ) : (
              <p className="text-gray-800 py-3">{profile.dietary_restrictions || 'None listed'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Medical History</label>
            {editing ? (
              <textarea
                value={formData.medical_history}
                onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 h-32"
              />
            ) : (
              <p className="text-gray-800 py-3">{profile.medical_history || 'None listed'}</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
        <h3 className="text-xl font-bold text-gray-800 mb-6">Health Conditions</h3>

        <div className="space-y-3">
          <div className={`p-4 rounded-xl ${profile.has_diabetes ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50'}`}>
            <p className="font-medium text-gray-800">
              Diabetes: {profile.has_diabetes ? `Yes (${profile.diabetes_type})` : 'No'}
            </p>
          </div>

          <div className={`p-4 rounded-xl ${profile.has_heart_condition ? 'bg-red-50 border border-red-200' : 'bg-gray-50'}`}>
            <p className="font-medium text-gray-800">
              Heart Condition: {profile.has_heart_condition ? `Yes - ${profile.heart_condition_details}` : 'No'}
            </p>
          </div>

          <div className={`p-4 rounded-xl ${profile.has_hypertension ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'}`}>
            <p className="font-medium text-gray-800">
              Hypertension: {profile.has_hypertension ? 'Yes' : 'No'}
            </p>
          </div>

          <div className={`p-4 rounded-xl ${profile.has_kidney_disease ? 'bg-emerald-50 border border-emerald-200' : 'bg-gray-50'}`}>
            <p className="font-medium text-gray-800">
              Kidney Disease: {profile.has_kidney_disease ? 'Yes' : 'No'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
