import React from 'react';
import { Link } from 'react-router-dom';
import { BoxesIcon } from '../Icons';

export default function EmptyState({
  title = 'No Store Data Loaded',
  description = 'Upload your sales and inventory CSV data to populate real metrics, demand charts, and reorder alerts.',
  actionLabel = 'Upload Sales Data',
  actionTo = '/dashboard/upload',
  secondaryAction,
}) {
  return (
    <div className="dash-empty-state">
      <div className="icon-box icon-box-teal" style={{ margin: '0 auto 16px' }}>
        <BoxesIcon />
      </div>
      <h2 className="dash-empty-title">{title}</h2>
      <p className="dash-empty-desc">{description}</p>
      <div className="dash-empty-actions">
        {actionTo && (
          <Link to={actionTo} className="btn btn-primary">
            {actionLabel}
          </Link>
        )}
        {secondaryAction}
      </div>
    </div>
  );
}
