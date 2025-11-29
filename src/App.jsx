// src/App.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";

import Login from "./components/Auth/Login";
import Dashboard from "./components/Dashboard/Dashboard";
import Home from "./components/Dashboard/Home";
import RecipeRecommendation from "./components/Modules/RecipeRecommendation";
import DietPlan from "./components/Modules/DietPlan";
import ProgressTracker from "./components/Modules/ProgressTracker";
import LabReports from "./components/Modules/LabReports";
import AIDoctor from "./components/Modules/AIDoctor";
import ProfileSetup from "./components/Profile/ProfileSetup";
import ProfileView from "./components/Profile/ProfileView";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public route */}
          <Route path="/" element={<Login />} />

          {/* Dashboard with Sidebar and nested routes */}
          <Route path="/dashboard" element={<Dashboard />}>
            <Route index element={<Home />} /> {/* /dashboard */}
            <Route path="home" element={<Home />} /> {/* /dashboard/home */}
            <Route path="recipes" element={<RecipeRecommendation />} />
            <Route path="diet" element={<DietPlan />} />
            <Route path="progress" element={<ProgressTracker />} />
            <Route path="labs" element={<LabReports />} />
            <Route path="chat" element={<AIDoctor />} />
            <Route path="profile" element={<ProfileSetup />} />
            <Route path="profilesetup" element={<ProfileSetup />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
