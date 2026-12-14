import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { PlatformDataProvider } from './context/PlatformDataContext';
import { ToastProvider } from './context/ToastContext';
import { DashboardLayout } from './components/DashboardLayout';
import { LandingPage } from './pages/LandingPage';
import { DocumentationPage } from './pages/DocumentationPage';
import { OverviewPage } from './pages/OverviewPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { FraudDetectionPage } from './pages/FraudDetectionPage';
import { FraudAlertsPage } from './pages/FraudAlertsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ModelPerformancePage } from './pages/ModelPerformancePage';
import { InvestigationsPage } from './pages/InvestigationsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AuthProvider>
            <PlatformDataProvider>
              <BrowserRouter>
                <Routes>
                  {/* Public Marketing & Documentation Experience */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/documentation" element={<DocumentationPage />} />

                  {/* Authentication Routes */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                  {/* Authenticated Fraud Detection Workspace */}
                  <Route element={<DashboardLayout />}>
                    <Route path="/dashboard" element={<OverviewPage />} />
                    <Route path="/transactions" element={<TransactionsPage />} />
                    <Route path="/fraud-detection" element={<FraudDetectionPage />} />
                    <Route path="/fraud-alerts" element={<FraudAlertsPage />} />
                    <Route path="/analytics" element={<AnalyticsPage />} />
                    <Route path="/model-performance" element={<ModelPerformancePage />} />
                    <Route path="/investigations" element={<InvestigationsPage />} />
                    <Route path="/audit-logs" element={<AuditLogsPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </BrowserRouter>
            </PlatformDataProvider>
          </AuthProvider>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
