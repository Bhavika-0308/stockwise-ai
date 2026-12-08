import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStoreData } from '../../context/StoreDataContext';
import { buildSmartReorderPlan } from '../../utils/smartReorder';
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
  const { products, salesRecords, reorderSettings, userProfile } = useStoreData();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const shopName = userProfile?.shopName || '';

  const displayName =
    currentUser?.displayName ||
    userProfile?.ownerName ||
    currentUser?.email?.split('@')[0] ||
    'Store Owner';

  const notifications = useMemo(() => {
    const alerts = [];
    const reorderPlan = buildSmartReorderPlan(
      products,
      salesRecords,
      reorderSettings
    );

    reorderPlan
      .filter((r) => r.alertStatus === 'Critical' || r.alertStatus === 'Low')
      .slice(0, 4)
      .forEach((item) => {
        alerts.push({
          id: `reorder-${item.id}`,
          title: `${item.alertStatus}: ${item.productName}`,
          description: `Stock ${item.currentStock} vs. reorder point ${item.reorderPoint} (Order ${item.recommendedOrderQty} units).`,
          to: '/dashboard/reorder',
        });
      });

    if (alerts.length === 0) {
      products
        .filter((p) => Number(p.currentStock) <= Number(p.minStock))
        .slice(0, 4)
        .forEach((p) => {
          alerts.push({
            id: `low-${p.id}`,
            title: `Low Stock: ${p.name}`,
            description: `Current stock (${p.currentStock}) is at or below minimum (${p.minStock}).`,
            to: '/dashboard/inventory',
          });
        });
    }

    return alerts;
  }, [products, salesRecords, reorderSettings]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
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
          {shopName && <span className="dash-shop-pill">{shopName}</span>}
        </div>
      </div>

      <div className="dash-topbar-right">
        <div className="dash-dropdown-wrap" ref={notifRef}>
          <button
            type="button"
            className="dash-icon-btn"
            aria-label="View stock alert notifications"
            aria-expanded={notifOpen}
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
          >
            <BellIcon size={19} />
            {notifications.length > 0 && (
              <span className="dash-notif-dot" aria-hidden="true" />
            )}
          </button>

          {notifOpen && (
            <div className="dash-popover" role="region" aria-label="Stock alerts">
              <div className="dash-popover-header">
                <span>Stock Alerts</span>
                <span className="badge badge-teal">{notifications.length}</span>
              </div>
              {notifications.length === 0 ? (
                <p className="dash-notif-desc">
                  No low-stock or critical reorder alerts right now.
                </p>
              ) : (
                <div className="dash-notif-list">
                  {notifications.map((item) => (
                    <Link
                      key={item.id}
                      to={item.to}
                      className="dash-notif-item"
                      onClick={() => setNotifOpen(false)}
                    >
                      <div className="dash-notif-title">{item.title}</div>
                      <p className="dash-notif-desc">{item.description}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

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
