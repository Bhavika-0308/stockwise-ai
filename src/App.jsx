import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const DashboardLayout = lazy(() => import('./components/dashboard/DashboardLayout'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const InventoryPage = lazy(() => import('./pages/InventoryPage'));
const UploadSalesPage = lazy(() => import('./pages/UploadSalesPage'));
const DemandForecastPage = lazy(() => import('./pages/DemandForecastPage'));
const SmartReorderPage = lazy(() => import('./pages/SmartReorderPage'));
const SeasonalInsightsPage = lazy(() => import('./pages/SeasonalInsightsPage'));
const ProfitInsightsPage = lazy(() => import('./pages/ProfitInsightsPage'));
const AskStockWisePage = lazy(() => import('./pages/AskStockWisePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function RouteLoadingFallback() {
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <span className="spinner spinner-lg" aria-hidden="true" />
      <span>Loading view...</span>
    </div>
  );
}

function ScrollToTopOnRouteChange() {
  const { pathname, state } = useLocation();

  useEffect(() => {
    if (!state?.scrollTo) {
      window.scrollTo(0, 0);
    }
  }, [pathname, state]);

  return null;
}

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTopOnRouteChange />
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="*" element={<HomePage />} />
              </Route>

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="inventory" element={<InventoryPage />} />
                <Route path="upload" element={<UploadSalesPage />} />
                <Route path="forecast" element={<DemandForecastPage />} />
                <Route path="reorder" element={<SmartReorderPage />} />
                <Route path="seasonal" element={<SeasonalInsightsPage />} />
                <Route path="profit" element={<ProfitInsightsPage />} />
                <Route path="ask" element={<AskStockWisePage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
