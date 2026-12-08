import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSaleDedupeKey,
  parseAndValidateSalesCsv,
  parseValidDate,
  SAMPLE_CSV_CONTENT,
} from '../src/utils/csvSalesParser.js';
import {
  validateEmail,
  validateRequired,
} from '../src/utils/validation.js';
import {
  getFirebaseAuthErrorMessage,
} from '../src/utils/firebaseErrors.js';
import {
  buildProductForecasts,
  MIN_HISTORY_RECORDS,
} from '../src/utils/demandForecast.js';
import {
  buildSmartReorderPlan,
} from '../src/utils/smartReorder.js';
import {
  buildSeasonalImpactAnalysis,
} from '../src/utils/seasonalInsights.js';
import {
  buildProfitAndInventoryInsights,
} from '../src/utils/profitInsights.js';
import {
  generateStockWiseReply,
  SUGGESTED_QUESTIONS,
} from '../src/utils/stockwiseAssistant.js';

describe('Input Validation & Firebase Auth Error Mapping', () => {
  it('validates email addresses and required fields', () => {
    assert.equal(validateEmail('owner@shop.com'), '');
    assert.notEqual(validateEmail('bad-email'), '');
    assert.notEqual(validateEmail(''), '');
    assert.notEqual(validateRequired('   ', 'Owner name'), '');
    assert.equal(validateRequired('Alex', 'Owner name'), '');
  });

  it('maps known and unknown Firebase auth error codes safely', () => {
    assert.ok(
      getFirebaseAuthErrorMessage({ code: 'auth/invalid-credential' }, 'fallback').includes('Incorrect')
    );
    assert.ok(
      getFirebaseAuthErrorMessage({ code: 'auth/unknown-test' }, 'Fallback').includes('auth/unknown-test')
    );
    assert.equal(getFirebaseAuthErrorMessage(null, 'Fallback message'), 'Fallback message');
  });
});

describe('CSV Sales Parser & Validation', () => {
  it('accepts valid YYYY-MM-DD dates and rejects invalid calendar dates', () => {
    assert.equal(parseValidDate('2026-11-10'), '2026-11-10');
    assert.equal(parseValidDate('2026-02-30'), null);
    assert.equal(parseValidDate('not-a-date'), null);
    assert.equal(parseValidDate(''), null);
  });

  it('parses SAMPLE_CSV_CONTENT cleanly with zero errors', async () => {
    const sampleRes = await parseAndValidateSalesCsv(SAMPLE_CSV_CONTENT);
    assert.equal(sampleRes.headerError, '');
    assert.equal(sampleRes.totalRows, 4);
    assert.equal(sampleRes.validRecords.length, 4);
    assert.equal(sampleRes.rowErrors.length, 0);
  });

  it('rejects missing required headers and invalid/duplicate rows', async () => {
    const missingColRes = await parseAndValidateSalesCsv('product_name,category\nMilk,Dairy');
    assert.ok(missingColRes.headerError.includes('Missing required column'));

    const mixedCsv = [
      'product_name,category,date,quantity_sold,current_stock,unit_price,minimum_stock',
      'Milk,Dairy,2026-11-08,10,20,3.50,15',
      'Milk,Dairy,2026-11-08,12,20,3.50,15', // in-file duplicate
      'Bread,Bakery,2026-02-30,-5,10,2.00,5', // invalid date + negative qty
      ',Pantry,2026-11-09,4,-2,5.00,10', // empty name + negative stock
      'Juice,Beverages,2026-11-09,6,18,4.00,10', // duplicate against existingKeys
    ].join('\n');

    const existingKeys = new Set([buildSaleDedupeKey('Juice', '2026-11-09')]);
    const mixedRes = await parseAndValidateSalesCsv(mixedCsv, existingKeys);
    assert.equal(mixedRes.totalRows, 5);
    assert.equal(mixedRes.validRecords.length, 1);
    assert.equal(mixedRes.rowErrors.length, 4);
  });
});

describe('Demand Forecasting Engine', () => {
  const salesData = [
    { product_name: 'Milk', category: 'Dairy', date: '2026-11-01', quantity_sold: 10, unit_price: 3.5 },
    { product_name: 'Milk', category: 'Dairy', date: '2026-11-02', quantity_sold: 12, unit_price: 3.5 },
    { product_name: 'Milk', category: 'Dairy', date: '2026-11-03', quantity_sold: 14, unit_price: 3.5 },
    { product_name: 'Rice', category: 'Pantry', date: '2026-11-03', quantity_sold: 1, unit_price: 10 },
  ];

  it('computes 7-day and 30-day moving-average forecasts when history meets threshold', () => {
    assert.equal(MIN_HISTORY_RECORDS, 3);
    const forecasts = buildProductForecasts(salesData);
    const milkFc = forecasts.find((f) => f.productName === 'Milk');
    assert.equal(milkFc.hasEnoughHistory, true);
    assert.equal(milkFc.movingAverageDaily, 12);
    assert.equal(milkFc.predicted7Day, 84);
    assert.equal(milkFc.predicted30Day, 360);
  });

  it('withholds forecast estimates when sales history is insufficient', () => {
    const forecasts = buildProductForecasts(salesData);
    const riceFc = forecasts.find((f) => f.productName === 'Rice');
    assert.equal(riceFc.hasEnoughHistory, false);
    assert.equal(riceFc.predicted7Day, null);
    assert.equal(riceFc.predicted30Day, null);
    assert.deepEqual(buildProductForecasts([]), []);
  });
});

describe('Smart Reorder Calculations', () => {
  const salesData = [
    { product_name: 'Milk', category: 'Dairy', date: '2026-11-01', quantity_sold: 10, unit_price: 3.5 },
    { product_name: 'Milk', category: 'Dairy', date: '2026-11-02', quantity_sold: 12, unit_price: 3.5 },
    { product_name: 'Milk', category: 'Dairy', date: '2026-11-03', quantity_sold: 14, unit_price: 3.5 },
    { product_name: 'Rice', category: 'Pantry', date: '2026-11-03', quantity_sold: 1, unit_price: 10 },
  ];

  const products = [
    { id: 'p1', name: 'Milk', category: 'Dairy', currentStock: 20, minStock: 15, unitPrice: 3.5, dailySales: 5 },
    { id: 'p2', name: 'Rice', category: 'Pantry', currentStock: 200, minStock: 10, unitPrice: 10, dailySales: 1 },
    { id: 'p3', name: 'New Jam', category: 'Pantry', currentStock: 15, minStock: 5, unitPrice: 4, dailySales: 0 },
  ];

  it('dynamically adjusts reorder points for supplier lead time and safety stock', () => {
    const planA = buildSmartReorderPlan(products, salesData, { supplierLeadTimeDays: 3, safetyStockPercent: 20 });
    const milkA = planA.find((r) => r.productName === 'Milk');
    assert.equal(milkA.reorderPoint, 43.2);
    assert.equal(milkA.recommendedOrderQty, 24);
    assert.equal(milkA.alertStatus, 'Critical');

    const planB = buildSmartReorderPlan(products, salesData, { supplierLeadTimeDays: 5, safetyStockPercent: 50 });
    const milkB = planB.find((r) => r.productName === 'Milk');
    assert.equal(milkB.reorderPoint, 90);
    assert.equal(milkB.recommendedOrderQty, 70);

    const riceA = planA.find((r) => r.productName === 'Rice');
    assert.equal(riceA.alertStatus, 'Healthy');
    assert.equal(riceA.recommendedOrderQty, 0);

    const jamA = planA.find((r) => r.productName === 'New Jam');
    assert.equal(jamA.alertStatus, 'No Data');
    assert.equal(jamA.recommendedOrderQty, null);
  });
});

describe('Seasonal, Profit & Assistant Analytics', () => {
  const salesData = [
    { product_name: 'Milk', category: 'Dairy', date: '2026-11-01', quantity_sold: 10, unit_price: 3.5 },
    { product_name: 'Milk', category: 'Dairy', date: '2026-11-02', quantity_sold: 12, unit_price: 3.5 },
    { product_name: 'Milk', category: 'Dairy', date: '2026-11-03', quantity_sold: 14, unit_price: 3.5 },
    { product_name: 'Rice', category: 'Pantry', date: '2026-11-03', quantity_sold: 1, unit_price: 10 },
  ];

  const products = [
    { id: 'p1', name: 'Milk', category: 'Dairy', currentStock: 20, minStock: 15, unitPrice: 3.5, dailySales: 5 },
    { id: 'p2', name: 'Rice', category: 'Pantry', currentStock: 200, minStock: 10, unitPrice: 10, dailySales: 1 },
    { id: 'p3', name: 'New Jam', category: 'Pantry', currentStock: 15, minStock: 5, unitPrice: 4, dailySales: 0 },
  ];

  it('computes seasonal uplift baselines accurately', () => {
    const seasonalAll = buildSeasonalImpactAnalysis(products, salesData, 'All', 25);
    const seasonalMilk = seasonalAll.find((r) => r.productName === 'Milk');
    const seasonalJam = seasonalAll.find((r) => r.productName === 'New Jam');
    assert.equal(seasonalMilk.baseline7Day, 84);
    assert.equal(seasonalMilk.estimatedSeasonal7Day, 105);
    assert.equal(seasonalJam.hasBaseline, false);
  });

  it('calculates inventory valuation, slow-moving items, and excess stock', () => {
    const insights = buildProfitAndInventoryInsights(products, salesData);
    assert.equal(insights.totalProducts, 3);
    assert.equal(insights.totalInventoryValue, 20 * 3.5 + 200 * 10 + 15 * 4);
    assert.equal(insights.totalUnitsSold, 37);
    assert.equal(insights.slowMovingProducts.length, 1);
    assert.equal(insights.noRecordedSalesProducts.length, 1);
    assert.equal(insights.excessInventoryProducts.length, 1);
  });

  it('answers suggested queries from store data and handles empty stores gracefully', () => {
    for (const q of SUGGESTED_QUESTIONS) {
      const res = generateStockWiseReply(q, {
        products,
        salesRecords: salesData,
        settings: { supplierLeadTimeDays: 3, safetyStockPercent: 20 },
      });
      assert.ok(res.title && Array.isArray(res.lines) && res.lines.length > 0);
    }

    const emptyRes = generateStockWiseReply('What are my top-selling products?', {
      products: [],
      salesRecords: [],
      settings: { supplierLeadTimeDays: 3, safetyStockPercent: 20 },
    });
    assert.ok(emptyRes.lines[0].toLowerCase().includes('no sales records'));

    const blankRes = generateStockWiseReply('   ', { products, salesRecords: salesData });
    assert.ok(blankRes.title && blankRes.lines.length > 0);
  });
});
