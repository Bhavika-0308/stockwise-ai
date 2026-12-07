import React from 'react';
import {
  AlertTriangleIcon,
  BoxesIcon,
  ClipboardIcon,
  HelpCircleIcon,
} from './Icons';

const problems = [
  {
    title: 'Overstocking products',
    description:
      'Ordering too much slow-moving stock ties up working capital, crowds shelf space, and increases spoilage or markdowns.',
    icon: <BoxesIcon />,
    iconStyle: 'icon-box-navy',
  },
  {
    title: 'Running out of popular products',
    description:
      'Empty shelves on fast-moving items lead to missed daily sales and push regular customers toward nearby competitors.',
    icon: <AlertTriangleIcon />,
    iconStyle: 'icon-box-teal',
  },
  {
    title: 'Manual inventory management',
    description:
      'Tracking stock across notebooks and disconnected spreadsheets takes hours each week and makes errors easy to miss.',
    icon: <ClipboardIcon />,
    iconStyle: 'icon-box-navy',
  },
  {
    title: 'Difficulty predicting customer demand',
    description:
      'Without clear visibility into sales patterns, it is tough to know how much to order ahead of weekends, holidays, or seasons.',
    icon: <HelpCircleIcon />,
    iconStyle: 'icon-box-teal',
  },
];

export default function ProblemSection() {
  return (
    <section id="problems" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-badge">Common Inventory Challenges</span>
          <h2 className="section-title">
            Why Guesswork Costs Small Shops Every Week
          </h2>
          <p className="section-subtitle">
            Retailers and grocery stores juggle hundreds of items daily. Relying
            on manual counts and intuition leaves stores exposed to avoidable
            stock issues.
          </p>
        </div>

        <div className="grid-2">
          {problems.map((problem) => (
            <article key={problem.title} className="card problem-card">
              <div className={`icon-box ${problem.iconStyle}`}>
                {problem.icon}
              </div>
              <div>
                <h3 className="card-title">{problem.title}</h3>
                <p className="card-text">{problem.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
