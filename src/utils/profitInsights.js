import { buildProductForecasts } from './demandForecast.js';

export const SLOW_MOVING_DAILY_THRESHOLD = 2;
export const EXCESS_SUPPLY_DAYS_THRESHOLD = 30;

function roundToOneDecimal(val) {
  return Math.round(val * 10) / 10;
}

/**
 * Computes real Inventory Value, Category breakdown, Sales Trends, Top-Selling,
 * Slow-Moving (and separate No-Sales), and Potential Excess Inventory insights
 * strictly from Cloud Firestore products and sales records.
 * Never fabricates profit margins or sales figures.
 */
export function buildProfitAndInventoryInsights(products = [], salesRecords = []) {
  // 1. Inventory Valuation & Category Breakdown
  let totalInventoryValue = 0;
  const categoryMap = new Map();

  products.forEach((product) => {
    const stock = Number(product.currentStock) || 0;
    const price = Number(product.unitPrice) || 0;
    const category = String(product.category || 'Uncategorized').trim();
    const itemValue = stock * price;

    totalInventoryValue += itemValue;

    if (!categoryMap.has(category)) {
      categoryMap.set(category, {
        category,
        productCount: 0,
        totalUnits: 0,
        inventoryValue: 0,
      });
    }

    const catEntry = categoryMap.get(category);
    catEntry.productCount += 1;
    catEntry.totalUnits += stock;
    catEntry.inventoryValue = Number((catEntry.inventoryValue + itemValue).toFixed(2));
  });

  const categoryInventory = Array.from(categoryMap.values()).sort(
    (a, b) => b.inventoryValue - a.inventoryValue
  );

  // 2. Sales Totals, Daily Trends & Product Sales Ranking (from actual Firestore sales)
  let totalUnitsSold = 0;
  let totalGrossSalesValue = 0;
  const dailyTrendMap = new Map();
  const productSalesMap = new Map();

  salesRecords.forEach((sale) => {
    const productName = String(sale.product_name || '').trim();
    const category = String(sale.category || 'Uncategorized').trim();
    const date = String(sale.date || '').trim();
    const qty = Number(sale.quantity_sold);
    const price = Number(sale.unit_price) || 0;

    if (!productName || !date || !Number.isFinite(qty) || qty < 0) {
      return;
    }

    const grossAmount =
      sale.total_amount !== undefined && Number.isFinite(Number(sale.total_amount))
        ? Number(sale.total_amount)
        : qty * price;

    totalUnitsSold += qty;
    totalGrossSalesValue += grossAmount;

    if (!dailyTrendMap.has(date)) {
      dailyTrendMap.set(date, {
        date,
        unitsSold: 0,
        grossSalesValue: 0,
      });
    }
    const dayEntry = dailyTrendMap.get(date);
    dayEntry.unitsSold += qty;
    dayEntry.grossSalesValue = Number((dayEntry.grossSalesValue + grossAmount).toFixed(2));

    const key = productName.toLowerCase();
    if (!productSalesMap.has(key)) {
      productSalesMap.set(key, {
        key,
        productName,
        category,
        unitsSold: 0,
        grossSalesValue: 0,
        datesSet: new Set(),
      });
    }
    const prodSale = productSalesMap.get(key);
    prodSale.unitsSold += qty;
    prodSale.grossSalesValue = Number((prodSale.grossSalesValue + grossAmount).toFixed(2));
    prodSale.datesSet.add(date);
  });

  const salesTrends = Array.from(dailyTrendMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const productSalesList = Array.from(productSalesMap.values()).map((item) => ({
    key: item.key,
    productName: item.productName,
    category: item.category,
    unitsSold: item.unitsSold,
    grossSalesValue: item.grossSalesValue,
    recordedDays: item.datesSet.size,
    avgDailySales: roundToOneDecimal(item.unitsSold / Math.max(1, item.datesSet.size)),
  }));

  const topSellingProducts = [...productSalesList]
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, 10);

  // 3. Slow-Moving Products & Separate No-Recorded-Sales Products
  const slowMovingProducts = productSalesList
    .filter((item) => item.avgDailySales < SLOW_MOVING_DAILY_THRESHOLD)
    .sort((a, b) => a.avgDailySales - b.avgDailySales);

  const noRecordedSalesProducts = products
    .filter((product) => {
      const key = String(product.name || '').trim().toLowerCase();
      return key && !productSalesMap.has(key);
    })
    .map((product) => ({
      id: product.id,
      productName: String(product.name || '').trim(),
      category: String(product.category || 'Uncategorized').trim(),
      currentStock: Number(product.currentStock) || 0,
      unitPrice: Number(product.unitPrice) || 0,
      stockValue: Number(
        ((Number(product.currentStock) || 0) * (Number(product.unitPrice) || 0)).toFixed(2)
      ),
    }))
    .sort((a, b) => b.stockValue - a.stockValue);

  // 4. Excess Inventory Analysis (comparing current stock with estimated demand)
  const forecasts = buildProductForecasts(salesRecords);
  const forecastMap = new Map(forecasts.map((item) => [item.key, item]));

  const excessInventoryProducts = [];

  products.forEach((product) => {
    const productName = String(product.name || '').trim();
    if (!productName) return;

    const currentStock = Number(product.currentStock) || 0;
    const minStock = Number(product.minStock) || 0;
    const unitPrice = Number(product.unitPrice) || 0;
    const invDailySales = Number(product.dailySales) || 0;
    const key = productName.toLowerCase();

    const forecast = forecastMap.get(key) || null;
    let avgDailyDemand = null;
    let demandSource = '';

    if (forecast?.hasEnoughHistory && forecast.movingAverageDaily !== null) {
      avgDailyDemand = forecast.movingAverageDaily;
      demandSource = `${forecast.windowSize}-Day Forecast`;
    } else if (forecast && forecast.historyCount > 0) {
      avgDailyDemand = forecast.historicalAverage;
      demandSource = `Sales History (${forecast.historyCount}d)`;
    } else if (invDailySales > 0) {
      avgDailyDemand = roundToOneDecimal(invDailySales);
      demandSource = 'Inventory Daily Sales';
    }

    if (avgDailyDemand === null || avgDailyDemand <= 0 || currentStock <= 0) {
      return;
    }

    const estimated30DayDemand = roundToOneDecimal(
      avgDailyDemand * EXCESS_SUPPLY_DAYS_THRESHOLD
    );
    const daysOfSupply = roundToOneDecimal(currentStock / avgDailyDemand);

    if (currentStock > estimated30DayDemand && currentStock > minStock) {
      const excessUnits = roundToOneDecimal(currentStock - estimated30DayDemand);
      const excessStockValue = Number((excessUnits * unitPrice).toFixed(2));

      excessInventoryProducts.push({
        id: product.id,
        productName,
        category: String(product.category || 'Uncategorized').trim(),
        currentStock,
        avgDailyDemand,
        estimated30DayDemand,
        daysOfSupply,
        excessUnits,
        excessStockValue,
        demandSource,
      });
    }
  });

  excessInventoryProducts.sort((a, b) => b.daysOfSupply - a.daysOfSupply);

  return {
    totalProducts: products.length,
    totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
    categoryInventory,
    totalUnitsSold,
    totalGrossSalesValue: Number(totalGrossSalesValue.toFixed(2)),
    salesTrends,
    topSellingProducts,
    slowMovingProducts,
    noRecordedSalesProducts,
    excessInventoryProducts,
  };
}
