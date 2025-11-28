import { useState, useEffect } from 'react';
import { TrendingUp, Plus, Calendar, AlertCircle, TrendingDown, Minus } from 'lucide-react';
import { supabase, WeightProgress } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export default function ProgressTracker() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<WeightProgress[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    weight: '',
    notes: '',
  });

  useEffect(() => {
    loadProgress();
  }, [user]);

  const loadProgress = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('weight_progress')
      .select('*')
      .eq('user_id', user.id)
      .order('recorded_at', { ascending: false });

    if (data) setProgress(data);
  };

  const addProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from('weight_progress').insert({
      user_id: user?.id,
      weight_kg: parseFloat(formData.weight),
      notes: formData.notes,
    });

    if (!error) {
      await loadProgress();
      setFormData({ weight: '', notes: '' });
      setShowForm(false);
    }

    setLoading(false);
  };

  const getProgressStatus = () => {
    if (progress.length < 2) return null;

    const latest = progress[0].weight_kg;
    const previous = progress[1].weight_kg;
    const diff = latest - previous;

    if (Math.abs(diff) < 0.5) {
      return {
        status: 'stable',
        icon: Minus,
        color: 'text-blue-600',
        bg: 'bg-blue-50',
        label: 'Stable',
        change: diff.toFixed(1),
      };
    } else if (diff > 0) {
      return {
        status: 'increasing',
        icon: TrendingUp,
        color: 'text-amber-600',
        bg: 'bg-amber-50',
        label: 'Increasing',
        change: `+${diff.toFixed(1)}`,
      };
    } else {
      return {
        status: 'decreasing',
        icon: TrendingDown,
        color: 'text-green-600',
        bg: 'bg-green-50',
        label: 'Decreasing',
        change: diff.toFixed(1),
      };
    }
  };

  const progressStatus = getProgressStatus();

  const getWeeklyAverage = () => {
    if (progress.length === 0) return 0;

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const weeklyData = progress.filter(
      (p) => new Date(p.recorded_at) >= oneWeekAgo
    );

    if (weeklyData.length === 0) return 0;

    const sum = weeklyData.reduce((acc, p) => acc + p.weight_kg, 0);
    return (sum / weeklyData.length).toFixed(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-3 rounded-2xl">
            <TrendingUp className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Progress Tracker</h1>
            <p className="text-gray-600">Monitor your weight and health journey</p>
          </div>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Entry
        </button>
      </div>

      {showForm && (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Log Weight</h3>

          <form onSubmit={addProgress} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg) *</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-cyan-500"
                  placeholder="How are you feeling?"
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
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Entry'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Current Weight</h3>
          <p className="text-3xl font-bold text-gray-800">
            {progress.length > 0 ? `${progress[0].weight_kg} kg` : 'N/A'}
          </p>
          {progress.length > 0 && (
            <p className="text-xs text-gray-500 mt-2">
              {new Date(progress[0].recorded_at).toLocaleDateString()}
            </p>
          )}
        </div>

        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Weekly Average</h3>
          <p className="text-3xl font-bold text-gray-800">{getWeeklyAverage()} kg</p>
          <p className="text-xs text-gray-500 mt-2">Last 7 days</p>
        </div>

        {progressStatus && (
          <div className={`${progressStatus.bg} rounded-2xl p-6 border border-gray-200 shadow-sm`}>
            <div className="flex items-center gap-2 mb-2">
              <progressStatus.icon className={`w-5 h-5 ${progressStatus.color}`} />
              <h3 className={`text-sm font-medium ${progressStatus.color}`}>Trend</h3>
            </div>
            <p className={`text-3xl font-bold ${progressStatus.color}`}>{progressStatus.label}</p>
            <p className={`text-sm ${progressStatus.color} mt-2`}>{progressStatus.change} kg</p>
          </div>
        )}
      </div>

      {progress.length > 0 && (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Weight History</h3>

          <div className="space-y-4">
            {progress.map((entry, index) => {
              let changeFromPrevious = null;
              if (index < progress.length - 1) {
                const diff = entry.weight_kg - progress[index + 1].weight_kg;
                changeFromPrevious = diff;
              }

              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-white p-3 rounded-xl">
                      <Calendar className="w-5 h-5 text-cyan-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{entry.weight_kg} kg</p>
                      <p className="text-sm text-gray-600">
                        {new Date(entry.recorded_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                      {entry.notes && (
                        <p className="text-xs text-gray-500 mt-1">{entry.notes}</p>
                      )}
                    </div>
                  </div>

                  {changeFromPrevious !== null && (
                    <div
                      className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        changeFromPrevious > 0
                          ? 'bg-amber-100 text-amber-700'
                          : changeFromPrevious < 0
                          ? 'bg-green-100 text-green-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {changeFromPrevious > 0 ? '+' : ''}
                      {changeFromPrevious.toFixed(1)} kg
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {progress.length === 0 && !showForm && (
        <div className="text-center py-12">
          <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No progress entries yet. Start tracking your weight!</p>
        </div>
      )}

      {progress.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-medium mb-1">Progress Tips</p>
              <ul className="space-y-1 text-blue-800">
                <li>• Weigh yourself at the same time each day for consistency</li>
                <li>• Focus on trends over time, not daily fluctuations</li>
                <li>• Combine weight tracking with measurements for better insights</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
