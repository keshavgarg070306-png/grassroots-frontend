import React, { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import ProtectedRoute from "./components/ProtectedRoute";
import PageTransition from "./components/PageTransition";
import BackgroundEffect from "./components/BackgroundEffect";
import ErrorBoundary from "./components/ErrorBoundary";
import { NotificationProvider } from "./context/NotificationContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Toaster } from "./components/ui";
import { Skeleton } from "./components/ui";

// Code-split routes with React.lazy
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const OAuth2Redirect = lazy(() => import("./pages/OAuth2Redirect"));
const AthleteDashboard = lazy(() => import("./pages/AthleteDashboard"));
const AthleteProfile = lazy(() => import("./pages/AthleteProfile"));
const ScoutNetwork = lazy(() => import("./pages/ScoutNetwork"));
const Settings = lazy(() => import("./pages/Settings"));
const TalentFeed = lazy(() => import("./pages/TalentFeed"));
const ScoutDashboard = lazy(() => import("./pages/ScoutDashboard"));
const ScoutProfile = lazy(() => import("./pages/ScoutProfile"));
const Prospects = lazy(() => import("./pages/Prospects"));
const AthleteDetail = lazy(() => import("./pages/AthleteDetail"));
const RadarStats = lazy(() => import("./pages/RadarStats"));
const Messages = lazy(() => import("./pages/Messages"));

// DEV-ONLY: design system catalog — eliminated from production bundles
const DesignSystemCatalog = import.meta.env.DEV
  ? lazy(() => import("./pages/DesignSystemCatalog"))
  : null;

function RouteLoadingFallback() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--gr-bg)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
      }}
    >
      <div
        style={{
          width: "48px",
          height: "48px",
          borderRadius: "16px",
          background: "var(--gr-green-dim)",
          border: "1px solid var(--gr-border-glow)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            width: "16px",
            height: "16px",
            borderRadius: "50%",
            background: "var(--gr-green)",
            animation: "pulse 1.5s infinite",
          }}
        />
      </div>
      <div
        style={{
          fontSize: "0.75rem",
          fontFamily: "var(--font-heading, 'Saira Condensed', sans-serif)",
          fontWeight: 700,
          color: "var(--color-ink-muted, #8b92a5)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
        }}
      >
        Loading Grassroots Radar...
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <NotificationProvider>
          {/* Global toast provider — mounted once at root */}
          <Toaster />
          <BrowserRouter>
            <BackgroundEffect />
            <Suspense fallback={<RouteLoadingFallback />}>
              <AnimatePresence mode="wait">
                <Routes>
                  {/* Public */}
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/oauth2/redirect" element={<OAuth2Redirect />} />

                  {/* Athlete OS Ecosystem */}
                  <Route path="/athlete/dashboard" element={<ProtectedRoute role="ATHLETE"><PageTransition><AthleteDashboard /></PageTransition></ProtectedRoute>} />
                  <Route path="/athlete/profile" element={<ProtectedRoute role="ATHLETE"><PageTransition><AthleteProfile /></PageTransition></ProtectedRoute>} />
                  <Route path="/athlete/scout-network" element={<ProtectedRoute role="ATHLETE"><PageTransition><ScoutNetwork /></PageTransition></ProtectedRoute>} />
                  <Route path="/athlete/messages" element={<ProtectedRoute role="ATHLETE"><PageTransition><Messages /></PageTransition></ProtectedRoute>} />
                  <Route path="/athlete/settings" element={<ProtectedRoute role="ATHLETE"><PageTransition><Settings /></PageTransition></ProtectedRoute>} />
                  <Route path="/athlete/performance" element={<ProtectedRoute role="ATHLETE"><PageTransition><TalentFeed /></PageTransition></ProtectedRoute>} />
                  <Route path="/athlete/feed" element={<ProtectedRoute role="ATHLETE"><PageTransition><TalentFeed /></PageTransition></ProtectedRoute>} />
                  <Route path="/athlete/coach" element={<Navigate to="/athlete/feed" replace />} />

                  {/* Scout Operations Ecosystem */}
                  <Route path="/scout/dashboard" element={<ProtectedRoute role="SCOUT"><PageTransition><ScoutDashboard /></PageTransition></ProtectedRoute>} />
                  <Route path="/scout/feed" element={<ProtectedRoute role="SCOUT"><PageTransition><TalentFeed /></PageTransition></ProtectedRoute>} />
                  <Route path="/scout/prospects" element={<ProtectedRoute role="SCOUT"><PageTransition><Prospects /></PageTransition></ProtectedRoute>} />
                  <Route path="/scout/messages" element={<ProtectedRoute role="SCOUT"><PageTransition><Messages /></PageTransition></ProtectedRoute>} />
                  <Route path="/scout/athlete/:id" element={<ProtectedRoute role="SCOUT"><PageTransition><AthleteDetail /></PageTransition></ProtectedRoute>} />
                  <Route path="/scout/stats" element={<ProtectedRoute role="SCOUT"><PageTransition><RadarStats /></PageTransition></ProtectedRoute>} />
                  <Route path="/scout/profile" element={<ProtectedRoute role="SCOUT"><PageTransition><ScoutProfile /></PageTransition></ProtectedRoute>} />
                  <Route path="/scout/settings" element={<ProtectedRoute role="SCOUT"><PageTransition><Settings /></PageTransition></ProtectedRoute>} />

                  {/* Universal Messages Route */}
                  <Route path="/messages" element={<ProtectedRoute><PageTransition><Messages /></PageTransition></ProtectedRoute>} />

                  {/* DEV-ONLY: Visual Design System Catalog */}
                  {DesignSystemCatalog && (
                    <Route path="/design-system" element={<DesignSystemCatalog />} />
                  )}

                  {/* Catch-all */}
                  <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
              </AnimatePresence>
            </Suspense>
          </BrowserRouter>
        </NotificationProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
