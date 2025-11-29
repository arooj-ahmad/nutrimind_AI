import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Heart, TrendingUp, Calendar, Shield, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [bmi, setBmi] = useState(null);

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
        setBmi(data.weight_kg / (heightM * heightM));
      }
    }
  };

  const getBmiCategory = (bmi) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-600', bg: 'bg-blue-50' };
    if (bmi < 25) return { label: 'Normal', color: 'text-green-600', bg: 'bg-green-50' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-amber-600', bg: 'bg-amber-50' };
    return { label: 'Obese', color: 'text-red-600', bg: 'bg-red-50' };
  };

  const quickActions = [
    { id: 'recipes', title: 'Recipe Recommendations', description: 'Find healthy recipes based on your profile', icon: Activity, color: 'from-emerald-500 to-teal-600' },
    { id: 'diet', title: 'Diet Plans', description: 'Get personalized meal plans', icon: Calendar, color: 'from-blue-500 to-cyan-600' },
    { id: 'progress', title: 'Track Progress', description: 'Monitor your health journey', icon: TrendingUp, color: 'from-cyan-500 to-blue-600' },
    { id: 'chat', title: 'AI Doctor', description: 'Ask health questions', icon: Sparkles, color: 'from-violet-500 to-purple-600' },
  ];

  return (
    <div className="space-y-8">
      {/* ... other dashboard content ... */}

      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => navigate(`/dashboard/${action.id}`)} // Router navigation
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
    </div>
  );
}
