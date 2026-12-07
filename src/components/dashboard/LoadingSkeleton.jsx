import React from 'react';

export default function LoadingSkeleton() {
  return (
    <div className="dash-loading-wrap" aria-busy="true" aria-label="Loading dashboard data">
      <div className="dash-stats-grid">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="dash-stat-card skeleton-card">
            <div className="skeleton-line skeleton-sm" />
            <div className="skeleton-line skeleton-lg" />
            <div className="skeleton-line skeleton-md" />
          </div>
        ))}
      </div>

      <div className="dash-charts-grid">
        <div className="dash-card skeleton-chart" />
        <div className="dash-card skeleton-chart" />
      </div>
    </div>
  );
}
