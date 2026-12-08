import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import {
  AlertTriangleIcon,
  BoxesIcon,
  DollarSignIcon,
  TrendUpIcon,
} from '../components/Icons';
import {
  getFirestoreErrorMessage,
  subscribeToProducts,
} from '../services/productService';
import { subscribeToAllSales } from '../services/salesService';
import {
  buildProfitAndInventoryInsights,
  EXCESS_SUPPLY_DAYS_THRESHOLD,
  SLOW_MOVING_DAILY_THRESHOLD,
} from '../utils/profitInsights';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function CategoryValueTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;

  return (
    <div className="forecast-tooltip">
      <div className="forecast-tooltip-date">{label}</div>
      <div className="forecast-tooltip-row">
        <span className="status-dot teal" />
        <span>Inventory Value:</span>
        <strong>{currencyFormatter.format(row?.inventoryValue || 0)}</strong>
      </div>
      <div className="forecast-tooltip-row">
        <span className="status-dot navy" />
        <span>Products / Units:</span>
        <strong>
          {row?.productCount || 0} SKU(s) · {row?.totalUnits || 0} units
        </strong>
      </div>
    </div>
  );
}

function SalesTrendTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;

  return (
    <div className="forecast-tooltip">
      <div className="forecast-tooltip-date">{label}</div>
      <div className="forecast-tooltip-row">
        <span className="status-dot navy" />
        <span>Units Sold:</span>
        <strong>{row?.unitsSold || 0} units</strong>
      </div>
      <div className="forecast-tooltip-row">
        <span className="status-dot green" />
        <span>Gross Sales (Not Profit):</span>
        <strong>{currencyFormatter.format(row?.grossSalesValue || 0)}</strong>
      </div>
    </div>
  );
}

export default function ProfitInsightsPage() {
  const { currentUser } = useAuth();

  const [products, setProducts] = useState([]);
  const [salesRecords, setSalesRecords] = useState([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!currentUser?.uid) return undefined;

    setProductsLoaded(false);
    setSalesLoaded(false);
    setLoadError('');

    const onError = (error) => {
      setLoadError(
        getFirestoreErrorMessage(
          error,
          'Failed to load inventory or sales data from Cloud Firestore.'
        )
      );
      setProductsLoaded(true);
      setSalesLoaded(true);
    };

    const unsubProducts = subscribeToProducts(
      currentUser.uid,
      (items) => {
        setProducts(items);
        setProductsLoaded(true);
      },
      onError
    );

    const unsubSales = subscribeToAllSales(
      currentUser.uid,
      (items) => {
        setSalesRecords(items);
        setSalesLoaded(true);
      },
      onError
    );

    return () => {
      unsubProducts();
      unsubSales();
    };
  }, [currentUser?.uid, retryToken]);

  const loading = !productsLoaded || !salesLoaded;

  const insights = useMemo(
    () => buildProfitAndInventoryInsights(products, salesRecords),
    [products, salesRecords]
  );

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Profit &amp; Inventory Insights</h1>
          <p className="dash-page-subtitle">
            Inventory valuation, actual sales performance, slow-moving stock,
            and excess inventory analysis from your Cloud Firestore records.
          </p>
        </div>
      </div>

      {/* Transparency Note on Gross Sales vs Profit */}
      <div className="dash-demo-banner" role="note">
        <span className="demo-pill">Data Basis</span>
        <span>
          Inventory value is calculated as{' '}
          <code>currentStock × unitPrice</code>. Sales totals reflect{' '}
          <strong>actual recorded units sold and gross sales value</strong>{' '}
          (not net profit, as supplier cost prices are not stored yet).
        </span>
      </div>

      {loading ? (
        <div className="dash-card inv-loading-state" aria-busy="true">
          <span className="spinner spinner-lg" aria-hidden="true" />
          <p className="auth-subtitle">
            Calculating inventory and sales insights from Cloud Firestore...
          </p>
        </div>
      ) : loadError ? (
        <div className="dash-card inv-error-state" role="alert">
          <div
            className="auth-alert auth-alert-error"
            style={{ justifyContent: 'center' }}
          >
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setRetryToken((prev) => prev + 1)}
          >
            Retry
          </button>
        </div>
      ) : products.length === 0 && salesRecords.length === 0 ? (
        <div className="dash-card">
          <EmptyState
            title="No Inventory or Sales Data Found"
            description="Add products in Inventory Management or upload CSV sales records to view inventory valuation, sales trends, and stock insights."
            actionLabel="Go to Inventory"
            actionTo="/dashboard/inventory"
          />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <section
            className="dash-stats-grid"
            aria-label="Profit and inventory summary"
          >
            <StatCard
              label="Total Inventory Value"
              value={currencyFormatter.format(insights.totalInventoryValue)}
              note={`Across ${insights.totalProducts} product(s)`}
              accent="navy"
              icon={<DollarSignIcon />}
            />
            <StatCard
              label="Total Units Sold"
              value={String(insights.totalUnitsSold)}
              note={`Gross sales: ${currencyFormatter.format(
                insights.totalGrossSalesValue
              )}`}
              accent="green"
              icon={<TrendUpIcon />}
            />
            <StatCard
              label="Slow-Moving / Unsold"
              value={`${insights.slowMovingProducts.length} / ${insights.noRecordedSalesProducts.length}`}
              note="Low-velocity / no recorded sales"
              accent="amber"
              icon={<BoxesIcon />}
            />
            <StatCard
              label="Potential Excess Items"
              value={String(insights.excessInventoryProducts.length)}
              note={`Over ${EXCESS_SUPPLY_DAYS_THRESHOLD} days of est. supply`}
              accent="teal"
              icon={<AlertTriangleIcon />}
            />
          </section>

          {/* Recharts Visualizations: Category Inventory Value & Sales Trends */}
          <section
            className="dash-charts-grid"
            aria-label="Category inventory value and sales trends"
          >
            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">
                    Category-Wise Inventory Value
                  </h2>
                  <p className="dash-card-subtitle">
                    Stock valuation by category (currentStock × unitPrice)
                  </p>
                </div>
                <span className="badge badge-teal">
                  {insights.categoryInventory.length} category(s)
                </span>
              </div>

              {insights.categoryInventory.length === 0 ? (
                <EmptyState
                  title="No Inventory Products Yet"
                  description="Add products in Inventory Management to view category-wise inventory valuation."
                  actionLabel="Add Products"
                  actionTo="/dashboard/inventory"
                />
              ) : (
                <div className="dash-chart-box">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={insights.categoryInventory}
                      margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="category" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip content={<CategoryValueTooltip />} />
                      <Legend />
                      <Bar
                        dataKey="inventoryValue"
                        name="Inventory Value ($)"
                        fill="#0d9488"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>

            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">Sales Trends Over Time</h2>
                  <p className="dash-card-subtitle">
                    Actual daily units sold from Firestore sales records
                  </p>
                </div>
                <span className="badge badge-green">
                  {insights.salesTrends.length} date(s)
                </span>
              </div>

              {insights.salesTrends.length === 0 ? (
                <EmptyState
                  title="No Sales History Yet"
                  description="Upload CSV sales records to plot your store's sales trends over time."
                  actionLabel="Upload Sales Data"
                  actionTo="/dashboard/upload"
                />
              ) : (
                <div className="dash-chart-box">
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart
                      data={insights.salesTrends}
                      margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                      <YAxis
                        stroke="#64748b"
                        fontSize={12}
                        allowDecimals={false}
                      />
                      <Tooltip content={<SalesTrendTooltip />} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="unitsSold"
                        name="Actual Units Sold"
                        stroke="#0f2942"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#0f2942' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>
          </section>

          {/* Category Valuation Breakdown & Top-Selling Products */}
          <section className="dash-bottom-grid dash-section-gap">
            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">Top-Selling Products</h2>
                  <p className="dash-card-subtitle">
                    Ranked by actual units sold in Firestore sales records
                  </p>
                </div>
                <span className="badge badge-green">Actual Sales</span>
              </div>

              {insights.topSellingProducts.length === 0 ? (
                <p className="card-text">
                  No sales records uploaded yet. Upload a CSV to see your
                  top-selling items.
                </p>
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Units Sold</th>
                        <th>Gross Sales (Not Profit)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {insights.topSellingProducts.map((item) => (
                        <tr key={item.key}>
                          <td>
                            <div className="dash-table-primary">
                              {item.productName}
                            </div>
                            <div className="dash-table-secondary">
                              {item.avgDailySales} units/day avg ({item.recordedDays}d)
                            </div>
                          </td>
                          <td>
                            <span className="inv-category-tag">
                              {item.category}
                            </span>
                          </td>
                          <td>
                            <strong>{item.unitsSold}</strong>
                          </td>
                          <td>
                            {currencyFormatter.format(item.grossSalesValue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>

            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">
                    Category Inventory Summary
                  </h2>
                  <p className="dash-card-subtitle">
                    Stock count and valuation by product category
                  </p>
                </div>
                <span className="badge badge-teal">
                  {insights.totalProducts} SKU(s)
                </span>
              </div>

              {insights.categoryInventory.length === 0 ? (
                <p className="card-text">
                  No products found in Inventory Management.
                </p>
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Products</th>
                        <th>Total Units</th>
                        <th>Inventory Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {insights.categoryInventory.map((cat) => (
                        <tr key={cat.category}>
                          <td>
                            <div className="dash-table-primary">
                              {cat.category}
                            </div>
                          </td>
                          <td>{cat.productCount}</td>
                          <td>{cat.totalUnits}</td>
                          <td>
                            <strong>
                              {currencyFormatter.format(cat.inventoryValue)}
                            </strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          </section>

          {/* Slow-Moving Products & No-Sales Products (Shown Separately) */}
          <section className="dash-bottom-grid dash-section-gap">
            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">Slow-Moving Products</h2>
                  <p className="dash-card-subtitle">
                    Products with recorded sales averaging below{' '}
                    {SLOW_MOVING_DAILY_THRESHOLD} units per recorded day
                  </p>
                </div>
                <span className="badge badge-amber">
                  {insights.slowMovingProducts.length} item(s)
                </span>
              </div>

              <div className="forecast-explanation-box forecast-explanation-warn" style={{ marginTop: 0, marginBottom: 16 }}>
                <strong>How identified: </strong>
                <span>
                  Calculated as total units sold ÷ number of recorded sales dates
                  for each product. Items with recorded sales &gt; 0 and average
                  velocity &lt; {SLOW_MOVING_DAILY_THRESHOLD} units/day are
                  flagged here.
                </span>
              </div>

              {insights.slowMovingProducts.length === 0 ? (
                <p className="card-text">
                  No slow-moving products detected among items with recorded
                  sales.
                </p>
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Total Sold</th>
                        <th>Recorded Days</th>
                        <th>Avg / Day</th>
                      </tr>
                    </thead>
                    <tbody>
                      {insights.slowMovingProducts.map((item) => (
                        <tr key={item.key} className="inv-row-low-stock">
                          <td>
                            <div className="dash-table-primary">
                              {item.productName}
                            </div>
                            <div className="dash-table-secondary">
                              {item.category}
                            </div>
                          </td>
                          <td>{item.unitsSold}</td>
                          <td>{item.recordedDays}d</td>
                          <td>
                            <span className="badge badge-amber">
                              {item.avgDailySales} / day
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>

            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">
                    Products With No Recorded Sales
                  </h2>
                  <p className="dash-card-subtitle">
                    Inventory items with zero matching entries in Firestore
                    sales history
                  </p>
                </div>
                <span className="badge badge-muted">
                  {insights.noRecordedSalesProducts.length} item(s)
                </span>
              </div>

              {insights.noRecordedSalesProducts.length === 0 ? (
                <p className="card-text">
                  All inventory products have at least one recorded sale in
                  Firestore.
                </p>
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Current Stock</th>
                        <th>Stock Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {insights.noRecordedSalesProducts.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="dash-table-primary">
                              {item.productName}
                            </div>
                            <div className="dash-table-secondary">
                              {item.category}
                            </div>
                          </td>
                          <td>{item.currentStock}</td>
                          <td>
                            <strong>
                              {currencyFormatter.format(item.stockValue)}
                            </strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          </section>

          {/* Excess Inventory Section */}
          <section className="dash-card" aria-label="Potential excess inventory">
            <div className="dash-card-header">
              <div>
                <h2 className="dash-card-title">Potential Excess Inventory</h2>
                <p className="dash-card-subtitle">
                  Inventory items exceeding {EXCESS_SUPPLY_DAYS_THRESHOLD} days
                  of estimated demand
                </p>
              </div>
              <span className="badge badge-teal">
                {insights.excessInventoryProducts.length} flagged
              </span>
            </div>

            <div className="forecast-explanation-box forecast-explanation-ready" style={{ marginTop: 0, marginBottom: 16 }}>
              <strong>Calculation &amp; assumptions: </strong>
              <span>
                Compares current stock against estimated{' '}
                {EXCESS_SUPPLY_DAYS_THRESHOLD}-day demand (
                <code>avgDailyDemand × {EXCESS_SUPPLY_DAYS_THRESHOLD}</code>{' '}
                using your moving-average forecast or recorded daily sales).
                Products holding more than {EXCESS_SUPPLY_DAYS_THRESHOLD} days
                of supply (and above minimum stock) are highlighted as potential
                excess stock.
              </span>
            </div>

            {insights.excessInventoryProducts.length === 0 ? (
              <p className="card-text">
                No excess inventory flagged based on your current stock and
                available demand estimates.
              </p>
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>Current Stock</th>
                      <th>Est. 30-Day Demand</th>
                      <th>Est. Days of Supply</th>
                      <th>Excess Units (&gt;30d)</th>
                      <th>Tied-Up Excess Value</th>
                      <th>Demand Basis</th>
                    </tr>
                  </thead>
                  <tbody>
                    {insights.excessInventoryProducts.map((item) => (
                      <tr key={item.id} className="inv-row-low-stock">
                        <td>
                          <div className="dash-table-primary">
                            {item.productName}
                          </div>
                          <div className="dash-table-secondary">
                            {item.category}
                          </div>
                        </td>
                        <td>
                          <strong>{item.currentStock}</strong>
                        </td>
                        <td>{item.estimated30DayDemand} units</td>
                        <td>
                          <span className="badge badge-amber">
                            {item.daysOfSupply} days
                          </span>
                        </td>
                        <td>{item.excessUnits} units</td>
                        <td>
                          <strong>
                            {currencyFormatter.format(item.excessStockValue)}
                          </strong>
                        </td>
                        <td>
                          <span className="dash-table-secondary">
                            {item.demandSource}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
