import { buildProductForecasts, MIN_HISTORY_RECORDS } from './demandForecast.js';
import {
  buildProfitAndInventoryInsights,
  EXCESS_SUPPLY_DAYS_THRESHOLD,
  SLOW_MOVING_DAILY_THRESHOLD,
} from './profitInsights.js';
import { buildSmartReorderPlan } from './smartReorder.js';

export const SUGGESTED_QUESTIONS = [
  'Which products need reordering?',
  'Which products have low stock?',
  'What are my top-selling products?',
  'Which products have slow sales?',
  'What is my total inventory value?',
  'What is the demand forecast for the next 7 days?',
];

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function hasAnyKeyword(text, keywords) {
  return keywords.some((kw) => text.includes(kw));
}

function findMentionedProduct(queryText, products, forecasts) {
  const candidates = new Map();
  products.forEach((p) => {
    const name = String(p.name || '').trim();
    if (name) candidates.set(name.toLowerCase(), name);
  });
  forecasts.forEach((f) => {
    if (f.productName) candidates.set(f.productName.toLowerCase(), f.productName);
  });

  // Match longest product name contained in query
  const matches = Array.from(candidates.entries())
    .filter(([lower]) => lower.length >= 3 && queryText.includes(lower))
    .sort((a, b) => b[0].length - a[0].length);

  return matches.length > 0 ? matches[0][1] : null;
}

/**
 * Generates an answer strictly from the logged-in user's real Firestore
 * inventory, sales, forecast, and smart reorder calculations.
 * Never fabricates numbers or claims unavailable profit/AI data.
 */
export function generateStockWiseReply(
  question,
  { products = [], salesRecords = [], settings }
) {
  const rawQuestion = String(question || '').trim();
  const q = rawQuestion.toLowerCase();

  const forecasts = buildProductForecasts(salesRecords);
  const reorderPlan = buildSmartReorderPlan(products, salesRecords, settings);
  const insights = buildProfitAndInventoryInsights(products, salesRecords);

  const leadTimeDays = Number(settings?.supplierLeadTimeDays) || 3;
  const safetyPct = Number(settings?.safetyStockPercent) ?? 20;

  // 1. Reorder intent
  if (hasAnyKeyword(q, ['reorder', 'restock', 'order qty', 'need ordering'])) {
    if (products.length === 0) {
      return {
        title: 'Smart Reordering',
        lines: [
          'You currently have 0 products in Inventory Management, so I cannot calculate reorder recommendations yet.',
          'Add products under Inventory and upload CSV sales data to enable Smart Reordering.',
        ],
      };
    }

    const critical = reorderPlan.filter((r) => r.alertStatus === 'Critical');
    const low = reorderPlan.filter((r) => r.alertStatus === 'Low');
    const noData = reorderPlan.filter((r) => r.alertStatus === 'No Data');

    const lines = [
      `Using your saved settings (Supplier Lead Time: ${leadTimeDays} days, Safety Stock: ${safetyPct}%), here is your reorder status:`,
      `Formula: Reorder Point = (Average Daily Sales × ${leadTimeDays}) + Safety Stock; Order Qty = max(0, Reorder Point - Current Stock).`,
    ];

    if (critical.length > 0) {
      lines.push(`Critical — Below Reorder Point (${critical.length}):`);
      critical.forEach((item) => {
        lines.push(
          `• ${item.productName}: Stock ${item.currentStock} vs. Reorder Point ${item.reorderPoint} → Recommended order: ${item.recommendedOrderQty} units (${currency.format(
            item.estimatedReorderCost
          )}).`
        );
      });
    } else {
      lines.push('No products are currently below their reorder point (Critical).');
    }

    if (low.length > 0) {
      lines.push(`Approaching Reorder Point (${low.length}):`);
      low.slice(0, 5).forEach((item) => {
        lines.push(
          `• ${item.productName}: Stock ${item.currentStock} (Reorder Point: ${item.reorderPoint}).`
        );
      });
    }

    if (noData.length > 0) {
      lines.push(
        `Note: ${noData.length} product(s) have no sales data yet, so reorder points were not calculated for them.`
      );
    }

    return { title: 'Reorder Recommendations', lines };
  }

  // 2. Low stock intent
  if (hasAnyKeyword(q, ['low stock', 'running low', 'out of stock', 'minimum stock', 'shortage'])) {
    if (products.length === 0) {
      return {
        title: 'Low Stock Check',
        lines: [
          'No products are saved in your Inventory yet. Add products in Inventory Management to track minimum stock thresholds.',
        ],
      };
    }

    const lowStockItems = products.filter(
      (p) => Number(p.currentStock) <= Number(p.minStock)
    );

    if (lowStockItems.length === 0) {
      return {
        title: 'Low Stock Check',
        lines: [
          `All ${products.length} product(s) in your Inventory are currently above their configured minimum stock levels.`,
        ],
      };
    }

    return {
      title: 'Low Stock Products',
      lines: [
        `${lowStockItems.length} of ${products.length} product(s) are at or below minimum stock:`,
        ...lowStockItems.map(
          (p) =>
            `• ${p.name} (${p.category}): Current Stock ${p.currentStock} / Minimum Stock ${p.minStock} (Unit Price: ${currency.format(
              Number(p.unitPrice) || 0
            )}).`
        ),
      ],
    };
  }

  // 3. Top-selling products intent
  if (hasAnyKeyword(q, ['top-selling', 'top selling', 'best selling', 'most sold', 'popular'])) {
    if (insights.topSellingProducts.length === 0) {
      return {
        title: 'Top-Selling Products',
        lines: [
          'No sales records are stored in Cloud Firestore yet, so I cannot rank top-selling products.',
          'Upload a CSV file under Upload Sales Data to analyse actual sales.',
        ],
      };
    }

    return {
      title: 'Top-Selling Products (Actual Sales)',
      lines: [
        `Based on ${salesRecords.length} recorded Firestore sales entry(ies) (${insights.totalUnitsSold} total units sold):`,
        ...insights.topSellingProducts.slice(0, 5).map(
          (item, index) =>
            `${index + 1}. ${item.productName} (${item.category}): ${item.unitsSold} units sold (${item.avgDailySales} units/day avg, Gross Sales: ${currency.format(
              item.grossSalesValue
            )}).`
        ),
        'Note: Gross sales reflects recorded sales revenue (not net profit).',
      ],
    };
  }

  // 4. Slow-moving or unsold products intent
  if (hasAnyKeyword(q, ['slow', 'unsold', 'no sales', 'not selling'])) {
    if (products.length === 0 && salesRecords.length === 0) {
      return {
        title: 'Slow-Moving Products',
        lines: [
          'No inventory or sales records are available yet in Cloud Firestore.',
        ],
      };
    }

    const lines = [
      `Slow-moving items are identified from recorded sales averaging below ${SLOW_MOVING_DAILY_THRESHOLD} units per recorded day (total units sold ÷ recorded sales dates).`,
    ];

    if (insights.slowMovingProducts.length > 0) {
      lines.push(
        `Low-Velocity Products (${insights.slowMovingProducts.length}):`
      );
      insights.slowMovingProducts.slice(0, 6).forEach((item) => {
        lines.push(
          `• ${item.productName}: ${item.avgDailySales} units/day (${item.unitsSold} sold over ${item.recordedDays} day(s)).`
        );
      });
    } else {
      lines.push(
        `No products with recorded sales averaged below ${SLOW_MOVING_DAILY_THRESHOLD} units/day.`
      );
    }

    if (insights.noRecordedSalesProducts.length > 0) {
      lines.push(
        `Products With No Recorded Sales (${insights.noRecordedSalesProducts.length}):`
      );
      insights.noRecordedSalesProducts.slice(0, 6).forEach((item) => {
        lines.push(
          `• ${item.productName} (${item.category}): ${item.currentStock} units in stock (${currency.format(
            item.stockValue
          )}).`
        );
      });
    }

    return { title: 'Slow-Moving & Unsold Products', lines };
  }

  // 5. Excess inventory intent
  if (hasAnyKeyword(q, ['excess', 'overstock', 'too much stock'])) {
    if (insights.excessInventoryProducts.length === 0) {
      return {
        title: 'Excess Inventory Check',
        lines: [
          `No products are currently flagged with more than ${EXCESS_SUPPLY_DAYS_THRESHOLD} days of estimated stock supply based on available demand data.`,
        ],
      };
    }

    return {
      title: 'Potential Excess Inventory',
      lines: [
        `Calculated by comparing current stock against estimated ${EXCESS_SUPPLY_DAYS_THRESHOLD}-day demand (avgDailyDemand × ${EXCESS_SUPPLY_DAYS_THRESHOLD}):`,
        ...insights.excessInventoryProducts.slice(0, 6).map(
          (item) =>
            `• ${item.productName}: ${item.currentStock} in stock vs. ${item.estimated30DayDemand} est. 30-day demand (${item.daysOfSupply} days supply; est. excess value ${currency.format(
              item.excessStockValue
            )}).`
        ),
      ],
    };
  }

  // 6. Total inventory value / valuation intent
  if (hasAnyKeyword(q, ['inventory value', 'total value', 'worth', 'valuation', 'how much stock'])) {
    if (products.length === 0) {
      return {
        title: 'Total Inventory Value',
        lines: [
          'Your Inventory currently has 0 products, so total inventory value is $0.00.',
          'Add products in Inventory Management to calculate total stock value.',
        ],
      };
    }

    return {
      title: 'Total Inventory Value',
      lines: [
        `Your total inventory value across ${insights.totalProducts} product(s) is ${currency.format(
          insights.totalInventoryValue
        )}.`,
        'Calculated as the sum of (currentStock × unitPrice) for every product in your Firestore Inventory.',
        ...insights.categoryInventory.slice(0, 5).map(
          (cat) =>
            `• ${cat.category}: ${currency.format(cat.inventoryValue)} (${cat.productCount} product(s), ${cat.totalUnits} units).`
        ),
      ],
    };
  }

  // 7. Demand forecast intent
  if (hasAnyKeyword(q, ['forecast', 'predict', '7 day', '7-day', '30 day', '30-day', 'demand'])) {
    if (forecasts.length === 0) {
      return {
        title: '7-Day Demand Forecast',
        lines: [
          'No historical sales data is stored in Firestore yet, so I cannot generate demand forecasts.',
          `Upload CSV sales records with at least ${MIN_HISTORY_RECORDS} dated entries per product under Upload Sales Data.`,
        ],
      };
    }

    const ready = forecasts.filter((f) => f.hasEnoughHistory);
    const insufficient = forecasts.filter((f) => !f.hasEnoughHistory);

    const lines = [
      'Forecasts are estimates calculated using a trailing moving average (up to the last 7 recorded sales dates per product):',
    ];

    if (ready.length > 0) {
      const total7 =
        Math.round(ready.reduce((s, f) => s + (f.predicted7Day || 0), 0) * 10) / 10;
      lines.push(
        `Forecast-Ready Products (${ready.length}) — Combined Est. 7-Day Demand: ${total7} units:`
      );
      ready.slice(0, 6).forEach((item) => {
        lines.push(
          `• ${item.productName}: ${item.movingAverageDaily} units/day (${item.windowSize}-day avg) → 7-day est: ${item.predicted7Day} units | 30-day est: ${item.predicted30Day} units.`
        );
      });
    } else {
      lines.push(
        `None of your ${forecasts.length} product(s) have ${MIN_HISTORY_RECORDS}+ dated sales records yet.`
      );
    }

    if (insufficient.length > 0) {
      lines.push(
        `Insufficient History (${insufficient.length} product(s) with fewer than ${MIN_HISTORY_RECORDS} dated sales records): forecast numbers are withheld instead of guessed.`
      );
    }

    return { title: 'Demand Forecast (Next 7 Days)', lines };
  }

  // 8. Profit / Margin honesty check
  if (hasAnyKeyword(q, ['profit', 'margin', 'cost price', 'net income'])) {
    return {
      title: 'Profit Data Unavailable',
      lines: [
        'Net profit cannot be calculated because unit cost prices are not stored in the current product or CSV schema.',
        `What is available from your Firestore data: Total Inventory Value at selling price is ${currency.format(
          insights.totalInventoryValue
        )}, and recorded Gross Sales Value is ${currency.format(
          insights.totalGrossSalesValue
        )} across ${insights.totalUnitsSold} units sold.`,
      ],
    };
  }

  // 9. Specific product lookup
  const matchedProductName = findMentionedProduct(q, products, forecasts);
  if (matchedProductName) {
    const key = matchedProductName.toLowerCase();
    const invItem = products.find(
      (p) => String(p.name || '').trim().toLowerCase() === key
    );
    const forecastItem = forecasts.find((f) => f.key === key);
    const reorderItem = reorderPlan.find(
      (r) => r.productName.toLowerCase() === key
    );

    const lines = [];
    if (invItem) {
      const val = (Number(invItem.currentStock) || 0) * (Number(invItem.unitPrice) || 0);
      lines.push(
        `Inventory: ${invItem.currentStock} in stock (Min: ${invItem.minStock}), Unit Price: ${currency.format(
          Number(invItem.unitPrice) || 0
        )}, Stock Value: ${currency.format(val)}.`
      );
    }
    if (forecastItem) {
      if (forecastItem.hasEnoughHistory) {
        lines.push(
          `Forecast (${forecastItem.windowSize}-day moving avg): ${forecastItem.movingAverageDaily} units/day → 7-day est: ${forecastItem.predicted7Day} units, 30-day est: ${forecastItem.predicted30Day} units.`
        );
      } else {
        lines.push(
          `Sales History: ${forecastItem.historyCount} dated record(s) (avg ${forecastItem.historicalAverage}/day). Need ${MIN_HISTORY_RECORDS}+ dates for a moving-average forecast.`
        );
      }
    }
    if (reorderItem && reorderItem.reorderPoint !== null) {
      lines.push(
        `Smart Reorder (${reorderItem.alertStatus}): Reorder Point ${reorderItem.reorderPoint} units → Recommended Order: ${reorderItem.recommendedOrderQty} units.`
      );
    }

    return { title: `Product Summary: ${matchedProductName}`, lines };
  }

  // 10. Greeting or general fallback
  return {
    title: 'How I Can Help',
    lines: [
      `I have access to your current Firestore data (${products.length} inventory product(s) and ${salesRecords.length} sales record(s)).`,
      'Try asking one of the suggested questions—for example about reordering, low stock, top-selling items, slow-moving products, total inventory value, 7-day demand forecasts, or a specific product name.',
    ],
  };
}
