import { buildProductForecasts } from './demandForecast.js';

function roundToOneDecimal(value) {
  return Math.round(value * 10) / 10;
}

/**
 * Combines real Firestore inventory products, demand forecasts from sales history,
 * and user reorder settings to compute reorder points, recommended quantities,
 * estimated reorder costs, alert statuses, and per-product calculation explanations.
 */
export function buildSmartReorderPlan(products, salesRecords, settings) {
  if (!Array.isArray(products) || products.length === 0) {
    return [];
  }

  const leadTimeDays = Number(settings?.supplierLeadTimeDays) || 3;
  const safetyStockPercent = Number(settings?.safetyStockPercent) ?? 20;

  const forecasts = buildProductForecasts(salesRecords);
  const forecastMap = new Map(forecasts.map((item) => [item.key, item]));

  const rows = products.map((product) => {
    const productName = String(product.name || '').trim();
    const category = String(product.category || 'Uncategorized').trim();
    const currentStock = Number(product.currentStock) || 0;
    const unitPrice = Number(product.unitPrice) || 0;
    const inventoryDailySales = Number(product.dailySales) || 0;

    const forecast = forecastMap.get(productName.toLowerCase()) || null;

    let avgDailySales = null;
    let demandSource = '';

    if (forecast?.hasEnoughHistory && forecast.movingAverageDaily !== null) {
      avgDailySales = forecast.movingAverageDaily;
      demandSource = `${forecast.windowSize}-Day Forecast`;
    } else if (forecast && forecast.historyCount > 0) {
      avgDailySales = forecast.historicalAverage;
      demandSource = `Partial Sales (${forecast.historyCount}d)`;
    } else if (inventoryDailySales > 0) {
      avgDailySales = roundToOneDecimal(inventoryDailySales);
      demandSource = 'Inventory Daily Sales';
    }

    if (avgDailySales === null) {
      return {
        id: product.id,
        productName,
        category,
        currentStock,
        unitPrice,
        avgDailySales: null,
        demandSource: 'No Sales Data',
        leadTimeDays,
        safetyStockPercent,
        safetyStockUnits: null,
        reorderPoint: null,
        recommendedOrderQty: null,
        estimatedReorderCost: null,
        alertStatus: 'No Data',
        explanation:
          'No historical sales records or daily sales rate found for this product yet. Upload sales CSV data or set daily sales in Inventory to compute a reorder point.',
      };
    }

    const leadTimeDemand = avgDailySales * leadTimeDays;
    const safetyStockUnits = roundToOneDecimal(
      leadTimeDemand * (safetyStockPercent / 100)
    );
    const reorderPoint = roundToOneDecimal(leadTimeDemand + safetyStockUnits);

    const rawDeficit = Math.max(0, reorderPoint - currentStock);
    const recommendedOrderQty = rawDeficit > 0 ? Math.ceil(rawDeficit) : 0;
    const estimatedReorderCost = Number(
      (recommendedOrderQty * unitPrice).toFixed(2)
    );

    let alertStatus = 'Healthy';
    if (currentStock < reorderPoint) {
      alertStatus = 'Critical';
    } else if (reorderPoint > 0 && currentStock <= reorderPoint * 1.25) {
      alertStatus = 'Low';
    }

    const explanation = `Lead-time demand = ${avgDailySales} × ${leadTimeDays}d = ${roundToOneDecimal(
      leadTimeDemand
    )} units. Safety stock (${safetyStockPercent}%) = ${safetyStockUnits} units. Reorder Point = ${roundToOneDecimal(
      leadTimeDemand
    )} + ${safetyStockUnits} = ${reorderPoint} units. Recommended Order = max(0, ${reorderPoint} - ${currentStock}) = ${recommendedOrderQty} units.`;

    return {
      id: product.id,
      productName,
      category,
      currentStock,
      unitPrice,
      avgDailySales,
      demandSource,
      leadTimeDays,
      safetyStockPercent,
      safetyStockUnits,
      reorderPoint,
      recommendedOrderQty,
      estimatedReorderCost,
      alertStatus,
      explanation,
    };
  });

  const priority = { Critical: 0, Low: 1, Healthy: 2, 'No Data': 3 };
  return rows.sort((a, b) => {
    const diff = priority[a.alertStatus] - priority[b.alertStatus];
    return diff !== 0 ? diff : a.productName.localeCompare(b.productName);
  });
}
