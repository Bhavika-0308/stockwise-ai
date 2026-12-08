import { buildProductForecasts } from './demandForecast.js';

function roundToOneDecimal(val) {
  return Math.round(val * 10) / 10;
}

/**
 * Applies a user-configured seasonal percentage adjustment to actual Firestore
 * historical sales baselines (and inventory products when available).
 * Does not invent sales history for products without historical data.
 */
export function buildSeasonalImpactAnalysis(
  products,
  salesRecords,
  targetCategory,
  adjustmentPercent
) {
  const pct = Number(adjustmentPercent) || 0;
  const multiplier = 1 + pct / 100;

  const forecasts = buildProductForecasts(salesRecords);
  const forecastMap = new Map(forecasts.map((item) => [item.key, item]));

  const combinedMap = new Map();

  // Seed with Inventory products so shop owners see their catalog items
  (products || []).forEach((prod) => {
    const name = String(prod.name || '').trim();
    if (!name) return;
    const key = name.toLowerCase();

    combinedMap.set(key, {
      key,
      productName: name,
      category: String(prod.category || 'Uncategorized').trim(),
      currentStock: Number(prod.currentStock) || 0,
      inventoryDailySales: Number(prod.dailySales) || 0,
    });
  });

  // Merge products found in uploaded Firestore sales records
  forecasts.forEach((fc) => {
    if (!combinedMap.has(fc.key)) {
      combinedMap.set(fc.key, {
        key: fc.key,
        productName: fc.productName,
        category: fc.category,
        currentStock: null,
        inventoryDailySales: 0,
      });
    }
  });

  const rows = [];

  combinedMap.forEach((item) => {
    if (
      targetCategory &&
      targetCategory !== 'All' &&
      item.category.toLowerCase() !== targetCategory.toLowerCase()
    ) {
      return;
    }

    const forecast = forecastMap.get(item.key) || null;

    let baselineDaily = null;
    let baselineSource = '';

    if (forecast?.hasEnoughHistory && forecast.movingAverageDaily !== null) {
      baselineDaily = forecast.movingAverageDaily;
      baselineSource = `Firestore Sales (${forecast.windowSize}d avg)`;
    } else if (forecast && forecast.historyCount > 0) {
      baselineDaily = forecast.historicalAverage;
      baselineSource = `Firestore Sales (${forecast.historyCount}d recorded)`;
    } else if (item.inventoryDailySales > 0) {
      baselineDaily = roundToOneDecimal(item.inventoryDailySales);
      baselineSource = 'Inventory Daily Sales';
    }

    if (baselineDaily === null) {
      rows.push({
        key: item.key,
        productName: item.productName,
        category: item.category,
        currentStock: item.currentStock,
        baselineDaily: null,
        baseline7Day: null,
        estimatedSeasonal7Day: null,
        estimatedDelta7Day: null,
        adjustmentPercent: pct,
        baselineSource: 'No Historical Sales',
        hasBaseline: false,
      });
      return;
    }

    const baseline7Day = roundToOneDecimal(baselineDaily * 7);
    const estimatedSeasonal7Day = roundToOneDecimal(
      Math.max(0, baseline7Day * multiplier)
    );
    const estimatedDelta7Day = roundToOneDecimal(
      estimatedSeasonal7Day - baseline7Day
    );

    rows.push({
      key: item.key,
      productName: item.productName,
      category: item.category,
      currentStock: item.currentStock,
      baselineDaily,
      baseline7Day,
      estimatedSeasonal7Day,
      estimatedDelta7Day,
      adjustmentPercent: pct,
      baselineSource,
      hasBaseline: true,
    });
  });

  return rows.sort((a, b) => {
    if (a.hasBaseline !== b.hasBaseline) {
      return a.hasBaseline ? -1 : 1;
    }
    return a.productName.localeCompare(b.productName);
  });
}
