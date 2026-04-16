import { useState } from 'react';
import Layout from '../layout';

export default function ExecutionPage() {
  const [tasks, setTasks] = useState([
    { id: 1, name: 'Research Project Alpha', agents: 3, progress: 75, status: 'running', output: 'Analyzing market data...' },
    { id: 2, name: 'Code Review Task', agents: 2, progress: 100, status: 'completed', output: 'Reviewed 15 files, found 3 issues' },
    { id: 3, name: 'Content Generation', agents: 1, progress: 30, status: 'running', output: 'Generating article drafts...' },
  ]);

  return (
    <Layout>
      <div className="execution-page">
        <header className="page-header">
          <h1>Execution Control</h1>
          <button className="btn-primary">+ New Task</button>
        </header>

        <div className="execution-controls">
          <div className="control-panel">
            <h3>Quick Actions</h3>
            <button className="btn-action">Pause All</button>
            <button className="btn-action">Resume All</button>
            <button className="btn-action btn-danger">Stop All</button>
          </div>
          <div className="control-panel">
            <h3>Routing Mode</h3>
            <div className="routing-options">
              <label><input type="radio" name="routing" /> Local</label>
              <label><input type="radio" name="routing" /> Cloud</label>
              <label><input type="radio" name="routing" defaultChecked /> Hybrid</label>
            </div>
          </div>
        </div>

        <div className="tasks-list">
          <h2>Active Tasks</h2>
          {tasks.map((task) => (
            <div key={task.id} className="task-card">
              <div className="task-header">
                <h3>{task.name}</h3>
                <span className={`status-badge ${task.status}`}>{task.status}</span>
              </div>
              <div className="task-progress">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${task.progress}%` }}></div>
                </div>
                <span className="progress-text">{task.progress}%</span>
              </div>
              <div className="task-meta">
                <span>Agents: {task.agents}</span>
                <span>Output: {task.output}</span>
              </div>
              <div className="task-actions">
                {task.status === 'running' ? (
                  <>
                    <button className="btn-small">Pause</button>
                    <button className="btn-small btn-danger">Stop</button>
                  </>
                ) : (
                  <button className="btn-small">View Results</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}