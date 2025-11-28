import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Home from './Home';
import RecipeRecommendation from '../Modules/RecipeRecommendation';
import DietPlan from '../Modules/DietPlan';
import ProgressTracker from '../Modules/ProgressTracker';
import LabReports from '../Modules/LabReports';
import AIDoctor from '../Modules/AIDoctor';
import ProfileView from '../Profile/ProfileView';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import ProfileSetup from '../Profile/ProfileSetup';

export default function Dashboard() {
  const { user } = useAuth();
  const [activeModule, setActiveModule] = useState('home');
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkProfile();
  }, [user]);

  const checkProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    setHasProfile(!!data);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-emerald-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!hasProfile) {
    return <ProfileSetup onComplete={() => setHasProfile(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-emerald-50 flex">
      <Sidebar activeModule={activeModule} onModuleChange={setActiveModule} />

      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          {activeModule === 'home' && <Home onModuleChange={setActiveModule} />}
          {activeModule === 'recipes' && <RecipeRecommendation />}
          {activeModule === 'diet' && <DietPlan />}
          {activeModule === 'progress' && <ProgressTracker />}
          {activeModule === 'labs' && <LabReports />}
          {activeModule === 'chat' && <AIDoctor />}
          {activeModule === 'profile' && <ProfileView />}
        </div>
      </div>
    </div>
  );
}
