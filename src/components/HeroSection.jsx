import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, CheckCircleIcon } from './Icons';

const sampleProducts = [
  {
    name: 'Whole Milk (1L)',
    category: 'Dairy & Refrigerated',
    status: 'Reorder Suggested',
    badgeClass: 'badge-amber',
  },
  {
    name: 'Basmati Rice (5kg)',
    category: 'Pantry Staples',
    status: 'Healthy Stock',
    badgeClass: 'badge-green',
  },
  {
    name: 'Sourdough Bread',
    category: 'Bakery',
    status: 'Monitor Demand',
    badgeClass: 'badge-teal',
  },
];

export default function HeroSection() {
  const handleExploreFeatures = () => {
    const featuresEl = document.getElementById('features');
    if (featuresEl) {
      featuresEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="hero">
      <div className="container hero-grid">
        <div className="hero-content">
          <div className="hero-pill">
            <span>Built for Retail, Grocery &amp; Local Shops</span>
          </div>

          <h1 className="hero-title">
            Predict Demand. Prevent Stockouts. Order Smarter.
          </h1>

          <p className="hero-description">
            StockWise AI helps small businesses forecast product demand, manage
            inventory and make smarter restocking decisions.
          </p>

          <div className="hero-actions">
            <Link to="/signup" className="btn btn-primary btn-lg">
              Get Started
              <ArrowRightIcon size={18} />
            </Link>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={handleExploreFeatures}
            >
              Explore Features
            </button>
          </div>

          <div className="hero-highlights">
            <span className="hero-highlight-item">
              <CheckCircleIcon size={17} className="hero-highlight-icon" />
              Designed for small shops &amp; grocers
            </span>
            <span className="hero-highlight-item">
              <CheckCircleIcon size={17} className="hero-highlight-icon" />
              CSV-ready inventory planning
            </span>
          </div>
        </div>

        {/* Illustrative Inventory Analytics Dashboard Preview */}
        <div
          className="dashboard-preview"
          aria-label="StockWise AI inventory dashboard preview"
        >
          <div className="preview-topbar">
            <div className="preview-dots" aria-hidden="true">
              <span className="preview-dot" />
              <span className="preview-dot" />
              <span className="preview-dot" />
            </div>
            <span className="preview-title">StockWise AI Workspace</span>
            <span className="preview-tag">Preview</span>
          </div>

          <div className="preview-body">
            <div className="preview-summary-row">
              <div className="preview-mini-card">
                <div className="preview-mini-label">Stock Health</div>
                <div className="preview-mini-status">
                  <span className="status-dot green" />
                  Balanced
                </div>
              </div>
              <div className="preview-mini-card">
                <div className="preview-mini-label">Demand Signal</div>
                <div className="preview-mini-status">
                  <span className="status-dot teal" />
                  Seasonal Peak
                </div>
              </div>
              <div className="preview-mini-card">
                <div className="preview-mini-label">Reorder Queue</div>
                <div className="preview-mini-status">
                  <span className="status-dot amber" />
                  Items Flagged
                </div>
              </div>
            </div>

            <div className="preview-chart-box">
              <div className="preview-chart-header">
                <span className="preview-chart-title">
                  Demand Forecast Overview
                </span>
                <div className="preview-chart-legend">
                  <span className="legend-item">
                    <span
                      className="legend-swatch"
                      style={{ backgroundColor: '#0f2942' }}
                    />
                    Sales History
                  </span>
                  <span className="legend-item">
                    <span
                      className="legend-swatch"
                      style={{ backgroundColor: '#0d9488' }}
                    />
                    Projected Demand
                  </span>
                </div>
              </div>

              <svg
                viewBox="0 0 360 110"
                width="100%"
                height="110"
                role="img"
                aria-label="Illustrative demand trend line chart"
              >
                <defs>
                  <linearGradient id="tealFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0d9488" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Subtle grid lines */}
                <line x1="0" y1="25" x2="360" y2="25" stroke="#edf2f7" strokeWidth="1" />
                <line x1="0" y1="55" x2="360" y2="55" stroke="#edf2f7" strokeWidth="1" />
                <line x1="0" y1="85" x2="360" y2="85" stroke="#edf2f7" strokeWidth="1" />

                {/* Area under projected curve */}
                <path
                  d="M210 52 C245 48, 275 30, 345 22 L345 100 L210 100 Z"
                  fill="url(#tealFill)"
                />

                {/* Historical line */}
                <path
                  d="M15 80 C55 72, 85 58, 125 64 C160 68, 185 55, 210 52"
                  fill="none"
                  stroke="#0f2942"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Forecast dashed line */}
                <path
                  d="M210 52 C245 48, 275 30, 345 22"
                  fill="none"
                  stroke="#0d9488"
                  strokeWidth="2.5"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />

                <circle cx="210" cy="52" r="4.5" fill="#0d9488" />
                <circle cx="345" cy="22" r="4.5" fill="#10b981" />
              </svg>
            </div>

            <div className="preview-table">
              <div className="preview-table-head">
                <span>Product</span>
                <span>Category</span>
                <span>Status</span>
              </div>
              {sampleProducts.map((item) => (
                <div key={item.name} className="preview-table-row">
                  <span className="preview-item-name">{item.name}</span>
                  <span className="preview-category">{item.category}</span>
                  <span className={`badge ${item.badgeClass}`}>{item.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
