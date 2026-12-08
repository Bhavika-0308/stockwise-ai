import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  getFirestoreErrorMessage,
  subscribeToProducts,
} from '../services/productService';
import { subscribeToAllSales } from '../services/salesService';
import {
  DEFAULT_REORDER_SETTINGS,
  subscribeToReorderSettings,
  subscribeToUserProfile,
} from '../services/settingsService';

const StoreDataContext = createContext(null);

/**
 * Shares a single set of per-UID Cloud Firestore subscriptions across the
 * Topbar and all Dashboard modules to eliminate duplicate listeners and flicker.
 */
export function StoreDataProvider({ children }) {
  const { currentUser } = useAuth();

  const [products, setProducts] = useState([]);
  const [salesRecords, setSalesRecords] = useState([]);
  const [reorderSettings, setReorderSettings] = useState(
    DEFAULT_REORDER_SETTINGS
  );
  const [userProfile, setUserProfile] = useState(null);

  const [productsLoaded, setProductsLoaded] = useState(false);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!currentUser?.uid) {
      setProducts([]);
      setSalesRecords([]);
      setReorderSettings(DEFAULT_REORDER_SETTINGS);
      setUserProfile(null);
      setProductsLoaded(true);
      setSalesLoaded(true);
      setSettingsLoaded(true);
      setLoadError('');
      return undefined;
    }

    setProductsLoaded(false);
    setSalesLoaded(false);
    setSettingsLoaded(false);
    setLoadError('');

    const onError = (error) => {
      setLoadError(
        getFirestoreErrorMessage(
          error,
          'Could not load store data from Cloud Firestore.'
        )
      );
      setProductsLoaded(true);
      setSalesLoaded(true);
      setSettingsLoaded(true);
    };

    const unsubProducts = subscribeToProducts(
      currentUser.uid,
      (items) => {
        setProducts(items);
        setProductsLoaded(true);
      },
      onError
    );

    const unsubSales = subscribeToAllSales(
      currentUser.uid,
      (items) => {
        setSalesRecords(items);
        setSalesLoaded(true);
      },
      onError
    );

    const unsubSettings = subscribeToReorderSettings(
      currentUser.uid,
      (data) => {
        setReorderSettings(data);
        setSettingsLoaded(true);
      },
      onError
    );

    const unsubProfile = subscribeToUserProfile(
      currentUser.uid,
      (profile) => setUserProfile(profile),
      () => {}
    );

    return () => {
      unsubProducts();
      unsubSales();
      unsubSettings();
      unsubProfile();
    };
  }, [currentUser?.uid, retryToken]);

  const retrySync = () => setRetryToken((prev) => prev + 1);

  const value = {
    products,
    salesRecords,
    reorderSettings,
    userProfile,
    productsLoaded,
    salesLoaded,
    settingsLoaded,
    isStoreLoading: !productsLoaded || !salesLoaded || !settingsLoaded,
    storeError: loadError,
    retrySync,
  };

  return (
    <StoreDataContext.Provider value={value}>
      {children}
    </StoreDataContext.Provider>
  );
}

export function useStoreData() {
  const context = useContext(StoreDataContext);
  if (!context) {
    throw new Error('useStoreData must be used within a StoreDataProvider');
  }
  return context;
}
