import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';

function getUserProductsCollection(userId) {
  if (!userId) {
    throw new Error('User ID is required to access inventory products.');
  }
  return collection(db, 'users', userId, 'products');
}

function getUserProductDoc(userId, productId) {
  if (!userId || !productId) {
    throw new Error('User ID and Product ID are required.');
  }
  return doc(db, 'users', userId, 'products', productId);
}

function sanitizeProductPayload(productData) {
  return {
    name: String(productData.name || '').trim(),
    category: String(productData.category || '').trim(),
    currentStock: Number(productData.currentStock) || 0,
    minStock: Number(productData.minStock) || 0,
    unitPrice: Number(productData.unitPrice) || 0,
    dailySales: Number(productData.dailySales) || 0,
  };
}

/**
 * Maps Firestore error codes into clear, readable messages.
 */
export function getFirestoreErrorMessage(error, fallbackMessage) {
  const code = error?.code;
  if (code === 'permission-denied') {
    return 'Permission denied by Firestore security rules. Ensure signed-in users can access their own products, sales, and settings under users/{userId}/.';
  }
  if (code === 'unavailable' || code === 'failed-precondition') {
    return 'Cloud Firestore is currently unavailable. Check that Firestore Database is enabled in your Firebase Console.';
  }
  if (code === 'not-found') {
    return 'The requested product record could not be found.';
  }
  if (code) {
    return `${fallbackMessage} (${code})`;
  }
  return fallbackMessage;
}

/**
 * Fetches all products for the signed-in user once.
 */
export async function getProducts(userId) {
  const productsRef = getUserProductsCollection(userId);
  const q = query(productsRef, orderBy('name', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  }));
}

/**
 * Subscribes to real-time updates for a user's products in Cloud Firestore.
 */
export function subscribeToProducts(userId, onData, onError) {
  const productsRef = getUserProductsCollection(userId);
  const q = query(productsRef, orderBy('name', 'asc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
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
 * Adds a new product document under users/{userId}/products.
 */
export async function addProduct(userId, productData) {
  const productsRef = getUserProductsCollection(userId);
  const payload = sanitizeProductPayload(productData);

  const docRef = await addDoc(productsRef, {
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Updates an existing product document under users/{userId}/products/{productId}.
 */
export async function updateProduct(userId, productId, productData) {
  const productDocRef = getUserProductDoc(userId, productId);
  const payload = sanitizeProductPayload(productData);

  await updateDoc(productDocRef, {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a product document under users/{userId}/products/{productId}.
 */
export async function deleteProduct(userId, productId) {
  const productDocRef = getUserProductDoc(userId, productId);
  await deleteDoc(productDocRef);
}
