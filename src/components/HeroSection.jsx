import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  RefreshCwIcon,
  StoreIcon,
  TrendUpIcon,
} from './Icons';
import {
  OrderSmarterVisual,
  PredictDemandVisual,
  PreventStockoutsVisual,
} from './HomepageIllustrations';

const revolvingTopics = [
  {
    id: 'predict',
    label: 'Predict Demand',
    caption: 'Moving-average demand trends from sales history',
    icon: <TrendUpIcon />,
    visual: <PredictDemandVisual />,
  },
  {
    id: 'prevent',
    label: 'Prevent Stockouts',
    caption: 'Low-stock alerts before shelves run empty',
    icon: <StoreIcon />,
    visual: <PreventStockoutsVisual />,
  },
  {
    id: 'order',
    label: 'Order Smarter',
    caption: 'Lead-time & safety-stock reorder quantities',
    icon: <RefreshCwIcon />,
    visual: <OrderSmarterVisual />,
  },
];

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
  const [activeTopicIndex, setActiveTopicIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return undefined;

    const timer = setInterval(() => {
      setActiveTopicIndex((prev) => (prev + 1) % revolvingTopics.length);
    }, 3200);

    return () => clearInterval(timer);
  }, [isPaused]);

  const handleExploreFeatures = () => {
    const featuresEl = document.getElementById('features');
    if (featuresEl) {
      featuresEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const activeTopic = revolvingTopics[activeTopicIndex];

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

        {/* Right Side: Smooth Revolving Topic Showcase + Workspace Preview */}
        <div className="hero-visual-stack">
          <div
            className="hero-revolving-card"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            aria-label="Revolving StockWise AI feature showcase"
          >
            {/* Subtle revolving orbital background rings */}
            <div className="hero-orbit-ring hero-orbit-outer" aria-hidden="true" />
            <div className="hero-orbit-ring hero-orbit-inner" aria-hidden="true" />

            <div className="hero-revolving-header">
              <div className="hero-revolving-badge">
                <span className="hero-revolving-icon">{activeTopic.icon}</span>
                <div>
                  <div className="hero-revolving-label">{activeTopic.label}</div>
                  <div className="hero-revolving-caption">
                    {activeTopic.caption}
                  </div>
                </div>
              </div>

              <span className="preview-tag">Auto</span>
            </div>

            <div key={activeTopic.id} className="hero-revolving-stage">
              {activeTopic.visual}
            </div>

            <div
              className="hero-revolving-tabs"
              role="tablist"
              aria-label="Revolving topic slides"
            >
              {revolvingTopics.map((topic, index) => (
                <button
                  key={topic.id}
                  type="button"
                  role="tab"
                  aria-selected={index === activeTopicIndex}
                  className={`hero-revolving-tab${
                    index === activeTopicIndex ? ' hero-revolving-tab-active' : ''
                  }`}
                  onClick={() => setActiveTopicIndex(index)}
                >
                  <span className="hero-tab-dot" />
                  <span>{topic.label}</span>
                </button>
              ))}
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
                    <span className={`badge ${item.badgeClass}`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
