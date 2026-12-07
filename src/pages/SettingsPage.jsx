import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CheckCircleIcon, StoreIcon } from '../components/Icons';

export default function SettingsPage() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const savedShopName = currentUser?.uid
    ? localStorage.getItem(`stockwise_shop_${currentUser.uid}`)
    : '';

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      navigate('/', { replace: true });
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
      setLoggingOut(false);
    }
  };

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Account Settings</h1>
          <p className="dash-page-subtitle">
            View your signed-in StockWise AI profile and authentication status.
          </p>
        </div>
      </div>

      <div className="dash-card" style={{ maxWidth: 680 }}>
        <div className="dash-card-header">
          <div>
            <span className="section-badge" style={{ marginBottom: 8 }}>
              <StoreIcon />
              Profile Details
            </span>
            <h2 className="dash-card-title">Store Owner Account</h2>
          </div>
        </div>

        <div className="auth-alert auth-alert-success" role="status">
          <CheckCircleIcon size={18} />
          <span>Signed in via Firebase Authentication.</span>
        </div>

        <div className="dash-settings-grid">
          <div className="dash-settings-field">
            <span className="dash-settings-label">Owner Name</span>
            <span className="dash-settings-value">
              {currentUser?.displayName || 'Not set'}
            </span>
          </div>

          <div className="dash-settings-field">
            <span className="dash-settings-label">Shop Name</span>
            <span className="dash-settings-value">
              {savedShopName || 'Not set'}
            </span>
          </div>

          <div className="dash-settings-field">
            <span className="dash-settings-label">Email Address</span>
            <span className="dash-settings-value">{currentUser?.email}</span>
          </div>
        </div>

        <div style={{ marginTop: 24 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut && <span className="spinner" aria-hidden="true" />}
            {loggingOut ? 'Signing out...' : 'Logout'}
          </button>
        </div>
      </div>
    </div>
  );
}
