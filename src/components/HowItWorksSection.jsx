import React from 'react';
import {
  BarChartIcon,
  RefreshCwIcon,
  SparklesIcon,
  UploadCloudIcon,
} from './Icons';
import { WorkflowShowcaseIllustration } from './HomepageIllustrations';

const steps = [
  {
    step: '01',
    title: 'Upload sales and inventory data.',
    description:
      'Bring in your store product list and past sales spreadsheets in a few simple clicks.',
    icon: <UploadCloudIcon />,
  },
  {
    step: '02',
    title: 'Analyse historical sales.',
    description:
      'StockWise AI reviews item movement, sales velocity, and recurring buying patterns across your catalog.',
    icon: <BarChartIcon />,
  },
  {
    step: '03',
    title: 'Predict future product demand.',
    description:
      'View upcoming demand estimates for each SKU so you can anticipate busy periods ahead of time.',
    icon: <SparklesIcon />,
  },
  {
    step: '04',
    title: 'Get smart reorder recommendations.',
    description:
      'Review clear restock suggestions tailored to your inventory levels to avoid stockouts and excess stock.',
    icon: <RefreshCwIcon />,
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-badge">Simple Workflow</span>
          <h2 className="section-title">How StockWise AI Works</h2>
          <p className="section-subtitle">
            Designed to fit into a busy store routine—from uploading your sales
            history to reviewing clear reorder guidance.
          </p>
        </div>

        <div className="workflow-visual-banner">
          <WorkflowShowcaseIllustration />
        </div>

        <div className="grid-4">
          {steps.map((item) => (
            <article key={item.step} className="card step-card">
              <span className="step-number">{item.step}</span>
              <div className="icon-box icon-box-teal">{item.icon}</div>
              <h3 className="card-title">{item.title}</h3>
              <p className="card-text">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
