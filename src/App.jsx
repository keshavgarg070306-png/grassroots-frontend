import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login            from './pages/Login';
import Register         from './pages/Register';
import AthleteDashboard from './pages/AthleteDashboard';
import AthleteProfile   from './pages/AthleteProfile';
import ScoutNetwork     from './pages/ScoutNetwork';
import Settings         from './pages/Settings';
import AIAnalysis       from './pages/AIAnalysis';
import ScoutDashboard   from './pages/ScoutDashboard';
import Prospects        from './pages/Prospects';
import AthleteDetail    from './pages/AthleteDetail';
import RadarStats      from './pages/RadarStats';

import ProtectedRoute   from './components/ProtectedRoute';

import { AnimatePresence } from 'framer-motion';
import PageTransition from './components/PageTransition';
import BackgroundEffect from './components/BackgroundEffect';

export default function App() {
  return (
    <BrowserRouter>
      <BackgroundEffect />
      <AnimatePresence mode="wait">
        <Routes>
          {/* Public */}
          <Route path="/"         element={<Navigate to="/login" replace />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* --- Athlete OS Ecosystem --- */}
          <Route path="/athlete/dashboard"     element={<ProtectedRoute role="ATHLETE"><PageTransition><AthleteDashboard /></PageTransition></ProtectedRoute>} />
          <Route path="/athlete/profile"       element={<ProtectedRoute role="ATHLETE"><PageTransition><AthleteProfile /></PageTransition></ProtectedRoute>} />
          <Route path="/athlete/scout-network" element={<ProtectedRoute role="ATHLETE"><PageTransition><ScoutNetwork /></PageTransition></ProtectedRoute>} />
          <Route path="/athlete/settings"      element={<ProtectedRoute role="ATHLETE"><PageTransition><Settings /></PageTransition></ProtectedRoute>} />
          <Route path="/athlete/performance"   element={<ProtectedRoute role="ATHLETE"><PageTransition><AIAnalysis /></PageTransition></ProtectedRoute>} />

          {/* --- Scout Operations Ecosystem --- */}
          <Route path="/scout/dashboard"   element={<ProtectedRoute role="SCOUT"><PageTransition><ScoutDashboard /></PageTransition></ProtectedRoute>} />
          <Route path="/scout/prospects"   element={<ProtectedRoute role="SCOUT"><PageTransition><Prospects /></PageTransition></ProtectedRoute>} />
          <Route path="/scout/athlete/:id" element={<ProtectedRoute role="SCOUT"><PageTransition><AthleteDetail /></PageTransition></ProtectedRoute>} />
          <Route path="/scout/stats"       element={<ProtectedRoute role="SCOUT"><PageTransition><RadarStats /></PageTransition></ProtectedRoute>} />
          <Route path="/scout/settings"    element={<ProtectedRoute role="SCOUT"><PageTransition><Settings /></PageTransition></ProtectedRoute>} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  );
}
