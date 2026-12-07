import React from 'react';

export default function StatCard({ label, value, note, icon, accent = 'teal', badgeText }) {
  return (
    <article className="dash-stat-card">
      <div className="dash-stat-top">
        <span className="dash-stat-label">{label}</span>
        {badgeText && <span className="demo-pill">{badgeText}</span>}
      </div>

      <div className="dash-stat-main">
        <div className={`icon-box icon-box-${accent} dash-stat-icon`}>{icon}</div>
        <div>
          <div className="dash-stat-value">{value}</div>
          <p className="dash-stat-note">{note}</p>
        </div>
      </div>
    </article>
  );
}
