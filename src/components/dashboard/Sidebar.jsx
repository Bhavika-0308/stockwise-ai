import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  BarChartIcon,
  BoxesIcon,
  CalendarIcon,
  CloseIcon,
  LayoutDashboardIcon,
  LogoIcon,
  LogOutIcon,
  MessageSquareIcon,
  RefreshCwIcon,
  SettingsIcon,
  TrendUpIcon,
  UploadCloudIcon,
} from '../Icons';

const sidebarItems = [
  { label: 'Dashboard', to: '/dashboard', icon: <LayoutDashboardIcon />, end: true },
  { label: 'Inventory', to: '/dashboard/inventory', icon: <BoxesIcon /> },
  { label: 'Upload Sales Data', to: '/dashboard/upload', icon: <UploadCloudIcon /> },
  { label: 'Demand Forecast', to: '/dashboard/forecast', icon: <TrendUpIcon /> },
  { label: 'Smart Reorder', to: '/dashboard/reorder', icon: <RefreshCwIcon /> },
  { label: 'Seasonal Insights', to: '/dashboard/seasonal', icon: <CalendarIcon /> },
  { label: 'Profit Insights', to: '/dashboard/profit', icon: <BarChartIcon /> },
  { label: 'Ask StockWise', to: '/dashboard/ask', icon: <MessageSquareIcon /> },
  { label: 'Settings', to: '/dashboard/settings', icon: <SettingsIcon /> },
];

export default function Sidebar({
  isOpen,
  isHovered,
  onMouseEnter,
  onMouseLeave,
  onClose,
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    onClose();
    navigate('/', { replace: true });
    await logout();
  };

  return (
    <>
      {isOpen && (
        <div
          className="dash-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`dash-sidebar${isOpen ? ' dash-sidebar-open' : ''}${
          isHovered ? ' dash-sidebar-expanded' : ''
        }`}
        aria-label="Dashboard navigation"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onFocus={onMouseEnter}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            onMouseLeave();
          }
        }}
      >
        <div className="dash-sidebar-header dash-sidebar-mobile-header">
          <NavLink to="/dashboard" className="dash-sidebar-brand" onClick={onClose}>
            <span className="brand-mark">
              <LogoIcon size={19} />
            </span>
            <span className="dash-nav-label">StockWise AI</span>
          </NavLink>

          <button
            type="button"
            className="dash-sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="dash-sidebar-nav">
          {sidebarItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={item.label}
              onClick={onClose}
              className={({ isActive }) =>
                `dash-nav-item${isActive ? ' dash-nav-item-active' : ''}`
              }
            >
              <span className="dash-nav-icon">{item.icon}</span>
              <span className="dash-nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="dash-sidebar-footer">
          <button
            type="button"
            title="Logout"
            className="dash-nav-item dash-logout-btn"
            onClick={handleLogout}
          >
            <span className="dash-nav-icon">
              <LogOutIcon />
            </span>
            <span className="dash-nav-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
