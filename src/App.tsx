import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';

// Pages
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AiEventPlannerPage } from './pages/AiEventPlannerPage';
import { ThemeStudioPage } from './pages/ThemeStudioPage';
import { InvitationMakerPage } from './pages/InvitationMakerPage';
import { NovaChatPage } from './pages/NovaChatPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { EventBudgetPage } from './pages/EventBudgetPage';
import { EventGuestsPage } from './pages/EventGuestsPage';
import { EventTasksPage } from './pages/EventTasksPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { PublicRsvpPage } from './pages/PublicRsvpPage';

// 4 New Advanced AI Modules + Local Vendor Finder
import { AiDecorationStudioPage } from './pages/AiDecorationStudioPage';
import { SeatingPlannerPage } from './pages/SeatingPlannerPage';
import { CateringPlannerPage } from './pages/CateringPlannerPage';
import { EventRiskPredictorPage } from './pages/EventRiskPredictorPage';
import { LocalVendorFinderPage } from './pages/LocalVendorFinderPage';

// Standard App Shell for Authenticated Pages
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text pt-20">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Landing Page & Public RSVP */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/rsvp/:eventId" element={<PublicRsvpPage />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <DashboardPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/planner"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AiEventPlannerPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/studio"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <ThemeStudioPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/invitations"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <InvitationMakerPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/nova"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <NovaChatPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <ProfilePage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <SettingsPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* 4 New Advanced AI Modules */}
          <Route
            path="/decor-studio"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <AiDecorationStudioPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/seating-planner"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <SeatingPlannerPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/catering-planner"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <CateringPlannerPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/risk-predictor"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <EventRiskPredictorPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* AI Local Vendor Finder */}
          <Route
            path="/vendor-finder"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <LocalVendorFinderPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Event-Scoped Routes */}
          <Route
            path="/events/:eventId"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <EventDetailsPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/events/:eventId/budget"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <EventBudgetPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/events/:eventId/guests"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <EventGuestsPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/events/:eventId/tasks"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <EventTasksPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/events/:eventId/seating"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <SeatingPlannerPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/events/:eventId/catering"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <CateringPlannerPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/events/:eventId/risks"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <EventRiskPredictorPage />
                </AppLayout>
              </ProtectedRoute>
            }
          />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
