import React from 'react';
import { CheckCircleIcon, StoreIcon } from './Icons';
import { RetailCounterIllustration } from './HomepageIllustrations';

const highlights = [
  {
    title: 'Built for everyday retail teams',
    description:
      'Clear language and straightforward screens—no data science background required.',
  },
  {
    title: 'Supports grocery and general stores',
    description:
      'Structured to handle fast-moving consumables, seasonal items, and everyday staples.',
  },
  {
    title: 'Data-driven restocking confidence',
    description:
      'Replace guesswork and manual spreadsheets with organized demand insights.',
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="section section-alt">
      <div className="container">
        <div className="about-box">
          <div>
            <span className="section-badge">
              <StoreIcon />
              About StockWise AI
            </span>
            <h2 className="about-title">
              Helping Small Businesses Make Data-Driven Inventory Decisions
            </h2>
            <p className="about-copy">
              Independent shop owners, neighborhood grocery stores, and growing
              retail businesses often work with tight margins and limited storage
              space. Keeping the right products on the shelf should not require
              complex enterprise software or hours of manual spreadsheet work.
            </p>
            <p className="about-copy">
              StockWise AI brings demand forecasting, inventory visibility, and
              smart reordering together in a clean workspace designed specifically
              for small retail operations.
            </p>

            <div className="about-list" style={{ marginTop: 22 }}>
              {highlights.map((item) => (
                <div key={item.title} className="about-list-item">
                  <CheckCircleIcon size={20} className="about-list-icon" />
                  <div>
                    <h3 className="about-list-title">{item.title}</h3>
                    <p className="about-list-desc">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="about-visual-card">
            <RetailCounterIllustration />
          </div>
        </div>
      </div>
    </section>
  );
}
