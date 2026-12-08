import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import LoadingSkeleton from '../components/dashboard/LoadingSkeleton';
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
  DEFAULT_REORDER_SETTINGS,
  subscribeToReorderSettings,
} from '../services/settingsService';
import { buildProductForecasts } from '../utils/demandForecast';
import { buildProfitAndInventoryInsights } from '../utils/profitInsights';
import { buildSmartReorderPlan } from '../utils/smartReorder';

const PIE_COLORS = ['#0f2942', '#0d9488', '#10b981', '#3b82f6', '#14b8a6', '#64748b'];

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function getTimestampMs(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  return 0;
}

export default function DashboardPage() {
  const { currentUser } = useAuth();

  const [products, setProducts] = useState([]);
  const [salesRecords, setSalesRecords] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_REORDER_SETTINGS);

  const [productsLoaded, setProductsLoaded] = useState(false);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!currentUser?.uid) return undefined;

    setProductsLoaded(false);
    setSalesLoaded(false);
    setSettingsLoaded(false);
    setLoadError('');

    const onError = (error) => {
      setLoadError(
        getFirestoreErrorMessage(
          error,
          'Could not load dashboard analytics from Cloud Firestore.'
        )
      );
      setProductsLoaded(true);
      setSalesLoaded(true);
      setSettingsLoaded(true);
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

    const unsubSettings = subscribeToReorderSettings(
      currentUser.uid,
      (data) => {
        setSettings(data);
        setSettingsLoaded(true);
      },
      onError
    );

    return () => {
      unsubProducts();
      unsubSales();
      unsubSettings();
    };
  }, [currentUser?.uid, retryToken]);

  const loading = !productsLoaded || !salesLoaded || !settingsLoaded;

  const displayName =
    currentUser?.displayName ||
    currentUser?.email?.split('@')[0] ||
    'Store Owner';

  const insights = useMemo(
    () => buildProfitAndInventoryInsights(products, salesRecords),
    [products, salesRecords]
  );

  const forecasts = useMemo(
    () => buildProductForecasts(salesRecords),
    [salesRecords]
  );

  const reorderPlan = useMemo(
    () => buildSmartReorderPlan(products, salesRecords, settings),
    [products, salesRecords, settings]
  );

  const lowStockCount = useMemo(
    () =>
      products.filter(
        (item) => Number(item.currentStock) <= Number(item.minStock)
      ).length,
    [products]
  );

  const criticalReorderCount = useMemo(
    () => reorderPlan.filter((item) => item.alertStatus === 'Critical').length,
    [reorderPlan]
  );

  const forecast7DayTotal = useMemo(() => {
    const ready = forecasts.filter((item) => item.hasEnoughHistory);
    if (ready.length === 0) return null;
    const sum = ready.reduce((acc, item) => acc + (item.predicted7Day || 0), 0);
    return Math.round(sum * 10) / 10;
  }, [forecasts]);

  const productDemandData = useMemo(() => {
    const forecastMap = new Map(forecasts.map((f) => [f.key, f]));

    return products.slice(0, 8).map((prod) => {
      const name = String(prod.name || '').trim();
      const fc = forecastMap.get(name.toLowerCase());
      const weeklyDemand = fc?.hasEnoughHistory
        ? fc.predicted7Day
        : fc
        ? Math.round(fc.historicalAverage * 7 * 10) / 10
        : Math.round((Number(prod.dailySales) || 0) * 7 * 10) / 10;

      return {
        product: name.length > 14 ? `${name.slice(0, 13)}…` : name,
        currentStock: Number(prod.currentStock) || 0,
        weeklyDemand,
      };
    });
  }, [products, forecasts]);

  const alertRows = useMemo(() => {
    const reorderAlerts = reorderPlan.filter(
      (item) => item.alertStatus === 'Critical' || item.alertStatus === 'Low'
    );
    if (reorderAlerts.length > 0) {
      return reorderAlerts.slice(0, 6).map((item) => ({
        id: item.id,
        name: item.productName,
        category: item.category,
        stockLabel: `${item.currentStock} / RP ${item.reorderPoint}`,
        status: item.alertStatus,
      }));
    }

    return products
      .filter((p) => Number(p.currentStock) <= Number(p.minStock))
      .slice(0, 6)
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        stockLabel: `${p.currentStock} / Min ${p.minStock}`,
        status: 'Low Stock',
      }));
  }, [reorderPlan, products]);

  const recentActivity = useMemo(() => {
    const events = [];

    products.forEach((prod) => {
      const ms = getTimestampMs(prod.updatedAt) || getTimestampMs(prod.createdAt);
      const isLow = Number(prod.currentStock) <= Number(prod.minStock);
      events.push({
        id: `prod-${prod.id}`,
        sortMs: ms,
        title: `Inventory: ${prod.name}`,
        detail: `${prod.currentStock} units in stock (${prod.category})`,
        time: ms ? new Date(ms).toLocaleDateString() : 'Saved in Firestore',
        tone: isLow ? 'amber' : 'green',
      });
    });

    salesRecords.forEach((sale) => {
      const ms = getTimestampMs(sale.uploadedAt);
      events.push({
        id: `sale-${sale.id}`,
        sortMs: ms,
        title: `Sale recorded: ${sale.product_name}`,
        detail: `${sale.quantity_sold} units on ${sale.date}`,
        time: sale.date || (ms ? new Date(ms).toLocaleDateString() : 'Firestore'),
        tone: 'teal',
      });
    });

    return events.sort((a, b) => b.sortMs - a.sortMs).slice(0, 6);
  }, [products, salesRecords]);

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Inventory Analytics Dashboard</h1>
          <p className="dash-page-subtitle">
            Live Cloud Firestore store overview for {displayName}.
          </p>
        </div>

        <div className="ask-header-actions">
          <Link to="/dashboard/inventory" className="btn btn-secondary">
            Manage Inventory
          </Link>
          <Link to="/dashboard/upload" className="btn btn-primary">
            Upload Sales CSV
          </Link>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton />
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
            title="Your Store Workspace Is Empty"
            description="Add products in Inventory Management or upload your CSV sales history to see real analytics, demand forecasts, and reorder alerts."
            actionLabel="Upload Sales Data"
            actionTo="/dashboard/upload"
            secondaryAction={
              <Link to="/dashboard/inventory" className="btn btn-secondary">
                Add Products
              </Link>
            }
          />
        </div>
      ) : (
        <>
          {/* Live Summary Cards */}
          <section
            className="dash-stats-grid"
            aria-label="Dashboard summary statistics"
          >
            <StatCard
              label="Total Products"
              value={String(insights.totalProducts)}
              note="Active SKUs in Firestore"
              accent="navy"
              icon={<BoxesIcon />}
            />
            <StatCard
              label="Total Inventory Value"
              value={currencyFormatter.format(insights.totalInventoryValue)}
              note="Current stock × unit price"
              accent="teal"
              icon={<DollarSignIcon />}
            />
            <StatCard
              label="Low Stock / Reorder"
              value={String(Math.max(lowStockCount, criticalReorderCount))}
              note={`${lowStockCount} below min · ${criticalReorderCount} critical reorder`}
              accent="amber"
              icon={<AlertTriangleIcon />}
            />
            <StatCard
              label="Recorded Sales"
              value={`${insights.totalUnitsSold} units`}
              note={
                forecast7DayTotal !== null
                  ? `7-day forecast est: ${forecast7DayTotal} units`
                  : `Gross sales: ${currencyFormatter.format(
                      insights.totalGrossSalesValue
                    )}`
              }
              accent="green"
              icon={<TrendUpIcon />}
            />
          </section>

          {/* Top Charts Row */}
          <section
            className="dash-charts-grid"
            aria-label="Sales and inventory charts"
          >
            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">Sales Overview</h2>
                  <p className="dash-card-subtitle">
                    Actual daily units sold from Cloud Firestore
                  </p>
                </div>
                <span className="badge badge-green">
                  {insights.salesTrends.length} date(s)
                </span>
              </div>

              {insights.salesTrends.length === 0 ? (
                <EmptyState
                  title="No Sales History Yet"
                  description="Upload a CSV file under Upload Sales Data to display sales trends."
                  actionLabel="Upload Sales Data"
                  actionTo="/dashboard/upload"
                />
              ) : (
                <div className="dash-chart-box">
                  <ResponsiveContainer width="100%" height={270}>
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
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          borderColor: '#e2e8f0',
                          borderRadius: '10px',
                        }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="unitsSold"
                        name="Units Sold"
                        stroke="#0f2942"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>

            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">Inventory Distribution</h2>
                  <p className="dash-card-subtitle">
                    Stock units across store categories
                  </p>
                </div>
                <span className="badge badge-teal">
                  {insights.categoryInventory.length} category(s)
                </span>
              </div>

              {insights.categoryInventory.length === 0 ? (
                <EmptyState
                  title="No Inventory Categories"
                  description="Add products in Inventory Management to see category distribution."
                  actionLabel="Add Products"
                  actionTo="/dashboard/inventory"
                />
              ) : (
                <div className="dash-chart-box">
                  <ResponsiveContainer width="100%" height={270}>
                    <PieChart>
                      <Pie
                        data={insights.categoryInventory}
                        dataKey="totalUnits"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={92}
                        paddingAngle={3}
                      >
                        {insights.categoryInventory.map((entry, idx) => (
                          <Cell
                            key={entry.category}
                            fill={PIE_COLORS[idx % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          borderColor: '#e2e8f0',
                          borderRadius: '10px',
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>
          </section>

          {/* Product Demand Overview */}
          {productDemandData.length > 0 && (
            <section
              className="dash-card dash-section-gap"
              aria-label="Product demand overview"
            >
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">Product Demand Overview</h2>
                  <p className="dash-card-subtitle">
                    Current stock vs. estimated 7-day demand from your
                    forecasts and inventory rates
                  </p>
                </div>
                <Link to="/dashboard/forecast" className="btn btn-ghost">
                  View Forecasts
                </Link>
              </div>

              <div className="dash-chart-box">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                    data={productDemandData}
                    margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="product" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '10px',
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="currentStock"
                      name="Current Stock (Units)"
                      fill="#0f2942"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="weeklyDemand"
                      name="Est. 7-Day Demand (Units)"
                      fill="#10b981"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {/* Low-Stock Alerts & Recent Activity */}
          <section
            className="dash-bottom-grid"
            aria-label="Alerts and recent activity"
          >
            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">
                    Low-Stock &amp; Reorder Alerts
                  </h2>
                  <p className="dash-card-subtitle">
                    Items below minimum stock or reorder threshold
                  </p>
                </div>
                <Link to="/dashboard/reorder" className="btn btn-ghost">
                  Smart Reorder
                </Link>
              </div>

              {alertRows.length === 0 ? (
                <p className="card-text">
                  All products are currently above minimum stock and reorder
                  thresholds.
                </p>
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Stock / Threshold</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {alertRows.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="dash-table-primary">
                              {item.name}
                            </div>
                          </td>
                          <td>{item.category}</td>
                          <td>{item.stockLabel}</td>
                          <td>
                            <span
                              className={`badge ${
                                item.status === 'Critical'
                                  ? 'badge-danger'
                                  : 'badge-amber'
                              }`}
                            >
                              {item.status}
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
                    Recent Inventory &amp; Sales Activity
                  </h2>
                  <p className="dash-card-subtitle">
                    Latest updates stored in Cloud Firestore
                  </p>
                </div>
              </div>

              {recentActivity.length === 0 ? (
                <p className="card-text">No recent Firestore activity yet.</p>
              ) : (
                <ul className="dash-activity-list">
                  {recentActivity.map((event) => (
                    <li key={event.id} className="dash-activity-item">
                      <span className={`status-dot ${event.tone}`} />
                      <div className="dash-activity-body">
                        <div className="dash-activity-title">{event.title}</div>
                        <p className="dash-activity-detail">{event.detail}</p>
                        <span className="dash-activity-time">{event.time}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </section>
        </>
      )}
    </div>
  );
}
