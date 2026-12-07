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
import DashboardModulePage from './pages/DashboardModulePage';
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
            <Route
              path="reorder"
              element={
                <DashboardModulePage
                  title="Smart Reorder"
                  subtitle="See recommended restock quantities and reorder timing for low-stock items."
                  emptyTitle="No Reorder Suggestions Yet"
                  emptyDescription="Smart reorder recommendations will appear here once your inventory and demand data are connected."
                  actionLabel="Back to Analytics Dashboard"
                  actionTo="/dashboard"
                />
              }
            />
            <Route
              path="seasonal"
              element={
                <DashboardModulePage
                  title="Seasonal Insights"
                  subtitle="Track weekend, holiday, and seasonal demand shifts across categories."
                  emptyTitle="No Seasonal Patterns Loaded"
                  emptyDescription="Multi-week sales history is needed to highlight seasonal demand patterns for your store."
                  actionLabel="Back to Analytics Dashboard"
                  actionTo="/dashboard"
                />
              }
            />
            <Route
              path="profit"
              element={
                <DashboardModulePage
                  title="Profit Insights"
                  subtitle="Identify high-margin staples and slow-moving stock."
                  emptyTitle="No Profit Data Available"
                  emptyDescription="Cost and sales price columns from your store data will unlock margin and profit breakdowns here."
                  actionLabel="Back to Analytics Dashboard"
                  actionTo="/dashboard"
                />
              }
            />
            <Route
              path="ask"
              element={
                <DashboardModulePage
                  title="Ask StockWise"
                  subtitle="Ask questions about your store stock levels, demand trends, and reorder priorities."
                  badge="Upcoming Assistant"
                  emptyTitle="Ask StockWise Is Not Connected Yet"
                  emptyDescription="AI-assisted inventory Q&A will be enabled once your store data pipeline and backend are connected."
                  actionLabel="Back to Analytics Dashboard"
                  actionTo="/dashboard"
                />
              }
            />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route
            path="*"
            element={
              <PublicLayout />
            }
          >
            <Route path="*" element={<HomePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
