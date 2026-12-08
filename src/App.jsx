import React, { useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/dashboard/DashboardLayout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage';
import UploadSalesPage from './pages/UploadSalesPage';
import DemandForecastPage from './pages/DemandForecastPage';
import SmartReorderPage from './pages/SmartReorderPage';
import SeasonalInsightsPage from './pages/SeasonalInsightsPage';
import ProfitInsightsPage from './pages/ProfitInsightsPage';
import AskStockWisePage from './pages/AskStockWisePage';
import SettingsPage from './pages/SettingsPage';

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
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTopOnRouteChange />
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
      </BrowserRouter>
    </AuthProvider>
  );
}
