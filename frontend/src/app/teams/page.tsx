import { useState } from 'react';
import Layout from '../layout';

export default function TeamsPage() {
  const [teams, setTeams] = useState([
    { id: 1, name: 'Research Team', agents: 5, status: 'active', cost: '$12.50/day' },
    { id: 2, name: 'DevOps Squad', agents: 8, status: 'active', cost: '$28.00/day' },
    { id: 3, name: 'Content Engine', agents: 3, status: 'paused', cost: '$8.75/day' },
  ]);

  return (
    <Layout>
      <div className="teams-page">
        <header className="page-header">
          <h1>Agent Teams</h1>
          <button className="btn-primary">+ Create Team</button>
        </header>

        <div className="team-builder-section">
          <h2>Quick Team Builder</h2>
          <div className="builder-form">
            <input type="text" placeholder="Team name..." className="input" />
            <select className="input">
              <option>Select use case...</option>
              <option>Research & Analysis</option>
              <option>Development</option>
              <option>Content Creation</option>
              <option>Data Processing</option>
              <option>Customer Support</option>
            </select>
            <input type="text" placeholder="Goal description..." className="input" />
            <button className="btn-primary">Build Team</button>
          </div>
        </div>

        <div className="teams-grid">
          {teams.map((team) => (
            <div key={team.id} className="team-card">
              <div className="team-header">
                <h3>{team.name}</h3>
                <span className={`status-badge ${team.status}`}>{team.status}</span>
              </div>
              <div className="team-stats">
                <div className="stat">
                  <span className="stat-value">{team.agents}</span>
                  <span className="stat-label">Agents</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{team.cost}</span>
                  <span className="stat-label">Daily Cost</span>
                </div>
              </div>
              <div className="team-actions">
                <button className="btn-small">View</button>
                <button className="btn-small">Edit</button>
                <button className="btn-small btn-danger">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}