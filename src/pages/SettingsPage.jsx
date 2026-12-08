import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CheckCircleIcon, SettingsIcon, StoreIcon } from '../components/Icons';
import { getFirestoreErrorMessage } from '../services/productService';
import {
  DEFAULT_REORDER_SETTINGS,
  saveReorderSettings,
  subscribeToReorderSettings,
  subscribeToUserProfile,
} from '../services/settingsService';

export default function SettingsPage() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const [leadTimeDays, setLeadTimeDays] = useState(
    String(DEFAULT_REORDER_SETTINGS.supplierLeadTimeDays)
  );
  const [safetyStockPercent, setSafetyStockPercent] = useState(
    String(DEFAULT_REORDER_SETTINGS.safetyStockPercent)
  );
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [shopName, setShopName] = useState('');

  useEffect(() => {
    if (!currentUser?.uid) return undefined;

    const unsubProfile = subscribeToUserProfile(
      currentUser.uid,
      (profile) => {
        setShopName(profile?.shopName || '');
      },
      () => {}
    );

    return () => unsubProfile();
  }, [currentUser?.uid]);

  useEffect(() => {
    if (!currentUser?.uid) return undefined;

    setSettingsLoading(true);
    setSettingsError('');

    const unsubscribe = subscribeToReorderSettings(
      currentUser.uid,
      (data) => {
        setLeadTimeDays(String(data.supplierLeadTimeDays));
        setSafetyStockPercent(String(data.safetyStockPercent));
        setSettingsLoading(false);
        setSettingsError('');
      },
      (error) => {
        setSettingsError(
          getFirestoreErrorMessage(
            error,
            'Could not load reorder settings from Cloud Firestore.'
          )
        );
        setSettingsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser?.uid]);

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

  const handleSaveSettings = async (event) => {
    event.preventDefault();
    if (!currentUser?.uid) return;

    const nextErrors = {};
    const leadNum = Number(leadTimeDays);
    const safetyNum = Number(safetyStockPercent);

    if (leadTimeDays === '' || !Number.isFinite(leadNum) || leadNum < 1) {
      nextErrors.leadTimeDays = 'Supplier lead time must be at least 1 day.';
    }
    if (
      safetyStockPercent === '' ||
      !Number.isFinite(safetyNum) ||
      safetyNum < 0 ||
      safetyNum > 200
    ) {
      nextErrors.safetyStockPercent =
        'Safety stock percentage must be between 0% and 200%.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSaveMessage(null);
      return;
    }

    setFieldErrors({});
    setIsSaving(true);
    setSaveMessage(null);

    try {
      await saveReorderSettings(currentUser.uid, {
        supplierLeadTimeDays: Math.round(leadNum),
        safetyStockPercent: Math.round(safetyNum * 10) / 10,
      });

      setSaveMessage({
        type: 'success',
        text: 'Reorder settings saved to Cloud Firestore.',
      });
    } catch (error) {
      setSaveMessage({
        type: 'error',
        text: getFirestoreErrorMessage(
          error,
          'Could not save reorder settings to Cloud Firestore.'
        ),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Account &amp; Store Settings</h1>
          <p className="dash-page-subtitle">
            Manage your StockWise AI account and configure Smart Reordering
            parameters.
          </p>
        </div>
      </div>

      <div className="settings-grid-layout">
        {/* Account Card */}
        <section className="dash-card">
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
                {shopName || 'Not set'}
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
        </section>

        {/* Smart Reorder Settings Card */}
        <section className="dash-card">
          <div className="dash-card-header">
            <div>
              <span className="section-badge" style={{ marginBottom: 8 }}>
                <SettingsIcon size={16} />
                Inventory Rules
              </span>
              <h2 className="dash-card-title">Smart Reorder Configuration</h2>
              <p className="dash-card-subtitle">
                Saved in Cloud Firestore under your account and used to
                calculate reorder points.
              </p>
            </div>
          </div>

          {settingsError && (
            <div className="auth-alert auth-alert-error" role="alert">
              <span>{settingsError}</span>
            </div>
          )}

          {saveMessage && (
            <div
              className={`auth-alert auth-alert-${saveMessage.type}`}
              role="status"
            >
              {saveMessage.type === 'success' && <CheckCircleIcon size={18} />}
              <span>{saveMessage.text}</span>
            </div>
          )}

          {settingsLoading ? (
            <div className="inv-loading-state" aria-busy="true">
              <span className="spinner spinner-lg" aria-hidden="true" />
              <p className="auth-subtitle">Loading reorder settings...</p>
            </div>
          ) : (
            <form className="auth-form" onSubmit={handleSaveSettings} noValidate>
              <div className="form-group">
                <label htmlFor="supplier-lead-time" className="form-label">
                  Supplier Lead Time (days)
                </label>
                <input
                  id="supplier-lead-time"
                  type="number"
                  min="1"
                  max="90"
                  step="1"
                  className={`form-input${
                    fieldErrors.leadTimeDays ? ' form-input-error' : ''
                  }`}
                  value={leadTimeDays}
                  onChange={(event) => {
                    setLeadTimeDays(event.target.value);
                    setFieldErrors((prev) => ({ ...prev, leadTimeDays: '' }));
                    setSaveMessage(null);
                  }}
                />
                <span className="field-hint">
                  Average number of days from placing an order to receiving
                  stock.
                </span>
                {fieldErrors.leadTimeDays && (
                  <span className="field-error">{fieldErrors.leadTimeDays}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="safety-stock-pct" className="form-label">
                  Safety Stock Percentage (%)
                </label>
                <input
                  id="safety-stock-pct"
                  type="number"
                  min="0"
                  max="200"
                  step="1"
                  className={`form-input${
                    fieldErrors.safetyStockPercent ? ' form-input-error' : ''
                  }`}
                  value={safetyStockPercent}
                  onChange={(event) => {
                    setSafetyStockPercent(event.target.value);
                    setFieldErrors((prev) => ({
                      ...prev,
                      safetyStockPercent: '',
                    }));
                    setSaveMessage(null);
                  }}
                />
                <span className="field-hint">
                  Extra buffer added on top of lead-time demand to protect
                  against demand spikes.
                </span>
                {fieldErrors.safetyStockPercent && (
                  <span className="field-error">
                    {fieldErrors.safetyStockPercent}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSaving}
                style={{ width: 'fit-content' }}
              >
                {isSaving && <span className="spinner" aria-hidden="true" />}
                {isSaving ? 'Saving Settings...' : 'Save Reorder Settings'}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
