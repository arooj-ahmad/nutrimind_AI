// src/components/Dashboard/Sidebar.jsx
import { Home, UtensilsCrossed, Calendar, TrendingUp, FileText, MessageCircle, User, LogOut } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Sidebar() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { path: 'home', icon: Home, label: 'Dashboard' },
    { path: 'recipes', icon: UtensilsCrossed, label: 'Recipes' },
    { path: 'diet', icon: Calendar, label: 'Diet Plans' },
    { path: 'progress', icon: TrendingUp, label: 'Progress' },
    { path: 'labs', icon: FileText, label: 'Lab Reports' },
    { path: 'chat', icon: MessageCircle, label: 'AI Doctor' },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="w-64 bg-white/80 backdrop-blur-lg border-r border-gray-200 flex flex-col h-screen">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-teal-500 to-blue-600 p-2 rounded-xl">
            <Home className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">HealthCare AI</h1>
            <p className="text-xs text-gray-600">Medical Platform</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={`/dashboard/${item.path}`}
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-teal-500 to-blue-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-gray-100'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 space-y-2">
        <NavLink
          to="/dashboard/profile"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              isActive
                ? 'bg-gradient-to-r from-teal-500 to-blue-600 text-white shadow-lg'
                : 'text-gray-700 hover:bg-gray-100'
            }`
          }
        >
          <User className="w-5 h-5" />
          <span className="font-medium">Profile</span>
        </NavLink>

        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );
}
