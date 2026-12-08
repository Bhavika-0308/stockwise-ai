import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

export const DEFAULT_REORDER_SETTINGS = {
  supplierLeadTimeDays: 3,
  safetyStockPercent: 20,
};

function getReorderSettingsDoc(userId) {
  if (!userId) {
    throw new Error('User ID is required to access reorder settings.');
  }
  return doc(db, 'users', userId, 'settings', 'reorder');
}

/**
 * Subscribes to the user's reorder settings in Cloud Firestore.
 * Falls back to defaults only in memory until the user saves custom settings.
 */
export function subscribeToReorderSettings(userId, onData, onError) {
  const settingsRef = getReorderSettingsDoc(userId);

  return onSnapshot(
    settingsRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData({
          ...DEFAULT_REORDER_SETTINGS,
          isDefault: true,
        });
        return;
      }

      const data = snapshot.data();
      onData({
        supplierLeadTimeDays:
          Number(data.supplierLeadTimeDays) >= 1
            ? Number(data.supplierLeadTimeDays)
            : DEFAULT_REORDER_SETTINGS.supplierLeadTimeDays,
        safetyStockPercent:
          Number(data.safetyStockPercent) >= 0
            ? Number(data.safetyStockPercent)
            : DEFAULT_REORDER_SETTINGS.safetyStockPercent,
        isDefault: false,
      });
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    }
  );
}

/**
 * Saves supplier lead time and safety stock percentage under
 * users/{userId}/settings/reorder in Cloud Firestore.
 */
export async function saveReorderSettings(userId, settings) {
  const settingsRef = getReorderSettingsDoc(userId);
  const supplierLeadTimeDays = Number(settings.supplierLeadTimeDays);
  const safetyStockPercent = Number(settings.safetyStockPercent);

  await setDoc(
    settingsRef,
    {
      supplierLeadTimeDays,
      safetyStockPercent,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

function getUserProfileDoc(userId) {
  if (!userId) {
    throw new Error('User ID is required to access user profile.');
  }
  return doc(db, 'users', userId, 'settings', 'profile');
}

/**
 * Saves store owner profile details (ownerName, shopName, email) in Cloud Firestore
 * under users/{userId}/settings/profile.
 */
export async function saveUserProfile(userId, profile) {
  const profileRef = getUserProfileDoc(userId);
  await setDoc(
    profileRef,
    {
      ownerName: String(profile.ownerName || '').trim(),
      shopName: String(profile.shopName || '').trim(),
      email: String(profile.email || '').trim(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Subscribes to the user's store profile in Cloud Firestore.
 */
export function subscribeToUserProfile(userId, onData, onError) {
  const profileRef = getUserProfileDoc(userId);

  return onSnapshot(
    profileRef,
    (snapshot) => {
      onData(snapshot.exists() ? snapshot.data() : null);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    }
  );
}
