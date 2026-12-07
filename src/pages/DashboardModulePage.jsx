import React from 'react';
import EmptyState from '../components/dashboard/EmptyState';

export default function DashboardModulePage({
  title,
  subtitle,
  badge = 'Module Preview',
  emptyTitle,
  emptyDescription,
  actionLabel,
  actionTo,
}) {
  return (
    <div className="dash-page">
      <div className="dash-page-header">
        <div>
          <span className="section-badge" style={{ marginBottom: 10 }}>
            {badge}
          </span>
          <h1 className="dash-page-title">{title}</h1>
          <p className="dash-page-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="dash-card">
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={actionLabel}
          actionTo={actionTo}
        />
      </div>
    </div>
  );
}
