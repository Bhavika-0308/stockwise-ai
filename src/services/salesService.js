import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { buildSaleDedupeKey } from '../utils/csvSalesParser';
import { addProduct, getProducts } from './productService';

function getUserSalesCollection(userId) {
  if (!userId) {
    throw new Error('User ID is required to access sales records.');
  }
  return collection(db, 'users', userId, 'sales');
}

/**
 * Fetches existing (product_name, date) keys from users/{userId}/sales
 * to detect duplicate records before importing.
 */
export async function getExistingSaleKeys(userId) {
  const salesRef = getUserSalesCollection(userId);
  const snapshot = await getDocs(salesRef);
  const keys = new Set();

  snapshot.docs.forEach((docSnap) => {
    const data = docSnap.data();
    if (data.product_name && data.date) {
      keys.add(buildSaleDedupeKey(data.product_name, data.date));
    }
  });

  return keys;
}

/**
 * Subscribes to recent sales records under users/{userId}/sales.
 */
export function subscribeToSales(userId, onData, onError) {
  const salesRef = getUserSalesCollection(userId);
  const q = query(salesRef, orderBy('uploadedAt', 'desc'), limit(50));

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
 * Subscribes to all historical sales records under users/{userId}/sales
 * for demand forecasting calculations.
 */
export function subscribeToAllSales(userId, onData, onError) {
  const salesRef = getUserSalesCollection(userId);

  return onSnapshot(
    salesRef,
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
 * Saves validated sales records to users/{userId}/sales/{saleId} in batches
 * and reports upload progress from 0 to 100.
 */
export async function importSalesRecords(
  userId,
  records,
  sourceFilename,
  onProgress
) {
  if (!records || records.length === 0) {
    if (onProgress) onProgress(100);
    return 0;
  }

  const salesRef = getUserSalesCollection(userId);
  const BATCH_SIZE = 400;
  let savedCount = 0;

  for (let start = 0; start < records.length; start += BATCH_SIZE) {
    const chunk = records.slice(start, start + BATCH_SIZE);
    const batch = writeBatch(db);

    chunk.forEach((record) => {
      const saleDocRef = doc(salesRef);
      batch.set(saleDocRef, {
        product_name: record.product_name,
        category: record.category,
        date: record.date,
        quantity_sold: record.quantity_sold,
        current_stock: record.current_stock,
        unit_price: record.unit_price,
        minimum_stock: record.minimum_stock,
        total_amount: Number((record.quantity_sold * record.unit_price).toFixed(2)),
        sourceFile: sourceFilename,
        uploadedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    savedCount += chunk.length;

    if (onProgress) {
      const pct = Math.round((savedCount / records.length) * 100);
      onProgress(pct);
    }
  }

  return savedCount;
}

/**
 * Optionally adds brand-new products from imported sales rows to
 * users/{userId}/products without overwriting existing inventory or creating duplicates.
 */
export async function syncNewProductsOnly(userId, records) {
  if (!records || records.length === 0) return 0;

  const existingProducts = await getProducts(userId);
  const existingNames = new Set(
    existingProducts.map((item) => String(item.name || '').trim().toLowerCase())
  );

  const uniqueNewProducts = new Map();
  records.forEach((record) => {
    const key = record.product_name.trim().toLowerCase();
    if (!existingNames.has(key) && !uniqueNewProducts.has(key)) {
      uniqueNewProducts.set(key, {
        name: record.product_name,
        category: record.category,
        currentStock: record.current_stock,
        minStock: record.minimum_stock,
        unitPrice: record.unit_price,
        dailySales: record.quantity_sold,
      });
    }
  });

  let createdCount = 0;
  for (const productPayload of uniqueNewProducts.values()) {
    await addProduct(userId, productPayload);
    createdCount += 1;
  }

  return createdCount;
}
