import { useState } from 'react';
import Layout from '../layout';

export default function CostsPage() {
  const [costs] = useState({
    today: '$45.23',
    week: '$312.50',
    month: '$1,247.80',
    breakdown: [
      { category: 'API Calls', amount: '$523.40', percent: 42 },
      { category: 'Compute', amount: '$412.30', percent: 33 },
      { category: 'Storage', amount: '$156.20', percent: 12 },
      { category: 'Network', amount: '$98.90', percent: 8 },
      { category: 'Other', amount: '$57.00', percent: 5 },
    ],
    plans: [
      { name: 'Starter', cost: '$0.50/agent/day', features: ['1 model', '100 ops/day'] },
      { name: 'Pro', cost: '$2.00/agent/day', features: ['3 models', '1K ops/day', 'priority'] },
      { name: 'Enterprise', cost: '$5.00/agent/day', features: ['All models', 'Unlimited', 'support'] },
    ],
  });

  return (
    <Layout>
      <div className="costs-page">
        <header className="page-header">
          <h1>Cost Intelligence Engine</h1>
          <button className="btn-primary">Export Report</button>
        </header>

        <div className="cost-overview">
          <div className="cost-card">
            <span className="cost-value">{costs.today}</span>
            <span className="cost-label">Today</span>
          </div>
          <div className="cost-card">
            <span className="cost-value">{costs.week}</span>
            <span className="cost-label">This Week</span>
          </div>
          <div className="cost-card highlight">
            <span className="cost-value">{costs.month}</span>
            <span className="cost-label">This Month</span>
          </div>
        </div>

        <div className="cost-breakdown">
          <h2>Cost Breakdown</h2>
          <div className="breakdown-chart">
            {costs.breakdown.map((item, i) => (
              <div key={i} className="breakdown-item">
                <div className="breakdown-bar" style={{ width: `${item.percent}%` }}></div>
                <span className="breakdown-label">{item.category}</span>
                <span className="breakdown-amount">{item.amount}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cost-plans">
          <h2>Cost Plans</h2>
          <div className="plans-grid">
            {costs.plans.map((plan, i) => (
              <div key={i} className="plan-card">
                <h3>{plan.name}</h3>
                <p className="plan-cost">{plan.cost}</p>
                <ul className="plan-features">
                  {plan.features.map((f, j) => <li key={j}>{f}</li>)}
                </ul>
                <button className="btn-primary">Select</button>
              </div>
            ))}
          </div>
        </div>

        <div className="cost-optimization">
          <h2>Optimization Suggestions</h2>
          <div className="suggestion">
            <span className="suggestion-icon">💡</span>
            <p>Switch from GPT-4 to Claude for code reviews - save ~40%</p>
            <button className="btn-small">Apply</button>
          </div>
          <div className="suggestion">
            <span className="suggestion-icon">💡</span>
            <p>Batch API calls during off-peak hours - save ~15%</p>
            <button className="btn-small">Apply</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}