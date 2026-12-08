import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  DollarSignIcon,
  RefreshCwIcon,
  SearchIcon,
  SettingsIcon,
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
import { buildSmartReorderPlan } from '../utils/smartReorder';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function getAlertBadgeClass(status) {
  if (status === 'Critical') return 'badge-danger';
  if (status === 'Low') return 'badge-amber';
  if (status === 'Healthy') return 'badge-green';
  return 'badge-muted';
}

export default function SmartReorderPage() {
  const { currentUser } = useAuth();

  const [products, setProducts] = useState([]);
  const [salesRecords, setSalesRecords] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_REORDER_SETTINGS);

  const [productsLoaded, setProductsLoaded] = useState(false);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedProductId, setSelectedProductId] = useState('');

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
          'Failed to load inventory, sales, or settings from Cloud Firestore.'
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

  const reorderRows = useMemo(
    () => buildSmartReorderPlan(products, salesRecords, settings),
    [products, salesRecords, settings]
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(reorderRows.map((row) => row.category).filter(Boolean))
    ).sort();
    return ['All', ...unique];
  }, [reorderRows]);

  const filteredRows = useMemo(() => {
    const queryText = searchTerm.trim().toLowerCase();

    return reorderRows.filter((row) => {
      const matchesName = row.productName.toLowerCase().includes(queryText);
      const matchesCategory =
        selectedCategory === 'All' || row.category === selectedCategory;
      const matchesStatus =
        selectedStatus === 'All' || row.alertStatus === selectedStatus;

      return matchesName && matchesCategory && matchesStatus;
    });
  }, [reorderRows, searchTerm, selectedCategory, selectedStatus]);

  useEffect(() => {
    if (filteredRows.length === 0) {
      setSelectedProductId('');
      return;
    }

    const stillPresent = filteredRows.some((row) => row.id === selectedProductId);
    if (!stillPresent) {
      setSelectedProductId(filteredRows[0].id);
    }
  }, [filteredRows, selectedProductId]);

  const activeRow = useMemo(
    () =>
      filteredRows.find((row) => row.id === selectedProductId) ||
      filteredRows[0] ||
      null,
    [filteredRows, selectedProductId]
  );

  const summary = useMemo(() => {
    let criticalCount = 0;
    let lowCount = 0;
    let healthyCount = 0;
    let totalOrderCost = 0;

    reorderRows.forEach((row) => {
      if (row.alertStatus === 'Critical') {
        criticalCount += 1;
        totalOrderCost += Number(row.estimatedReorderCost) || 0;
      } else if (row.alertStatus === 'Low') {
        lowCount += 1;
      } else if (row.alertStatus === 'Healthy') {
        healthyCount += 1;
      }
    });

    return {
      criticalCount,
      lowCount,
      healthyCount,
      totalOrderCost,
    };
  }, [reorderRows]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedStatus('All');
  };

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Smart Reordering</h1>
          <p className="dash-page-subtitle">
            Reorder points and order quantities computed from Cloud Firestore
            inventory, demand forecasts, and store lead-time settings.
          </p>
        </div>

        <Link to="/dashboard/settings" className="btn btn-secondary">
          <SettingsIcon size={17} />
          Configure Lead Time &amp; Safety Stock
        </Link>
      </div>

      {/* Formula & Active Settings Banner */}
      <div className="dash-demo-banner reorder-settings-banner" role="note">
        <div className="reorder-banner-text">
          <span className="demo-pill">Active Rules</span>
          <span>
            Supplier Lead Time: <strong>{settings.supplierLeadTimeDays} day(s)</strong>{' '}
            · Safety Stock: <strong>{settings.safetyStockPercent}%</strong> ·{' '}
            <code>
              Reorder Point = (Avg Daily Sales × Lead Time) + Safety Stock
            </code>
          </span>
        </div>
      </div>

      {loading ? (
        <div className="dash-card inv-loading-state" aria-busy="true">
          <span className="spinner spinner-lg" aria-hidden="true" />
          <p className="auth-subtitle">
            Loading inventory, demand forecasts, and reorder settings...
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
      ) : reorderRows.length === 0 ? (
        <div className="dash-card">
          <EmptyState
            title="No Inventory Products Found"
            description="Add products in Inventory Management and upload sales data so StockWise AI can calculate reorder points and order quantities."
            actionLabel="Go to Inventory Management"
            actionTo="/dashboard/inventory"
          />
        </div>
      ) : (
        <>
          {/* Smart Alert Summary Cards */}
          <section className="dash-stats-grid" aria-label="Reorder summary">
            <StatCard
              label="Critical Alerts"
              value={String(summary.criticalCount)}
              note="Stock is below reorder point"
              accent="danger"
              icon={<AlertTriangleIcon />}
            />
            <StatCard
              label="Low Stock Alerts"
              value={String(summary.lowCount)}
              note="Approaching reorder point"
              accent="amber"
              icon={<RefreshCwIcon />}
            />
            <StatCard
              label="Healthy Stock"
              value={String(summary.healthyCount)}
              note="Sufficient stock available"
              accent="green"
              icon={<CheckCircleIcon />}
            />
            <StatCard
              label="Est. Reorder Cost"
              value={currencyFormatter.format(summary.totalOrderCost)}
              note="Recommended order value"
              accent="teal"
              icon={<DollarSignIcon />}
            />
          </section>

          {/* Search, Category & Alert Filters */}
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
                  aria-label="Search reorder products by name"
                />
              </div>

              <div className="inv-filter-wrap">
                <label htmlFor="reorder-category" className="inv-filter-label">
                  Category:
                </label>
                <select
                  id="reorder-category"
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

              <div className="inv-filter-wrap">
                <label htmlFor="reorder-status" className="inv-filter-label">
                  Alert:
                </label>
                <select
                  id="reorder-status"
                  className="form-input inv-filter-select"
                  value={selectedStatus}
                  onChange={(event) => setSelectedStatus(event.target.value)}
                >
                  <option value="All">All Alerts</option>
                  <option value="Critical">Critical</option>
                  <option value="Low">Low</option>
                  <option value="Healthy">Healthy</option>
                  <option value="No Data">No Sales Data</option>
                </select>
              </div>
            </div>
          </section>

          {filteredRows.length === 0 ? (
            <div className="dash-card">
              <EmptyState
                title="No Matching Products"
                description="No products matched your current search, category, or alert filter."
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
              {/* Reorder Table */}
              <section className="dash-card dash-section-gap" aria-label="Reorder recommendations table">
                <div className="dash-card-header">
                  <div>
                    <h2 className="dash-card-title">Reorder Recommendations</h2>
                    <p className="dash-card-subtitle">
                      Click any product row to view its step-by-step calculation
                      breakdown below.
                    </p>
                  </div>
                  <span className="badge badge-teal">
                    {filteredRows.length} product(s)
                  </span>
                </div>

                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Product Name</th>
                        <th>Current Stock</th>
                        <th>Avg Daily Sales</th>
                        <th>Lead Time</th>
                        <th>Reorder Point</th>
                        <th>Recommended Qty</th>
                        <th>Est. Reorder Cost</th>
                        <th>Alert Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRows.map((row) => {
                        const isSelected = activeRow?.id === row.id;

                        return (
                          <tr
                            key={row.id}
                            className={`forecast-table-row${
                              isSelected ? ' forecast-row-selected' : ''
                            }${
                              row.alertStatus === 'Critical'
                                ? ' reorder-row-critical'
                                : row.alertStatus === 'Low'
                                ? ' inv-row-low-stock'
                                : ''
                            }`}
                            onClick={() => setSelectedProductId(row.id)}
                          >
                            <td>
                              <div className="dash-table-primary">
                                {row.productName}
                              </div>
                              <div className="dash-table-secondary">
                                {row.category} · {row.demandSource}
                              </div>
                            </td>
                            <td>
                              <strong>{row.currentStock}</strong>
                            </td>
                            <td>
                              {row.avgDailySales !== null ? (
                                `${row.avgDailySales} / day`
                              ) : (
                                <span className="dash-table-secondary">—</span>
                              )}
                            </td>
                            <td>{row.leadTimeDays} day(s)</td>
                            <td>
                              {row.reorderPoint !== null ? (
                                <strong>{row.reorderPoint}</strong>
                              ) : (
                                <span className="dash-table-secondary">—</span>
                              )}
                            </td>
                            <td>
                              {row.recommendedOrderQty !== null ? (
                                <strong>{row.recommendedOrderQty} units</strong>
                              ) : (
                                <span className="dash-table-secondary">—</span>
                              )}
                            </td>
                            <td>
                              {row.estimatedReorderCost !== null ? (
                                currencyFormatter.format(row.estimatedReorderCost)
                              ) : (
                                <span className="dash-table-secondary">—</span>
                              )}
                            </td>
                            <td>
                              <span
                                className={`badge ${getAlertBadgeClass(
                                  row.alertStatus
                                )}`}
                              >
                                {row.alertStatus}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Selected Product Calculation Explanation */}
              {activeRow && (
                <section
                  className="dash-card"
                  aria-label="Calculation explanation"
                >
                  <div className="dash-card-header" style={{ marginBottom: 12 }}>
                    <div>
                      <h2 className="dash-card-title">
                        Calculation Breakdown: {activeRow.productName}
                      </h2>
                      <p className="dash-card-subtitle">
                        Demand source: {activeRow.demandSource} · Unit price:{' '}
                        {currencyFormatter.format(activeRow.unitPrice)}
                      </p>
                    </div>
                    <span
                      className={`badge ${getAlertBadgeClass(
                        activeRow.alertStatus
                      )}`}
                    >
                      {activeRow.alertStatus}
                    </span>
                  </div>

                  <div
                    className={`forecast-explanation-box ${
                      activeRow.alertStatus === 'Critical'
                        ? 'reorder-explanation-critical'
                        : activeRow.alertStatus === 'Low' ||
                          activeRow.alertStatus === 'No Data'
                        ? 'forecast-explanation-warn'
                        : 'forecast-explanation-ready'
                    }`}
                    style={{ marginTop: 0 }}
                  >
                    <strong>Formula applied: </strong>
                    <span>{activeRow.explanation}</span>
                  </div>
                </section>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
