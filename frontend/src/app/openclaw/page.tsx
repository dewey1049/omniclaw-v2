import { useState } from 'react';
import Layout from '../layout';

export default function OpenclawPage() {
  const [status] = useState({
    connected: true,
    agents: 12,
    version: '2.4.1',
    lastSync: '2 min ago',
  });

  const bootstrapOptions = [
    { name: 'Minimal Agent', description: 'Single agent with basic capabilities', agents: 1 },
    { name: 'Dev Team', description: 'Builder, reviewer, and tester agents', agents: 3 },
    { name: 'Research Squad', description: 'Researcher, analyzer, and reporter', agents: 3 },
    { name: 'Full Stack', description: 'Complete development team with coordinator', agents: 5 },
  ];

  return (
    <Layout>
      <div className="openclaw-page">
        <header className="page-header">
          <h1>OpenClaw Bootstrap</h1>
          <button className="btn-primary">Sync Status</button>
        </header>

        <div className="openclaw-status">
          <div className="status-card">
            <div className="status-indicator connected"></div>
            <span>Connected to OpenClaw Network</span>
          </div>
          <div className="stats-row">
            <div className="stat">
              <span className="stat-value">{status.agents}</span>
              <span className="stat-label">Network Agents</span>
            </div>
            <div className="stat">
              <span className="stat-value">{status.version}</span>
              <span className="stat-label">Version</span>
            </div>
            <div className="stat">
              <span className="stat-value">{status.lastSync}</span>
              <span className="stat-label">Last Sync</span>
            </div>
          </div>
        </div>

        <div className="bootstrap-section">
          <h2>Quick Bootstrap</h2>
          <p style={{ color: '#94a3b8', marginBottom: '1rem' }}>
            Deploy pre-configured agent teams from OpenClaw marketplace
          </p>
          <div className="bootstrap-grid">
            {bootstrapOptions.map((opt, i) => (
              <div key={i} className="bootstrap-card">
                <h3>{opt.name}</h3>
                <p>{opt.description}</p>
                <span className="agent-count">{opt.agents} agents</span>
                <button className="btn-primary">Deploy</button>
              </div>
            ))}
          </div>
        </div>

        <div className="custom-bootstrap">
          <h2>Custom Bootstrap</h2>
          <div className="builder-form">
            <input type="text" placeholder="Agent configuration..." className="input" />
            <button className="btn-primary">Load Configuration</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}