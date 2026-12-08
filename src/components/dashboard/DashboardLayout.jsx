import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { StoreDataProvider } from '../../context/StoreDataContext';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);

  return (
    <StoreDataProvider>
      <div className="dash-shell">
        <a href="#dashboard-main" className="skip-to-content">
          Skip to main content
        </a>
        <Topbar onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
        <div className="dash-body">
          <div
            className="dash-sidebar-slot"
            onMouseEnter={() => setSidebarHovered(true)}
            onMouseLeave={() => setSidebarHovered(false)}
          >
            <Sidebar
              isOpen={sidebarOpen}
              isHovered={sidebarHovered}
              onMouseEnter={() => setSidebarHovered(true)}
              onMouseLeave={() => setSidebarHovered(false)}
              onClose={() => setSidebarOpen(false)}
            />
          </div>
          <main
            id="dashboard-main"
            className="dash-content"
            onMouseEnter={() => setSidebarHovered(false)}
          >
            <Outlet />
          </main>
        </div>
      </div>
    </StoreDataProvider>
  );
}
