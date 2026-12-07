import React from 'react';
import {
  BarChartIcon,
  BoxesIcon,
  CalendarIcon,
  FileSpreadsheetIcon,
  RefreshCwIcon,
  TrendUpIcon,
} from './Icons';

const features = [
  {
    title: 'Demand Forecasting',
    description:
      'Understand upcoming product demand using historical sales patterns so you can plan purchases with confidence.',
    icon: <TrendUpIcon />,
    iconStyle: 'icon-box-teal',
  },
  {
    title: 'Smart Reordering',
    description:
      'Receive clear reorder suggestions highlighting what needs restocking and when, before shelves run empty.',
    icon: <RefreshCwIcon />,
    iconStyle: 'icon-box-green',
  },
  {
    title: 'Inventory Management',
    description:
      'Keep an organized view of stock levels, product categories, and low-stock items in one clean dashboard.',
    icon: <BoxesIcon />,
    iconStyle: 'icon-box-navy',
  },
  {
    title: 'Seasonal Demand Insights',
    description:
      'Spot recurring shifts around weekends, local holidays, and seasonal peaks so you can adjust orders early.',
    icon: <CalendarIcon />,
    iconStyle: 'icon-box-teal',
  },
  {
    title: 'Profit Insights',
    description:
      'Identify high-margin staples and slow-moving items to focus shelf space and cash flow where it matters most.',
    icon: <BarChartIcon />,
    iconStyle: 'icon-box-green',
  },
  {
    title: 'CSV Sales Data Analysis',
    description:
      'Import existing sales and stock records from CSV spreadsheets without changing your current point-of-sale setup.',
    icon: <FileSpreadsheetIcon />,
    iconStyle: 'icon-box-navy',
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="section section-alt">
      <div className="container">
        <div className="section-header">
          <span className="section-badge">Platform Capabilities</span>
          <h2 className="section-title">
            Practical Tools for Smarter Stock Decisions
          </h2>
          <p className="section-subtitle">
            Everything small shop owners, grocers, and retail teams need to turn
            daily sales records into clear restocking actions.
          </p>
        </div>

        <div className="grid-3">
          {features.map((feature) => (
            <article key={feature.title} className="card">
              <div className={`icon-box ${feature.iconStyle}`}>
                {feature.icon}
              </div>
              <h3 className="card-title">{feature.title}</h3>
              <p className="card-text">{feature.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
