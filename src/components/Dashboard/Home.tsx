import { useEffect, useState } from 'react';
import { Activity, Heart, TrendingUp, Calendar, Shield, Sparkles } from 'lucide-react';
import { supabase, UserProfile } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface HomeProps {
  onModuleChange: (module: string) => void;
}

export default function Home({ onModuleChange }: HomeProps) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bmi, setBmi] = useState<number | null>(null);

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
      if (data.weight_kg && data.height_cm) {
        const heightM = data.height_cm / 100;
        const calculatedBmi = data.weight_kg / (heightM * heightM);
        setBmi(calculatedBmi);
      }
    }
  };

  const getBmiCategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-600', bg: 'bg-blue-50' };
    if (bmi < 25) return { label: 'Normal', color: 'text-green-600', bg: 'bg-green-50' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-amber-600', bg: 'bg-amber-50' };
    return { label: 'Obese', color: 'text-red-600', bg: 'bg-red-50' };
  };

  const quickActions = [
    {
      id: 'recipes',
      title: 'Recipe Recommendations',
      description: 'Find healthy recipes based on your profile',
      icon: Activity,
      color: 'from-emerald-500 to-teal-600',
      bgColor: 'bg-emerald-50',
    },
    {
      id: 'diet',
      title: 'Diet Plans',
      description: 'Get personalized meal plans',
      icon: Calendar,
      color: 'from-blue-500 to-cyan-600',
      bgColor: 'bg-blue-50',
    },
    {
      id: 'progress',
      title: 'Track Progress',
      description: 'Monitor your health journey',
      icon: TrendingUp,
      color: 'from-cyan-500 to-blue-600',
      bgColor: 'bg-cyan-50',
    },
    {
      id: 'chat',
      title: 'AI Doctor',
      description: 'Ask health questions',
      icon: Sparkles,
      color: 'from-violet-500 to-purple-600',
      bgColor: 'bg-violet-50',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-800">
            Welcome back, {profile?.full_name || 'User'}
          </h1>
          <p className="text-gray-600 mt-2">Here's your health overview</p>
        </div>
        <div className="bg-gradient-to-br from-teal-500 to-blue-600 p-4 rounded-2xl shadow-lg">
          <Shield className="w-8 h-8 text-white" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-700">Current Weight</h3>
            <Activity className="w-5 h-5 text-teal-600" />
          </div>
          <p className="text-3xl font-bold text-gray-800">
            {profile?.weight_kg ? `${profile.weight_kg} kg` : 'N/A'}
          </p>
          <p className="text-sm text-gray-600 mt-2">Height: {profile?.height_cm ? `${profile.height_cm} cm` : 'N/A'}</p>
        </div>

        {bmi && (
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-700">BMI</h3>
              <Heart className="w-5 h-5 text-red-500" />
            </div>
            <p className="text-3xl font-bold text-gray-800">{bmi.toFixed(1)}</p>
            <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${getBmiCategory(bmi).bg} ${getBmiCategory(bmi).color}`}>
              {getBmiCategory(bmi).label}
            </div>
          </div>
        )}

        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-700">Blood Pressure</h3>
            <Heart className="w-5 h-5 text-red-500" />
          </div>
          {profile?.blood_pressure_systolic && profile?.blood_pressure_diastolic ? (
            <>
              <p className="text-3xl font-bold text-gray-800">
                {profile.blood_pressure_systolic}/{profile.blood_pressure_diastolic}
              </p>
              <p className="text-sm text-gray-600 mt-2">mmHg</p>
            </>
          ) : (
            <p className="text-xl text-gray-500">No data</p>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => onModuleChange(action.id)}
                className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-lg transform hover:-translate-y-1 transition-all text-left group"
              >
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${action.color} mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{action.title}</h3>
                <p className="text-gray-600">{action.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {(profile?.has_diabetes || profile?.has_heart_condition || profile?.has_hypertension) && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-amber-900 mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Health Alerts
          </h3>
          <div className="space-y-2">
            {profile.has_diabetes && (
              <p className="text-amber-800">• Monitor your blood sugar levels regularly</p>
            )}
            {profile.has_heart_condition && (
              <p className="text-amber-800">• Follow heart-healthy dietary recommendations</p>
            )}
            {profile.has_hypertension && (
              <p className="text-amber-800">• Keep track of your blood pressure readings</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
