import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { demoNotifications } from '../../data/demoDashboardData';
import {
  BellIcon,
  ChevronDownIcon,
  LogoIcon,
  LogOutIcon,
  MenuIcon,
  SettingsIcon,
  UserIcon,
} from '../Icons';

export default function Topbar({ onMenuToggle }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const displayName =
    currentUser?.displayName ||
    currentUser?.email?.split('@')[0] ||
    'Store Owner';

  const savedShopName = currentUser?.uid
    ? localStorage.getItem(`stockwise_shop_${currentUser.uid}`)
    : '';

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setProfileOpen(false);
    navigate('/', { replace: true });
    await logout();
  };

  return (
    <header className="dash-topbar">
      <div className="dash-topbar-left">
        <button
          type="button"
          className="dash-menu-btn"
          onClick={onMenuToggle}
          aria-label="Toggle dashboard sidebar"
        >
          <MenuIcon />
        </button>

        <Link to="/dashboard" className="dash-topbar-logo">
          <span className="brand-mark" style={{ width: 32, height: 32 }}>
            <LogoIcon size={17} />
          </span>
          <span>StockWise AI</span>
        </Link>

        <div className="dash-welcome-wrap">
          <span className="dash-welcome-text">
            Welcome, <strong>{displayName}</strong>
          </span>
          {savedShopName && (
            <span className="dash-shop-pill">{savedShopName}</span>
          )}
        </div>
      </div>

      <div className="dash-topbar-right">
        {/* Notifications dropdown */}
        <div className="dash-dropdown-wrap" ref={notifRef}>
          <button
            type="button"
            className="dash-icon-btn"
            aria-label="View notifications"
            aria-expanded={notifOpen}
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
          >
            <BellIcon size={19} />
            <span className="dash-notif-dot" aria-hidden="true" />
          </button>

          {notifOpen && (
            <div className="dash-popover" role="region" aria-label="Notifications">
              <div className="dash-popover-header">
                <span>Notifications</span>
                <span className="demo-pill">Demo</span>
              </div>
              <div className="dash-notif-list">
                {demoNotifications.map((item) => (
                  <div key={item.id} className="dash-notif-item">
                    <div className="dash-notif-title">{item.title}</div>
                    <p className="dash-notif-desc">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User profile menu */}
        <div className="dash-dropdown-wrap" ref={profileRef}>
          <button
            type="button"
            className="dash-profile-btn"
            aria-label="User profile menu"
            aria-expanded={profileOpen}
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
          >
            <span className="dash-avatar">
              <UserIcon size={16} />
            </span>
            <span className="dash-profile-name">{displayName}</span>
            <ChevronDownIcon size={15} />
          </button>

          {profileOpen && (
            <div className="dash-popover dash-profile-popover" role="menu">
              <div className="dash-profile-meta">
                <div className="dash-profile-meta-name">{displayName}</div>
                <div className="dash-profile-meta-email">{currentUser?.email}</div>
              </div>
              <Link
                to="/dashboard/settings"
                className="dash-popover-action"
                onClick={() => setProfileOpen(false)}
              >
                <SettingsIcon size={16} />
                <span>Settings</span>
              </Link>
              <button
                type="button"
                className="dash-popover-action dash-popover-logout"
                onClick={handleLogout}
              >
                <LogOutIcon size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
