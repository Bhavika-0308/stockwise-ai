import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export const PRESET_SEASONAL_EVENTS = [
  {
    id: 'preset-diwali',
    name: 'Diwali',
    seasonLabel: 'Festival Season',
    targetCategory: 'All',
    defaultPercent: 25,
    description:
      'Plan inventory for festive sweets, pantry staples, snacks, and beverages.',
    isPreset: true,
  },
  {
    id: 'preset-eid',
    name: 'Eid',
    seasonLabel: 'Festival Season',
    targetCategory: 'All',
    defaultPercent: 20,
    description:
      'Model demand changes for family gatherings, pantry staples, dairy, and bakery goods.',
    isPreset: true,
  },
  {
    id: 'preset-christmas',
    name: 'Christmas',
    seasonLabel: 'Holiday Season',
    targetCategory: 'All',
    defaultPercent: 25,
    description:
      'Prepare stock estimates for holiday baking, beverages, snacks, and hosting essentials.',
    isPreset: true,
  },
  {
    id: 'preset-new-year',
    name: 'New Year',
    seasonLabel: 'Year-End / Holiday',
    targetCategory: 'Beverages',
    defaultPercent: 20,
    description:
      'Estimate celebratory demand shifts for beverages, snacks, and party essentials.',
    isPreset: true,
  },
  {
    id: 'preset-summer',
    name: 'Summer Season',
    seasonLabel: 'Warm Weather Season',
    targetCategory: 'Beverages',
    defaultPercent: 15,
    description:
      'Explore warm-weather demand estimates for beverages, dairy, and fresh produce.',
    isPreset: true,
  },
  {
    id: 'preset-monsoon',
    name: 'Monsoon Season',
    seasonLabel: 'Rainy Season',
    targetCategory: 'Pantry',
    defaultPercent: 15,
    description:
      'Plan household staples, hot beverages, snacks, and shelf-stable pantry items.',
    isPreset: true,
  },
];

function getSeasonalEventsCollection(userId) {
  if (!userId) {
    throw new Error('User ID is required to access seasonal events.');
  }
  return collection(db, 'users', userId, 'seasonalEvents');
}

function getSeasonalSettingsDoc(userId) {
  if (!userId) {
    throw new Error('User ID is required to access seasonal settings.');
  }
  return doc(db, 'users', userId, 'settings', 'seasonal');
}

/**
 * Subscribes to custom seasonal events saved by the signed-in user in Firestore.
 */
export function subscribeToCustomSeasonalEvents(userId, onData, onError) {
  const eventsRef = getSeasonalEventsCollection(userId);
  const q = query(eventsRef, orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        isPreset: false,
        ...docSnap.data(),
      }));
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    }
  );
}

/**
 * Subscribes to saved seasonal percentage adjustments under users/{userId}/settings/seasonal.
 */
export function subscribeToSeasonalPreferences(userId, onData, onError) {
  const docRef = getSeasonalSettingsDoc(userId);

  return onSnapshot(
    docRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData({});
        return;
      }
      onData(snapshot.data()?.adjustments || {});
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    }
  );
}

/**
 * Saves a user-configured adjustment percentage for a seasonal event in Firestore.
 */
export async function saveSeasonalEventAdjustment(
  userId,
  eventId,
  adjustmentPercent,
  targetCategory
) {
  const docRef = getSeasonalSettingsDoc(userId);
  await setDoc(
    docRef,
    {
      adjustments: {
        [eventId]: {
          adjustmentPercent: Number(adjustmentPercent) || 0,
          targetCategory: String(targetCategory || 'All'),
        },
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Saves a custom seasonal event with dates under users/{userId}/seasonalEvents/{eventId}.
 */
export async function addCustomSeasonalEvent(userId, eventData) {
  const eventsRef = getSeasonalEventsCollection(userId);

  const docRef = await addDoc(eventsRef, {
    name: String(eventData.name || '').trim(),
    startDate: String(eventData.startDate || '').trim(),
    endDate: String(eventData.endDate || '').trim(),
    seasonLabel:
      eventData.startDate && eventData.endDate
        ? `${eventData.startDate} to ${eventData.endDate}`
        : String(eventData.seasonLabel || 'Custom Event').trim(),
    targetCategory: String(eventData.targetCategory || 'All').trim(),
    defaultPercent: Number(eventData.defaultPercent) || 0,
    description: String(eventData.description || '').trim(),
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Deletes a custom seasonal event created by the signed-in user.
 */
export async function deleteCustomSeasonalEvent(userId, eventId) {
  if (!userId || !eventId) {
    throw new Error('User ID and Event ID are required.');
  }
  await deleteDoc(doc(db, 'users', userId, 'seasonalEvents', eventId));
}
