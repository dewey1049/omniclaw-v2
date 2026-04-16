import { useState } from 'react';
import Layout from '../layout';

export default function MemoryPage() {
  const [memories, setMemories] = useState([
    { id: 1, type: 'conversation', content: 'User prefers detailed responses', timestamp: '2 hours ago', relevance: 0.92 },
    { id: 2, type: 'fact', content: 'Project deadline is March 15, 2026', timestamp: '1 day ago', relevance: 0.88 },
    { id: 3, type: 'preference', content: 'Always use markdown for code blocks', timestamp: '3 days ago', relevance: 0.95 },
  ]);

  return (
    <Layout>
      <div className="memory-page">
        <header className="page-header">
          <h1>Memory & RAG System</h1>
          <button className="btn-primary">+ Add Memory</button>
        </header>

        <div className="memory-stats">
          <div className="stat-card">
            <span className="stat-value">1,247</span>
            <span className="stat-label">Total Memories</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">89%</span>
            <span className="stat-label">Retrieval Accuracy</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">2.3MB</span>
            <span className="stat-label">Storage Used</span>
          </div>
        </div>

        <div className="memory-search">
          <input type="text" placeholder="Search memories..." className="input-large" />
          <select className="input">
            <option>All Types</option>
            <option>Conversations</option>
            <option>Facts</option>
            <option>Preferences</option>
            <option>Knowledge</option>
          </select>
        </div>

        <div className="memories-list">
          {memories.map((mem) => (
            <div key={mem.id} className="memory-card">
              <div className="memory-header">
                <span className="memory-type">{mem.type}</span>
                <span className="memory-relevance">Relevance: {mem.relevance}</span>
              </div>
              <p className="memory-content">{mem.content}</p>
              <div className="memory-footer">
                <span className="memory-time">{mem.timestamp}</span>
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