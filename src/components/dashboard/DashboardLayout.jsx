import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dash-shell">
      <Topbar onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
      <div className="dash-body">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
