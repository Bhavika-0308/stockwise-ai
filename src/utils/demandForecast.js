export const MIN_HISTORY_RECORDS = 3;
export const MOVING_AVERAGE_WINDOW = 7;

function addDaysToIsoDate(isoDate, daysToAdd) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day + daysToAdd));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function roundToOneDecimal(num) {
  return Math.round(num * 10) / 10;
}

/**
 * Groups raw Firestore sales records by product, aggregates same-day quantities,
 * and computes trailing moving-average forecasts (7-day and 30-day) per product.
 * Never fabricates sales or forecast values when history is insufficient.
 */
export function buildProductForecasts(salesRecords) {
  if (!Array.isArray(salesRecords) || salesRecords.length === 0) {
    return [];
  }

  const productMap = new Map();

  salesRecords.forEach((record) => {
    const productName = String(record.product_name || '').trim();
    const date = String(record.date || '').trim();
    const quantity = Number(record.quantity_sold);

    if (!productName || !date || !Number.isFinite(quantity) || quantity < 0) {
      return;
    }

    const key = productName.toLowerCase();
    if (!productMap.has(key)) {
      productMap.set(key, {
        key,
        productName,
        category: String(record.category || 'Uncategorized').trim(),
        dailyTotals: new Map(),
      });
    }

    const entry = productMap.get(key);
    if (record.category) {
      entry.category = String(record.category).trim();
    }
    entry.dailyTotals.set(date, (entry.dailyTotals.get(date) || 0) + quantity);
  });

  const results = [];

  productMap.forEach((entry) => {
    const history = Array.from(entry.dailyTotals.entries())
      .map(([date, quantity]) => ({ date, quantity }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const totalHistoricalUnits = history.reduce((sum, pt) => sum + pt.quantity, 0);
    const overallAvg =
      history.length > 0 ? roundToOneDecimal(totalHistoricalUnits / history.length) : 0;

    const hasEnoughHistory = history.length >= MIN_HISTORY_RECORDS;

    if (!hasEnoughHistory) {
      const chartData = history.map((pt) => ({
        date: pt.date,
        actualSales: pt.quantity,
        forecastSales: null,
      }));

      results.push({
        key: entry.key,
        productName: entry.productName,
        category: entry.category,
        historyCount: history.length,
        history,
        windowSize: 0,
        windowValues: [],
        historicalAverage: overallAvg,
        movingAverageDaily: null,
        predicted7Day: null,
        predicted30Day: null,
        hasEnoughHistory: false,
        explanation: `Insufficient sales history (${history.length} of ${MIN_HISTORY_RECORDS} required dated records). Upload more historical sales dates to generate a forecast.`,
        chartData,
      });
      return;
    }

    const windowSize = Math.min(MOVING_AVERAGE_WINDOW, history.length);
    const windowSlice = history.slice(-windowSize);
    const windowSum = windowSlice.reduce((sum, pt) => sum + pt.quantity, 0);
    const movingAverageDaily = roundToOneDecimal(windowSum / windowSize);
    const predicted7Day = roundToOneDecimal((windowSum / windowSize) * 7);
    const predicted30Day = roundToOneDecimal((windowSum / windowSize) * 30);

    const lastDate = history[history.length - 1].date;
    const lastActual = history[history.length - 1].quantity;

    const chartData = history.map((pt, idx) => ({
      date: pt.date,
      actualSales: pt.quantity,
      // Anchor the forecast line at the last actual observation so the transition is clear
      forecastSales: idx === history.length - 1 ? lastActual : null,
    }));

    for (let dayOffset = 1; dayOffset <= 7; dayOffset += 1) {
      chartData.push({
        date: addDaysToIsoDate(lastDate, dayOffset),
        actualSales: null,
        forecastSales: movingAverageDaily,
      });
    }

    const windowValues = windowSlice.map((pt) => pt.quantity);
    const explanation = `Calculated using a ${windowSize}-day trailing moving average over the latest ${windowSize} recorded sales dates (${windowValues.join(' + ')}) / ${windowSize} = ${movingAverageDaily} units/day. Multiplied by 7 days (${predicted7Day} units) and 30 days (${predicted30Day} units).`;

    results.push({
      key: entry.key,
      productName: entry.productName,
      category: entry.category,
      historyCount: history.length,
      history,
      windowSize,
      windowValues,
      historicalAverage: overallAvg,
      movingAverageDaily,
      predicted7Day,
      predicted30Day,
      hasEnoughHistory: true,
      explanation,
      chartData,
    });
  });

  return results.sort((a, b) => a.productName.localeCompare(b.productName));
}
