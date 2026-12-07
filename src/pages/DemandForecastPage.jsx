import React, { useEffect, useMemo, useState } from 'react';
import {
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
  BarChartIcon,
  BoxesIcon,
  SearchIcon,
  TrendUpIcon,
} from '../components/Icons';
import { getFirestoreErrorMessage } from '../services/productService';
import { subscribeToAllSales } from '../services/salesService';
import {
  buildProductForecasts,
  MIN_HISTORY_RECORDS,
} from '../utils/demandForecast';

function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  const actualEntry = payload.find((item) => item.dataKey === 'actualSales');
  const forecastEntry = payload.find((item) => item.dataKey === 'forecastSales');

  const hasActual = actualEntry && actualEntry.value !== null && actualEntry.value !== undefined;
  const hasForecast =
    forecastEntry && forecastEntry.value !== null && forecastEntry.value !== undefined;

  return (
    <div className="forecast-tooltip">
      <div className="forecast-tooltip-date">{label}</div>
      {hasActual && (
        <div className="forecast-tooltip-row">
          <span className="status-dot navy" />
          <span>Actual Historical Sales:</span>
          <strong>{actualEntry.value} units</strong>
        </div>
      )}
      {hasForecast && !hasActual && (
        <div className="forecast-tooltip-row">
          <span className="status-dot teal" />
          <span>Forecast Estimate:</span>
          <strong>{forecastEntry.value} units/day</strong>
        </div>
      )}
    </div>
  );
}

export default function DemandForecastPage() {
  const { currentUser } = useAuth();

  const [salesRecords, setSalesRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProductKey, setSelectedProductKey] = useState('');

  useEffect(() => {
    if (!currentUser?.uid) return undefined;

    setLoading(true);
    setLoadError('');

    const unsubscribe = subscribeToAllSales(
      currentUser.uid,
      (items) => {
        setSalesRecords(items);
        setLoading(false);
        setLoadError('');
      },
      (error) => {
        setLoadError(
          getFirestoreErrorMessage(
            error,
            'Failed to load sales history from Cloud Firestore.'
          )
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser?.uid, retryToken]);

  const productForecasts = useMemo(
    () => buildProductForecasts(salesRecords),
    [salesRecords]
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(productForecasts.map((item) => item.category).filter(Boolean))
    ).sort();
    return ['All', ...unique];
  }, [productForecasts]);

  const filteredForecasts = useMemo(() => {
    const queryText = searchTerm.trim().toLowerCase();

    return productForecasts.filter((item) => {
      const matchesName = item.productName.toLowerCase().includes(queryText);
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      return matchesName && matchesCategory;
    });
  }, [productForecasts, searchTerm, selectedCategory]);

  useEffect(() => {
    if (filteredForecasts.length === 0) {
      setSelectedProductKey('');
      return;
    }

    const stillVisible = filteredForecasts.some(
      (item) => item.key === selectedProductKey
    );

    if (!stillVisible) {
      const firstForecastable = filteredForecasts.find(
        (item) => item.hasEnoughHistory
      );
      setSelectedProductKey(
        (firstForecastable || filteredForecasts[0]).key
      );
    }
  }, [filteredForecasts, selectedProductKey]);

  const activeForecast = useMemo(
    () =>
      filteredForecasts.find((item) => item.key === selectedProductKey) ||
      filteredForecasts[0] ||
      null,
    [filteredForecasts, selectedProductKey]
  );

  const summary = useMemo(() => {
    const readyItems = productForecasts.filter((item) => item.hasEnoughHistory);
    const insufficientItems = productForecasts.filter(
      (item) => !item.hasEnoughHistory
    );
    const total7DayEstimate = readyItems.reduce(
      (sum, item) => sum + (item.predicted7Day || 0),
      0
    );

    return {
      totalProducts: productForecasts.length,
      readyCount: readyItems.length,
      insufficientCount: insufficientItems.length,
      total7DayEstimate: Math.round(total7DayEstimate * 10) / 10,
    };
  }, [productForecasts]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
  };

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Demand Forecasting</h1>
          <p className="dash-page-subtitle">
            Moving-average demand estimates calculated from your uploaded Cloud
            Firestore sales records.
          </p>
        </div>
      </div>

      {/* Methodology & Estimate Disclaimer */}
      <div className="dash-demo-banner" role="note">
        <span className="demo-pill">Moving Average</span>
        <span>
          Forecasts are calculated per product using a trailing moving average
          (up to the last 7 recorded sales dates) and require at least{' '}
          <strong>{MIN_HISTORY_RECORDS}</strong> dated sales records. All
          forecasts are estimates based solely on available historical data.
        </span>
      </div>

      {loading ? (
        <div className="dash-card inv-loading-state" aria-busy="true">
          <span className="spinner spinner-lg" aria-hidden="true" />
          <p className="auth-subtitle">
            Analysing your historical sales records from Cloud Firestore...
          </p>
        </div>
      ) : loadError ? (
        <div className="dash-card inv-error-state" role="alert">
          <div className="auth-alert auth-alert-error" style={{ justifyContent: 'center' }}>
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
      ) : productForecasts.length === 0 ? (
        <div className="dash-card">
          <EmptyState
            title="No Historical Sales Data Found"
            description="Upload a CSV of your store's past sales so StockWise AI can analyse historical patterns and calculate 7-day and 30-day demand forecasts."
            actionLabel="Upload Sales Data"
            actionTo="/dashboard/upload"
          />
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <section className="dash-stats-grid" aria-label="Forecast summary">
            <StatCard
              label="Tracked Products"
              value={String(summary.totalProducts)}
              note="Products found in sales history"
              accent="navy"
              icon={<BoxesIcon />}
            />
            <StatCard
              label="Forecast Ready"
              value={String(summary.readyCount)}
              note={`Products with ${MIN_HISTORY_RECORDS}+ sales dates`}
              accent="green"
              icon={<TrendUpIcon />}
            />
            <StatCard
              label="Insufficient History"
              value={String(summary.insufficientCount)}
              note={`Need at least ${MIN_HISTORY_RECORDS} dated records`}
              accent="amber"
              icon={<AlertTriangleIcon />}
            />
            <StatCard
              label="Est. 7-Day Units"
              value={
                summary.readyCount > 0 ? String(summary.total7DayEstimate) : '—'
              }
              note="Sum across forecast-ready products"
              accent="teal"
              icon={<BarChartIcon />}
            />
          </section>

          {/* Search & Category Filters */}
          <section className="dash-card dash-section-gap">
            <div className="inv-toolbar" style={{ marginBottom: 0 }}>
              <div className="inv-search-wrap">
                <span className="inv-search-icon">
                  <SearchIcon size={17} />
                </span>
                <input
                  type="search"
                  className="form-input inv-search-input"
                  placeholder="Search products by name..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  aria-label="Search forecast products by name"
                />
              </div>

              <div className="inv-filter-wrap">
                <label htmlFor="forecast-category" className="inv-filter-label">
                  Category:
                </label>
                <select
                  id="forecast-category"
                  className="form-input inv-filter-select"
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {filteredForecasts.length === 0 ? (
            <div className="dash-card">
              <EmptyState
                title="No Matching Products"
                description="No products in your sales history matched the current search or category filter."
                actionTo={null}
                secondaryAction={
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleClearFilters}
                  >
                    Clear Filters
                  </button>
                }
              />
            </div>
          ) : (
            <>
              {/* Recharts Actual vs Forecast Chart */}
              {activeForecast && (
                <section className="dash-card dash-section-gap" aria-label="Demand forecast chart">
                  <div className="dash-card-header forecast-chart-header">
                    <div>
                      <h2 className="dash-card-title">
                        Historical Sales &amp; Predicted Demand:{' '}
                        {activeForecast.productName}
                      </h2>
                      <p className="dash-card-subtitle">
                        Solid navy line shows actual recorded sales; dashed teal
                        line shows the 7-day moving-average estimate.
                      </p>
                    </div>

                    <div className="inv-filter-wrap">
                      <label htmlFor="forecast-product-select" className="inv-filter-label">
                        Product:
                      </label>
                      <select
                        id="forecast-product-select"
                        className="form-input inv-filter-select"
                        value={activeForecast.key}
                        onChange={(event) => setSelectedProductKey(event.target.value)}
                      >
                        {filteredForecasts.map((item) => (
                          <option key={item.key} value={item.key}>
                            {item.productName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="dash-chart-box">
                    <ResponsiveContainer width="100%" height={290}>
                      <LineChart
                        data={activeForecast.chartData}
                        margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                        <Tooltip content={<ForecastTooltip />} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="actualSales"
                          name="Actual Historical Sales"
                          stroke="#0f2942"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: '#0f2942' }}
                          connectNulls={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="forecastSales"
                          name="Predicted Demand (Estimate)"
                          stroke="#0d9488"
                          strokeWidth={2.5}
                          strokeDasharray="6 5"
                          dot={{ r: 4, fill: '#0d9488' }}
                          connectNulls={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div
                    className={`forecast-explanation-box ${
                      activeForecast.hasEnoughHistory
                        ? 'forecast-explanation-ready'
                        : 'forecast-explanation-warn'
                    }`}
                  >
                    <strong>How this forecast was calculated: </strong>
                    <span>{activeForecast.explanation}</span>
                  </div>
                </section>
              )}

              {/* Per-Product Forecast Table */}
              <section className="dash-card" aria-label="Per-product demand forecast table">
                <div className="dash-card-header">
                  <div>
                    <h2 className="dash-card-title">Product Forecast Breakdown</h2>
                    <p className="dash-card-subtitle">
                      Click any product row to inspect its chart and calculation
                      formula above.
                    </p>
                  </div>
                  <span className="badge badge-teal">
                    {filteredForecasts.length} product(s)
                  </span>
                </div>

                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Product Name</th>
                        <th>Category</th>
                        <th>Recorded Days</th>
                        <th>Historical Avg / Day</th>
                        <th>Predicted 7-Day</th>
                        <th>Predicted 30-Day</th>
                        <th>Status / Calculation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredForecasts.map((item) => {
                        const isSelected = activeForecast?.key === item.key;

                        return (
                          <tr
                            key={item.key}
                            className={`forecast-table-row${
                              isSelected ? ' forecast-row-selected' : ''
                            }${
                              !item.hasEnoughHistory ? ' inv-row-low-stock' : ''
                            }`}
                            onClick={() => setSelectedProductKey(item.key)}
                          >
                            <td>
                              <div className="dash-table-primary">
                                {item.productName}
                              </div>
                            </td>
                            <td>
                              <span className="inv-category-tag">
                                {item.category}
                              </span>
                            </td>
                            <td>{item.historyCount} day(s)</td>
                            <td>
                              <strong>{item.historicalAverage}</strong> units/day
                            </td>
                            <td>
                              {item.hasEnoughHistory ? (
                                <strong>{item.predicted7Day} units</strong>
                              ) : (
                                <span className="dash-table-secondary">—</span>
                              )}
                            </td>
                            <td>
                              {item.hasEnoughHistory ? (
                                <strong>{item.predicted30Day} units</strong>
                              ) : (
                                <span className="dash-table-secondary">—</span>
                              )}
                            </td>
                            <td>
                              {item.hasEnoughHistory ? (
                                <span className="badge badge-green">
                                  {item.windowSize}-Day Moving Avg
                                </span>
                              ) : (
                                <span className="badge badge-amber">
                                  Insufficient History
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
