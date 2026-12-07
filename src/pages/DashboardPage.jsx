import React, { useEffect, useState } from 'react';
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
  demoInventoryDistribution,
  demoLowStockAlerts,
  demoProductDemand,
  demoRecentActivity,
  demoSalesOverview,
  demoSummaryStats,
} from '../data/demoDashboardData';

const statIcons = {
  'total-products': <BoxesIcon />,
  'inventory-value': <DollarSignIcon />,
  'low-stock': <AlertTriangleIcon />,
  'estimated-sales': <TrendUpIcon />,
};

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const [viewMode, setViewMode] = useState('demo');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 350);

    return () => clearTimeout(timer);
  }, []);

  const handleModeChange = (nextMode) => {
    if (nextMode === viewMode) return;
    setIsLoading(true);
    setViewMode(nextMode);
    setTimeout(() => {
      setIsLoading(false);
    }, 250);
  };

  const displayName =
    currentUser?.displayName ||
    currentUser?.email?.split('@')[0] ||
    'Store Owner';

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Inventory Analytics Dashboard</h1>
          <p className="dash-page-subtitle">
            Store overview for {displayName}. Sample metrics below are clearly
            marked as <strong>Demo Data</strong>.
          </p>
        </div>

        <div className="dash-mode-toggle" role="group" aria-label="Dashboard view mode">
          <button
            type="button"
            className={`dash-mode-btn${viewMode === 'demo' ? ' dash-mode-btn-active' : ''}`}
            onClick={() => handleModeChange('demo')}
          >
            Demo Data
          </button>
          <button
            type="button"
            className={`dash-mode-btn${viewMode === 'empty' ? ' dash-mode-btn-active' : ''}`}
            onClick={() => handleModeChange('empty')}
          >
            Empty State
          </button>
        </div>
      </div>

      {viewMode === 'demo' && !isLoading && (
        <div className="dash-demo-banner" role="note">
          <span className="demo-pill">Demo Data</span>
          <span>
            Showing sample retail analytics for preview purposes. Upload your
            own CSV sales records later to replace demo figures with your store
            data.
          </span>
        </div>
      )}

      {isLoading ? (
        <LoadingSkeleton />
      ) : viewMode === 'empty' ? (
        <div className="dash-card">
          <EmptyState
            secondaryAction={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleModeChange('demo')}
              >
                Load Demo Preview
              </button>
            }
          />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <section className="dash-stats-grid" aria-label="Dashboard summary statistics">
            {demoSummaryStats.map((stat) => (
              <StatCard
                key={stat.id}
                label={stat.label}
                value={stat.value}
                note={stat.note}
                accent={stat.accent}
                icon={statIcons[stat.id]}
                badgeText="Demo"
              />
            ))}
          </section>

          {/* Top Charts Row */}
          <section className="dash-charts-grid" aria-label="Sales and inventory charts">
            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">Sales Overview</h2>
                  <p className="dash-card-subtitle">
                    Sample weekly sales vs. projected baseline
                  </p>
                </div>
                <span className="demo-pill">Demo Data</span>
              </div>

              <div className="dash-chart-box">
                <ResponsiveContainer width="100%" height={270}>
                  <LineChart
                    data={demoSalesOverview}
                    margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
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
                      dataKey="sales"
                      name="Sample Sales ($)"
                      stroke="#0f2942"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="projected"
                      name="Demo Projection ($)"
                      stroke="#0d9488"
                      strokeWidth={2.5}
                      strokeDasharray="5 5"
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">Inventory Distribution</h2>
                  <p className="dash-card-subtitle">
                    Sample unit breakdown across categories
                  </p>
                </div>
                <span className="demo-pill">Demo Data</span>
              </div>

              <div className="dash-chart-box">
                <ResponsiveContainer width="100%" height={270}>
                  <PieChart>
                    <Pie
                      data={demoInventoryDistribution}
                      dataKey="units"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={92}
                      paddingAngle={3}
                    >
                      {demoInventoryDistribution.map((entry) => (
                        <Cell key={entry.category} fill={entry.fill} />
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
            </article>
          </section>

          {/* Product Demand Overview */}
          <section className="dash-card dash-section-gap" aria-label="Product demand overview">
            <div className="dash-card-header">
              <div>
                <h2 className="dash-card-title">Product Demand Overview</h2>
                <p className="dash-card-subtitle">
                  Sample comparison of current stock vs. weekly item demand
                </p>
              </div>
              <span className="demo-pill">Demo Data</span>
            </div>

            <div className="dash-chart-box">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={demoProductDemand}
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
                    name="Demo Weekly Demand (Units)"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Low-Stock Alerts & Recent Inventory Activity */}
          <section className="dash-bottom-grid" aria-label="Alerts and recent activity">
            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">Low-Stock Alerts</h2>
                  <p className="dash-card-subtitle">
                    Sample products below target stock thresholds
                  </p>
                </div>
                <span className="demo-pill">Demo Data</span>
              </div>

              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Stock</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {demoLowStockAlerts.map((item) => (
                      <tr key={item.sku}>
                        <td>
                          <div className="dash-table-primary">{item.name}</div>
                          <div className="dash-table-secondary">{item.sku}</div>
                        </td>
                        <td>{item.category}</td>
                        <td>
                          {item.inStock} / {item.reorderLevel}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              item.status === 'Low Stock'
                                ? 'badge-amber'
                                : 'badge-teal'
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
            </article>

            <article className="dash-card">
              <div className="dash-card-header">
                <div>
                  <h2 className="dash-card-title">Recent Inventory Activity</h2>
                  <p className="dash-card-subtitle">
                    Sample log of recent stock events
                  </p>
                </div>
                <span className="demo-pill">Demo Data</span>
              </div>

              <ul className="dash-activity-list">
                {demoRecentActivity.map((event) => (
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
            </article>
          </section>
        </>
      )}
    </div>
  );
}
