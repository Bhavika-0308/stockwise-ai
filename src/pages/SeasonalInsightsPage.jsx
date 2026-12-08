import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import CustomSeasonalEventModal from '../components/dashboard/CustomSeasonalEventModal';
import {
  BarChartIcon,
  BoxesIcon,
  CalendarIcon,
  CheckCircleIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  TrendUpIcon,
} from '../components/Icons';
import {
  getFirestoreErrorMessage,
  subscribeToProducts,
} from '../services/productService';
import { subscribeToAllSales } from '../services/salesService';
import {
  addCustomSeasonalEvent,
  deleteCustomSeasonalEvent,
  PRESET_SEASONAL_EVENTS,
  saveSeasonalEventAdjustment,
  subscribeToCustomSeasonalEvents,
  subscribeToSeasonalPreferences,
} from '../services/seasonalService';
import { buildSeasonalImpactAnalysis } from '../utils/seasonalInsights';

function SeasonalTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="forecast-tooltip">
      <div className="forecast-tooltip-date">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="forecast-tooltip-row">
          <span
            className="status-dot"
            style={{ backgroundColor: entry.color }}
          />
          <span>{entry.name}:</span>
          <strong>{entry.value} units/day</strong>
        </div>
      ))}
    </div>
  );
}

export default function SeasonalInsightsPage() {
  const { currentUser } = useAuth();

  const [products, setProducts] = useState([]);
  const [salesRecords, setSalesRecords] = useState([]);
  const [customEvents, setCustomEvents] = useState([]);
  const [savedAdjustments, setSavedAdjustments] = useState({});

  const [productsLoaded, setProductsLoaded] = useState(false);
  const [salesLoaded, setSalesLoaded] = useState(false);
  const [eventsLoaded, setEventsLoaded] = useState(false);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  const [selectedEventId, setSelectedEventId] = useState(
    PRESET_SEASONAL_EVENTS[0].id
  );
  const [adjustmentPercent, setAdjustmentPercent] = useState(
    PRESET_SEASONAL_EVENTS[0].defaultPercent
  );
  const [targetCategory, setTargetCategory] = useState(
    PRESET_SEASONAL_EVENTS[0].targetCategory
  );
  const [searchTerm, setSearchTerm] = useState('');

  const [isSavingPref, setIsSavingPref] = useState(false);
  const [prefMessage, setPrefMessage] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSavingEvent, setIsSavingEvent] = useState(false);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    if (!currentUser?.uid) return undefined;

    setProductsLoaded(false);
    setSalesLoaded(false);
    setEventsLoaded(false);
    setPrefsLoaded(false);
    setLoadError('');

    const onError = (error) => {
      setLoadError(
        getFirestoreErrorMessage(
          error,
          'Failed to load inventory, sales, or seasonal data from Cloud Firestore.'
        )
      );
      setProductsLoaded(true);
      setSalesLoaded(true);
      setEventsLoaded(true);
      setPrefsLoaded(true);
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

    const unsubEvents = subscribeToCustomSeasonalEvents(
      currentUser.uid,
      (items) => {
        setCustomEvents(items);
        setEventsLoaded(true);
      },
      onError
    );

    const unsubPrefs = subscribeToSeasonalPreferences(
      currentUser.uid,
      (adjustments) => {
        setSavedAdjustments(adjustments);
        setPrefsLoaded(true);
      },
      onError
    );

    return () => {
      unsubProducts();
      unsubSales();
      unsubEvents();
      unsubPrefs();
    };
  }, [currentUser?.uid, retryToken]);

  const loading =
    !productsLoaded || !salesLoaded || !eventsLoaded || !prefsLoaded;

  const allEvents = useMemo(
    () =>
      [...PRESET_SEASONAL_EVENTS, ...customEvents].map((evt) => {
        const saved = savedAdjustments[evt.id];
        if (!saved) return evt;
        return {
          ...evt,
          defaultPercent: Number(saved.adjustmentPercent) || 0,
          targetCategory: saved.targetCategory || evt.targetCategory,
        };
      }),
    [customEvents, savedAdjustments]
  );

  const activeEvent = useMemo(
    () =>
      allEvents.find((evt) => evt.id === selectedEventId) ||
      allEvents[0] ||
      PRESET_SEASONAL_EVENTS[0],
    [allEvents, selectedEventId]
  );

  // Sync initial loaded saved preference for the active event when prefs first arrive
  useEffect(() => {
    if (!prefsLoaded) return;
    const saved = savedAdjustments[selectedEventId];
    if (saved) {
      setAdjustmentPercent(Number(saved.adjustmentPercent) || 0);
      setTargetCategory(saved.targetCategory || 'All');
    }
  }, [prefsLoaded, selectedEventId, savedAdjustments]);

  const handleSelectEvent = (evt) => {
    setSelectedEventId(evt.id);
    setAdjustmentPercent(Number(evt.defaultPercent) || 0);
    setTargetCategory(evt.targetCategory || 'All');
    setPrefMessage(null);
  };

  const availableCategories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => p.category && set.add(String(p.category).trim()));
    salesRecords.forEach(
      (s) => s.category && set.add(String(s.category).trim())
    );
    return ['All', ...Array.from(set).sort()];
  }, [products, salesRecords]);

  const impactRows = useMemo(
    () =>
      buildSeasonalImpactAnalysis(
        products,
        salesRecords,
        targetCategory,
        adjustmentPercent
      ),
    [products, salesRecords, targetCategory, adjustmentPercent]
  );

  const filteredRows = useMemo(() => {
    const queryText = searchTerm.trim().toLowerCase();
    return impactRows.filter((row) =>
      row.productName.toLowerCase().includes(queryText)
    );
  }, [impactRows, searchTerm]);

  const chartData = useMemo(
    () =>
      filteredRows
        .filter((row) => row.hasBaseline)
        .slice(0, 10)
        .map((row) => {
          const estimatedDaily =
            Math.round(row.baselineDaily * (1 + adjustmentPercent / 100) * 10) /
            10;
          return {
            name:
              row.productName.length > 16
                ? `${row.productName.slice(0, 15)}…`
                : row.productName,
            historicalAverageDaily: row.baselineDaily,
            estimatedSeasonalDaily: estimatedDaily,
          };
        }),
    [filteredRows, adjustmentPercent]
  );

  const summary = useMemo(() => {
    const rowsWithBaseline = filteredRows.filter((row) => row.hasBaseline);
    const avgHistoricalDailySum = rowsWithBaseline.reduce(
      (sum, row) => sum + (row.baselineDaily || 0),
      0
    );
    const estimatedDailySum = rowsWithBaseline.reduce(
      (sum, row) =>
        sum + (row.baselineDaily || 0) * (1 + adjustmentPercent / 100),
      0
    );
    const baseline7DaySum = rowsWithBaseline.reduce(
      (sum, row) => sum + (row.baseline7Day || 0),
      0
    );
    const estimated7DaySum = rowsWithBaseline.reduce(
      (sum, row) => sum + (row.estimatedSeasonal7Day || 0),
      0
    );

    return {
      affectedCount: filteredRows.length,
      withBaselineCount: rowsWithBaseline.length,
      avgHistoricalDailySum: Math.round(avgHistoricalDailySum * 10) / 10,
      estimatedDailySum: Math.round(estimatedDailySum * 10) / 10,
      baseline7DaySum: Math.round(baseline7DaySum * 10) / 10,
      estimated7DaySum: Math.round(estimated7DaySum * 10) / 10,
    };
  }, [filteredRows, adjustmentPercent]);

  const handleSaveAdjustment = async () => {
    if (!currentUser?.uid || !activeEvent) return;

    setIsSavingPref(true);
    setPrefMessage(null);
    try {
      await saveSeasonalEventAdjustment(
        currentUser.uid,
        activeEvent.id,
        adjustmentPercent,
        targetCategory
      );
      setPrefMessage({
        type: 'success',
        text: `Saved +${adjustmentPercent}% adjustment for ${activeEvent.name} in Cloud Firestore.`,
      });
    } catch (error) {
      setPrefMessage({
        type: 'error',
        text: getFirestoreErrorMessage(
          error,
          'Could not save seasonal setting to Cloud Firestore.'
        ),
      });
    } finally {
      setIsSavingPref(false);
    }
  };

  const handleCreateCustomEvent = async (eventPayload) => {
    if (!currentUser?.uid) return;

    setIsSavingEvent(true);
    setModalError('');

    try {
      const newId = await addCustomSeasonalEvent(currentUser.uid, eventPayload);
      setIsModalOpen(false);
      setSelectedEventId(newId);
      setAdjustmentPercent(Number(eventPayload.defaultPercent) || 0);
      setTargetCategory(eventPayload.targetCategory || 'All');
      setPrefMessage({
        type: 'success',
        text: `Custom event "${eventPayload.name}" saved to Cloud Firestore.`,
      });
    } catch (error) {
      setModalError(
        getFirestoreErrorMessage(
          error,
          'Could not save custom seasonal event in Cloud Firestore.'
        )
      );
    } finally {
      setIsSavingEvent(false);
    }
  };

  const handleDeleteCustomEvent = async (event, evtObj) => {
    event.stopPropagation();
    if (!currentUser?.uid || evtObj.isPreset) return;

    try {
      await deleteCustomSeasonalEvent(currentUser.uid, evtObj.id);
      if (selectedEventId === evtObj.id) {
        handleSelectEvent(PRESET_SEASONAL_EVENTS[0]);
      }
    } catch (error) {
      setLoadError(
        getFirestoreErrorMessage(
          error,
          'Could not delete custom seasonal event from Cloud Firestore.'
        )
      );
    }
  };

  const formattedPctLabel = `+${adjustmentPercent}%`;

  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <h1 className="dash-page-title">Seasonal Demand Insights</h1>
          <p className="dash-page-subtitle">
            Analyse how festivals and seasonal events may affect demand using
            your historical Firestore sales data and user-configured uplift
            estimates.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setModalError('');
            setIsModalOpen(true);
          }}
        >
          <PlusIcon size={18} />
          Add Custom Event
        </button>
      </div>

      {/* Explicit Estimate Disclaimer */}
      <div className="dash-demo-banner" role="note">
        <span className="demo-pill">User Estimate</span>
        <span>
          Estimated seasonal demand figures are{' '}
          <strong>user-configured estimates</strong> applied to your actual
          historical Firestore sales—not guaranteed predictions.
        </span>
      </div>

      {loading ? (
        <div className="dash-card inv-loading-state" aria-busy="true">
          <span className="spinner spinner-lg" aria-hidden="true" />
          <p className="auth-subtitle">
            Loading historical sales, inventory, and seasonal settings...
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
      ) : (
        <>
          {/* Event Selection & Expected Increase Controls */}
          <section className="dash-card dash-section-gap">
            <div className="dash-card-header">
              <div>
                <h2 className="dash-card-title">
                  1. Select Seasonal Event
                </h2>
                <p className="dash-card-subtitle">
                  Choose from major festivals/seasons or your saved custom
                  events with dates.
                </p>
              </div>
              <span className="badge badge-teal">{activeEvent.seasonLabel}</span>
            </div>

            <div className="seasonal-events-grid">
              {allEvents.map((evt) => {
                const isActive = activeEvent.id === evt.id;

                return (
                  <div
                    key={evt.id}
                    role="button"
                    tabIndex={0}
                    className={`seasonal-event-pill${
                      isActive ? ' seasonal-event-pill-active' : ''
                    }`}
                    onClick={() => handleSelectEvent(evt)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectEvent(evt);
                      }
                    }}
                  >
                    <div className="seasonal-event-pill-top">
                      <span className="seasonal-event-name">{evt.name}</span>
                      {!evt.isPreset && (
                        <button
                          type="button"
                          className="seasonal-delete-btn"
                          onClick={(e) => handleDeleteCustomEvent(e, evt)}
                          aria-label={`Delete ${evt.name}`}
                          title="Delete custom event"
                        >
                          <TrashIcon size={14} />
                        </button>
                      )}
                    </div>
                    <span className="seasonal-event-meta">
                      {evt.startDate && evt.endDate
                        ? `${evt.startDate} → ${evt.endDate}`
                        : evt.seasonLabel}{' '}
                      · +{evt.defaultPercent}%
                    </span>
                  </div>
                );
              })}
            </div>

            {activeEvent.description && (
              <p className="seasonal-event-desc">{activeEvent.description}</p>
            )}

            {prefMessage && (
              <div
                className={`auth-alert auth-alert-${prefMessage.type}`}
                style={{ marginBottom: 16 }}
                role="status"
              >
                {prefMessage.type === 'success' && (
                  <CheckCircleIcon size={18} />
                )}
                <span>{prefMessage.text}</span>
              </div>
            )}

            <div className="seasonal-controls-row">
              <div className="seasonal-slider-group">
                <div className="seasonal-slider-header">
                  <label htmlFor="seasonal-pct-range" className="form-label">
                    Estimated Demand Increase (% User-Configured)
                  </label>
                  <span className="badge badge-teal">{formattedPctLabel}</span>
                </div>
                <div className="seasonal-slider-inputs">
                  <input
                    id="seasonal-pct-range"
                    type="range"
                    min="0"
                    max="200"
                    step="1"
                    value={adjustmentPercent}
                    onChange={(event) => {
                      setAdjustmentPercent(Number(event.target.value));
                      setPrefMessage(null);
                    }}
                    className="seasonal-range-slider"
                  />
                  <input
                    type="number"
                    min="0"
                    max="200"
                    step="1"
                    value={adjustmentPercent}
                    onChange={(event) => {
                      const val = Number(event.target.value);
                      if (Number.isFinite(val)) {
                        setAdjustmentPercent(Math.max(0, Math.min(200, val)));
                        setPrefMessage(null);
                      }
                    }}
                    className="form-input seasonal-pct-number"
                    aria-label="Estimated demand increase percentage"
                  />
                </div>
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleSaveAdjustment}
                disabled={isSavingPref}
              >
                {isSavingPref && <span className="spinner" aria-hidden="true" />}
                {isSavingPref ? 'Saving...' : 'Save Setting'}
              </button>
            </div>
          </section>

          {products.length === 0 && salesRecords.length === 0 ? (
            <div className="dash-card">
              <EmptyState
                title="No Historical Sales or Inventory Data Found"
                description="Upload sales CSV records or add products in Inventory first so seasonal estimates can be applied to your actual store baseline."
                actionLabel="Upload Sales Data"
                actionTo="/dashboard/upload"
              />
            </div>
          ) : (
            <>
              {/* Dashboard Summary Cards */}
              <section
                className="dash-stats-grid"
                aria-label="Seasonal dashboard summary"
              >
                <StatCard
                  label="Selected Seasonal Event"
                  value={activeEvent.name}
                  note={`${activeEvent.seasonLabel} (${formattedPctLabel} est.)`}
                  accent="navy"
                  icon={<CalendarIcon />}
                />
                <StatCard
                  label="Affected Products"
                  value={String(summary.affectedCount)}
                  note={`${summary.withBaselineCount} with historical sales`}
                  accent="teal"
                  icon={<BoxesIcon />}
                />
                <StatCard
                  label="Historical Avg Sales"
                  value={
                    summary.withBaselineCount > 0
                      ? `${summary.avgHistoricalDailySum}/day`
                      : '—'
                  }
                  note={`${summary.baseline7DaySum} units / 7-day actual`}
                  accent="green"
                  icon={<BarChartIcon />}
                />
                <StatCard
                  label="Estimated Seasonal Demand"
                  value={
                    summary.withBaselineCount > 0
                      ? `${summary.estimatedDailySum}/day`
                      : '—'
                  }
                  note={`${summary.estimated7DaySum} units / 7-day (${formattedPctLabel})`}
                  accent="amber"
                  badgeText="Estimate"
                  icon={<TrendUpIcon />}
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
                      placeholder="Search affected products by name..."
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      aria-label="Search affected products"
                    />
                  </div>

                  <div className="inv-filter-wrap">
                    <label
                      htmlFor="seasonal-category"
                      className="inv-filter-label"
                    >
                      Category:
                    </label>
                    <select
                      id="seasonal-category"
                      className="form-input inv-filter-select"
                      value={targetCategory}
                      onChange={(event) => {
                        setTargetCategory(event.target.value);
                        setPrefMessage(null);
                      }}
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat === 'All' ? 'All Categories' : cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* Recharts Comparison Chart */}
              {chartData.length > 0 && (
                <section
                  className="dash-card dash-section-gap"
                  aria-label="Historical average vs estimated seasonal demand chart"
                >
                  <div className="dash-card-header">
                    <div>
                      <h2 className="dash-card-title">
                        Historical Average Demand vs. Estimated Seasonal Demand (
                        {activeEvent.name})
                      </h2>
                      <p className="dash-card-subtitle">
                        Daily units per product: actual historical average (navy)
                        compared with user-configured {formattedPctLabel}{' '}
                        seasonal estimate (teal).
                      </p>
                    </div>
                    <span className="demo-pill">User Estimate</span>
                  </div>

                  <div className="dash-chart-box">
                    <ResponsiveContainer width="100%" height={290}>
                      <BarChart
                        data={chartData}
                        margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" fontSize={12} />
                        <Tooltip content={<SeasonalTooltip />} />
                        <Legend />
                        <Bar
                          dataKey="historicalAverageDaily"
                          name="Historical Average Demand (Actual/Day)"
                          fill="#0f2942"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="estimatedSeasonalDaily"
                          name={`Estimated Seasonal Demand (${formattedPctLabel})`}
                          fill="#0d9488"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>
              )}

              {/* Affected Products Table */}
              <section
                className="dash-card"
                aria-label="Affected products breakdown"
              >
                <div className="dash-card-header">
                  <div>
                    <h2 className="dash-card-title">
                      Affected Products ({filteredRows.length})
                    </h2>
                    <p className="dash-card-subtitle">
                      Clearly separating actual historical sales averages from
                      user-configured seasonal estimates.
                    </p>
                  </div>
                  <span className="badge badge-teal">
                    {activeEvent.name} ({formattedPctLabel})
                  </span>
                </div>

                {filteredRows.length === 0 ? (
                  <EmptyState
                    title="No Affected Products Found"
                    description="Try selecting All Categories or clearing your product search filter."
                    actionTo={null}
                    secondaryAction={
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          setTargetCategory('All');
                          setSearchTerm('');
                        }}
                      >
                        Show All Products
                      </button>
                    }
                  />
                ) : (
                  <div className="dash-table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>Product Name</th>
                          <th>Category</th>
                          <th>Historical Avg / Day</th>
                          <th>Historical 7-Day</th>
                          <th>Est. Seasonal 7-Day ({formattedPctLabel})</th>
                          <th>Est. Increase</th>
                          <th>Data Source</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRows.map((row) => (
                          <tr
                            key={row.key}
                            className={!row.hasBaseline ? 'inv-row-low-stock' : ''}
                          >
                            <td>
                              <div className="dash-table-primary">
                                {row.productName}
                              </div>
                            </td>
                            <td>
                              <span className="inv-category-tag">
                                {row.category}
                              </span>
                            </td>
                            <td>
                              {row.hasBaseline ? (
                                <strong>{row.baselineDaily} / day</strong>
                              ) : (
                                <span className="dash-table-secondary">—</span>
                              )}
                            </td>
                            <td>
                              {row.hasBaseline ? (
                                `${row.baseline7Day} units`
                              ) : (
                                <span className="dash-table-secondary">—</span>
                              )}
                            </td>
                            <td>
                              {row.hasBaseline ? (
                                <strong>{row.estimatedSeasonal7Day} units</strong>
                              ) : (
                                <span className="dash-table-secondary">—</span>
                              )}
                            </td>
                            <td>
                              {row.hasBaseline ? (
                                <span className="badge badge-teal">
                                  +{row.estimatedDelta7Day} units (
                                  {formattedPctLabel})
                                </span>
                              ) : (
                                <span className="badge badge-muted">
                                  No Historical Sales
                                </span>
                              )}
                            </td>
                            <td>
                              <span className="dash-table-secondary">
                                {row.baselineSource}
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
        </>
      )}

      <CustomSeasonalEventModal
        isOpen={isModalOpen}
        availableCategories={availableCategories}
        onClose={() => !isSavingEvent && setIsModalOpen(false)}
        onSubmit={handleCreateCustomEvent}
        isSubmitting={isSavingEvent}
        submitError={modalError}
      />
    </div>
  );
}
