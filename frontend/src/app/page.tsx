'use client'

import { useState, useEffect, useRef } from 'react'
import Layout from './layout'
import { 
  Wallet, Play, Pause, Square, Plus, Zap, Globe, HardDrive, 
  Activity, Settings, Info, ChevronDown, Cpu, Network,
  Eye, Edit3, AlertTriangle, CheckCircle, Clock, XCircle
} from 'lucide-react'

interface Agent {
  id: string
  name: string
  role: string
  status: 'idle' | 'running' | 'paused' | 'stopped'
  model: string
  executionMode: 'local' | 'cloud' | 'hybrid'
  prompt?: string
  memory?: string[]
  device?: string
  cost?: number
}

interface CostPlan {
  name: string
  min: number
  expected: number
  max: number
  agents: number
  quality: number
  time: string
  models: string[]
}

interface ExecutionState {
  running: number
  paused: number
  completed: number
  failed: number
}

interface SystemArchitecture {
  roles: { name: string; role: string; prompt: string }[]
  meceTree: { root: string; branches: { name: string; tasks: string[] }[] }
  workflowDag: { nodes: { id: string; label: string }[]; edges: { from: string; to: string }[] }
  memorySchema: { type: string; description: string }[]
}

const MODELS = [
  { name: 'claude-opus-4-20250514', label: 'Claude Opus', tier: 'premium', cost: 15 },
  { name: 'claude-sonnet-4-20250514', label: 'Claude Sonnet', tier: 'balanced', cost: 3 },
  { name: 'claude-haiku-3-20240307', label: 'Claude Haiku', tier: 'cheap', cost: 0.25 },
  { name: 'gpt-4-turbo', label: 'GPT-4 Turbo', tier: 'premium', cost: 10 },
  { name: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', tier: 'cheap', cost: 0.5 },
]

const TOOLTIPS = {
  'simple-mode': 'Simple mode runs everything in one location. Use Smart Mode for automatic optimization.',
  'execution-mode': 'Local: Runs on your device (free). Cloud: Uses API (costs money). Hybrid: Mix of both.',
  'cost-slider': 'Move left for cheaper execution, right for faster results.',
  'plan-selection': 'Each plan has different costs and quality levels. Lock a plan to enforce cost constraints.',
  'agent-graph': 'Click any node to view prompt, memory, logs, and modify configuration.',
  'routing': 'Automatic routing considers cost, latency, capability, and availability.',
}

export default function Dashboard() {
  const [mission, setMission] = useState('')
  const [agents, setAgents] = useState<Agent[]>([])
  const [costPlans, setCostPlans] = useState<CostPlan[]>([])
  const [totalCost, setTotalCost] = useState(0)
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [architecture, setArchitecture] = useState<SystemArchitecture | null>(null)
  const [showArchitecture, setShowArchitecture] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
  const [mode, setMode] = useState<'simple' | 'advanced'>('simple')
  const [executionMode, setExecutionMode] = useState<'local' | 'cloud' | 'smart'>('smart')
  const [costWeight, setCostWeight] = useState(50)
  const [speedWeight, setSpeedWeight] = useState(50)
  const [executionState, setExecutionState] = useState<ExecutionState>({ running: 0, paused: 0, completed: 0, failed: 0 })
  const [logs, setLogs] = useState<string[]>([])
  const graphRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setAgents([
      { id: '1', name: 'Coordinator', role: 'Team Lead', status: 'running', model: 'claude-opus-4-20250514', executionMode: 'hybrid', cost: 0.15, device: 'cloud' },
      { id: '2', name: 'Builder', role: 'Code Builder', status: 'running', model: 'claude-sonnet-4-20250514', executionMode: 'local', cost: 0.03, device: 'local' },
      { id: '3', name: 'Reviewer', role: 'Code Reviewer', status: 'running', model: 'claude-sonnet-4-20250514', executionMode: 'cloud', cost: 0.03, device: 'cloud' },
      { id: '4', name: 'Researcher', role: 'Research Analyst', status: 'idle', model: 'claude-haiku-3-20240307', executionMode: 'local', cost: 0.005, device: 'local' },
    ])
    setExecutionState({ running: 3, paused: 0, completed: 12, failed: 1 })
  }, [])

  const generateArchitecture = (goal: string): SystemArchitecture => {
    return {
      roles: [
        { name: 'Coordinator', role: 'Team Lead', prompt: 'Orchestrate all agents, manage handoffs, ensure quality.' },
        { name: 'Builder', role: 'Code Builder', prompt: 'Write high-quality code, implement features, follow best practices.' },
        { name: 'Reviewer', role: 'Code Reviewer', prompt: 'Review code for bugs, security, and best practices.' },
        { name: 'Researcher', role: 'Research Analyst', prompt: 'Gather information, analyze data, provide insights.' },
      ],
      meceTree: {
        root: goal,
        branches: [
          { name: 'Planning', tasks: ['analyze', 'design', 'plan'] },
          { name: 'Execution', tasks: ['implement', 'test', 'validate'] },
          { name: 'Review', tasks: ['review', 'refine', 'approve'] },
          { name: 'Delivery', tasks: ['document', 'deploy', 'handoff'] },
        ]
      },
      workflowDag: {
        nodes: [
          { id: 'coordinator', label: 'Coordinator' },
          { id: 'builder', label: 'Builder' },
          { id: 'reviewer', label: 'Reviewer' },
          { id: 'researcher', label: 'Researcher' },
        ],
        edges: [
          { from: 'coordinator', to: 'builder' },
          { from: 'coordinator', to: 'researcher' },
          { from: 'builder', to: 'reviewer' },
          { from: 'reviewer', to: 'coordinator' },
        ]
      },
      memorySchema: [
        { type: 'short_term', description: 'Ephemeral conversation context' },
        { type: 'long_term', description: 'Vector-based RAG knowledge' },
        { type: 'structured', description: 'Editable key-value memory' },
      ]
    }
  }

  const handleMissionSubmit = () => {
    if (!mission.trim()) return
    
    const arch = generateArchitecture(mission)
    setArchitecture(arch)
    setShowArchitecture(true)
    
    setCostPlans([
      { name: 'Cheapest', min: 5, expected: 10, max: 20, agents: 2, quality: 0.6, time: '2h', models: ['claude-haiku'] },
      { name: 'Balanced', min: 15, expected: 30, max: 50, agents: 4, quality: 0.8, time: '1.5h', models: ['claude-haiku', 'claude-sonnet'] },
      { name: 'Premium', min: 30, expected: 60, max: 100, agents: 6, quality: 0.95, time: '1h', models: ['claude-sonnet', 'claude-opus'] },
    ])
    
    addLog(`Generated architecture for: ${mission}`)
  }

  const runSelectedPlan = () => {
    if (!selectedPlan) return
    const planCost = costPlans.find(p => p.name === selectedPlan)?.expected || 0
    setTotalCost(prev => prev + planCost)
    setExecutionState(prev => ({ ...prev, running: prev.running + 1 }))
    addLog(`Started execution with ${selectedPlan} plan. Cost: $${planCost}`)
  }

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs(prev => [...prev.slice(-99), `[${timestamp}] ${message}`])
  }

  const getAgentPosition = (index: number, total: number) => {
    const angle = (index / total) * 2 * Math.PI - Math.PI / 2
    const radius = 120
    return {
      x: 200 + Math.cos(angle) * radius,
      y: 150 + Math.sin(angle) * radius,
    }
  }

  return (
    <Layout>
      <div className="mission-input-container">
        <div className="mission-input-header">
          <h3>🎯 Enter Your Goal</h3>
          <div className="mode-toggle">
            <button 
              className={`mode-btn ${mode === 'simple' ? 'active' : ''}`}
              onClick={() => setMode('simple')}
            >
              Simple
            </button>
            <button 
              className={`mode-btn ${mode === 'advanced' ? 'active' : ''}`}
              onClick={() => setMode('advanced')}
            >
              Advanced
            </button>
          </div>
        </div>
        <input
          type="text"
          className="mission-input"
          placeholder="What would you like your AI team to accomplish? (e.g., 'Build a Python web scraper with error handling')"
          value={mission}
          onChange={(e) => setMission(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleMissionSubmit()}
        />
        
        {mode === 'simple' ? (
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={handleMissionSubmit}>
              <Zap size={18} /> Generate Team
            </button>
            <button 
              className={`btn ${executionMode === 'local' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setExecutionMode('local')}
              title="Run locally - free"
            >
              <HardDrive size={18} /> Local
            </button>
            <button 
              className={`btn ${executionMode === 'cloud' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setExecutionMode('cloud')}
              title="Run in cloud - uses API"
            >
              <Globe size={18} /> Cloud
            </button>
            <button 
              className={`btn ${executionMode === 'smart' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setExecutionMode('smart')}
              title="Auto-optimize for cost/speed"
            >
              <Cpu size={18} /> Smart Mode
            </button>
          </div>
        ) : (
          <div className="advanced-controls">
            <div className="control-row">
              <label title={TOOLTIPS['cost-slider']}>
                <span>💰 Cost Weight</span>
                <input 
                  type="range" min="0" max="100" value={costWeight}
                  onChange={(e) => setCostWeight(parseInt(e.target.value))}
                />
                <span>{costWeight}%</span>
              </label>
              <label title={TOOLTIPS['cost-slider']}>
                <span>⚡ Speed Weight</span>
                <input 
                  type="range" min="0" max="100" value={speedWeight}
                  onChange={(e) => setSpeedWeight(parseInt(e.target.value))}
                />
                <span>{speedWeight}%</span>
              </label>
            </div>
            <div className="control-row">
              <select className="input">
                <option>Default Model: Claude Sonnet</option>
                {MODELS.map(m => (
                  <option key={m.name} value={m.name}>{m.label} (${m.cost}/1M)</option>
                ))}
              </select>
              <button className="btn btn-primary" onClick={handleMissionSubmit}>
                <Zap size={18} /> Generate
              </button>
            </div>
          </div>
        )}
      </div>

      {showArchitecture && architecture && (
        <div className="architecture-panel">
          <div className="panel-header">
            <h3>🏗️ System Architecture</h3>
            <div className="panel-actions">
              <button className="btn-icon" title="Edit architecture">
                <Edit3 size={16} />
              </button>
              <button className="btn-icon" onClick={() => setShowArchitecture(false)}>
                <XCircle size={16} />
              </button>
            </div>
          </div>
          
          <div className="architecture-content">
            <div className="arch-section">
              <h4>Agent Roles</h4>
              <div className="role-list">
                {architecture.roles.map((role, i) => (
                  <div key={i} className="role-item">
                    <span className="role-name">{role.name}</span>
                    <span className="role-desc">{role.role}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="arch-section">
              <h4>MECE Task Tree</h4>
              <div className="mece-tree">
                {architecture.meceTree.branches.map((branch, i) => (
                  <div key={i} className="mece-branch">
                    <span className="branch-name">{branch.name}</span>
                    <span className="branch-tasks">{branch.tasks.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="arch-section">
              <h4>Memory Schema</h4>
              <div className="memory-list">
                {architecture.memorySchema.map((mem, i) => (
                  <div key={i} className="memory-item">
                    <span className="mem-type">{mem.type}</span>
                    <span className="mem-desc">{mem.description}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {costPlans.length > 0 && (
        <div className="cost-plans-section">
          <h3>💰 Select Execution Plan</h3>
          <div className="plans-container">
            {costPlans.map(plan => (
              <div 
                key={plan.name}
                className={`plan-card ${selectedPlan === plan.name ? 'selected' : ''}`}
                onClick={() => setSelectedPlan(plan.name)}
              >
                <div className="plan-header">
                  <span className="plan-name">{plan.name}</span>
                  {plan.name === 'Balanced' && (
                    <span className="plan-badge">Recommended</span>
                  )}
                </div>
                <div className="plan-cost">
                  <span className="cost-expected">${plan.expected}</span>
                  <span className="cost-range">Range: ${plan.min} - ${plan.max}</span>
                </div>
                <div className="plan-details">
                  <div className="detail">
                    <span className="detail-label">Agents</span>
                    <span className="detail-value">{plan.agents}</span>
                  </div>
                  <div className="detail">
                    <span className="detail-label">Quality</span>
                    <span className="detail-value">{Math.round(plan.quality * 100)}%</span>
                  </div>
                  <div className="detail">
                    <span className="detail-label">Time</span>
                    <span className="detail-value">{plan.time}</span>
                  </div>
                </div>
                <button 
                  className="btn btn-primary plan-btn"
                  onClick={(e) => { e.stopPropagation(); runSelectedPlan(); }}
                >
                  <Play size={16} /> Run Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Active Agents</span>
            <Activity size={20} color="#22c55e" />
          </div>
          <div className="stat-value">{agents.filter(a => a.status === 'running').length}</div>
          <div className="stat-detail">of {agents.length} total</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Today's Cost</span>
            <Wallet size={20} color="#f59e0b" />
          </div>
          <div className="stat-value">${totalCost.toFixed(2)}</div>
          <div className="stat-detail">$45.00 budget remaining</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Execution State</span>
            <Network size={20} color="#6366f1" />
          </div>
          <div className="execution-stats">
            <span className="exec-stat running">▶ {executionState.running}</span>
            <span className="exec-stat paused">⏸ {executionState.paused}</span>
            <span className="exec-stat completed">✓ {executionState.completed}</span>
            <span className="exec-stat failed">✕ {executionState.failed}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Devices</span>
            <HardDrive size={20} color="#22d3ee" />
          </div>
          <div className="stat-value">3</div>
          <div className="stat-detail">1 local, 2 cloud</div>
        </div>
      </div>

      <div className="main-panels">
        <div className="agent-graph-panel">
          <div className="panel-header">
            <h3>🔵 Agent Graph</h3>
            <span className="tooltip" title={TOOLTIPS['agent-graph']}>
              <Info size={16} />
            </span>
          </div>
          <div className="graph-container" ref={graphRef}>
            <svg className="agent-graph-svg" viewBox="0 0 400 300">
              {architecture?.workflowDag.edges.map((edge, i) => {
                const fromIdx = architecture.workflowDag.nodes.findIndex(n => n.id === edge.from)
                const toIdx = architecture.workflowDag.nodes.findIndex(n => n.id === edge.to)
                const from = getAgentPosition(fromIdx, 4)
                const to = getAgentPosition(toIdx, 4)
                return (
                  <line 
                    key={i}
                    x1={from.x} y1={from.y}
                    x2={to.x} y2={to.y}
                    stroke="#6366f1" strokeWidth="2" opacity="0.5"
                  />
                )
              })}
            </svg>
            {agents.map((agent, i) => {
              const pos = getAgentPosition(i, agents.length)
              return (
                <div 
                  key={agent.id}
                  className={`graph-node ${agent.executionMode} ${agent.status}`}
                  style={{ left: pos.x - 50, top: pos.y - 30 }}
                  onClick={() => setSelectedAgent(agent)}
                >
                  <div className="node-icon">
                    {agent.executionMode === 'local' ? <HardDrive size={14} /> :
                     agent.executionMode === 'cloud' ? <Globe size={14} /> :
                     <Cpu size={14} />}
                  </div>
                  <span className="node-name">{agent.name}</span>
                  <span className="node-status">{agent.status}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="logs-panel">
          <div className="panel-header">
            <h3>📋 Execution Logs</h3>
            <button className="btn-small" onClick={() => setLogs([])}>Clear</button>
          </div>
          <div className="logs-container">
            {logs.length === 0 ? (
              <div className="logs-empty">No logs yet. Start execution to see logs.</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="log-entry">{log}</div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="agent-table-section">
        <div className="panel-header">
          <h3>🤖 Agent Management</h3>
          <button className="btn btn-primary">
            <Plus size={16} /> Add Agent
          </button>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Agent</th>
              <th>Role</th>
              <th>Model</th>
              <th>Mode</th>
              <th>Device</th>
              <th>Cost/hr</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {agents.map(agent => (
              <tr key={agent.id} onClick={() => setSelectedAgent(agent)} style={{ cursor: 'pointer' }}>
                <td>
                  <div className="agent-cell">
                    <div className="agent-avatar">
                      {agent.name[0]}
                    </div>
                    <span>{agent.name}</span>
                    <Eye size={14} className="view-icon" />
                  </div>
                </td>
                <td>{agent.role}</td>
                <td>
                  <select 
                    className="model-select"
                    defaultValue={agent.model}
                  >
                    {MODELS.map(m => (
                      <option key={m.name} value={m.name}>{m.label}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <select 
                    className="mode-select"
                    defaultValue={agent.executionMode}
                  >
                    <option value="local">Local</option>
                    <option value="cloud">Cloud</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </td>
                <td>
                  <span className={`device-badge ${agent.device}`}>
                    {agent.device}
                  </span>
                </td>
                <td>${agent.cost?.toFixed(3)}/hr</td>
                <td>
                  <span className={`status-badge ${agent.status}`}>
                    {agent.status === 'running' && <Activity size={12} />}
                    {agent.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    {agent.status === 'running' ? (
                      <>
                        <button className="btn-icon" title="Pause"><Pause size={14} /></button>
                        <button className="btn-icon" title="Stop"><Square size={14} /></button>
                      </>
                    ) : (
                      <button className="btn-icon" title="Start"><Play size={14} /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedAgent && (
        <div className="agent-detail-modal" onClick={() => setSelectedAgent(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedAgent.name} Details</h3>
              <button className="btn-icon" onClick={() => setSelectedAgent(null)}>
                <XCircle size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-section">
                <label>Role</label>
                <span>{selectedAgent.role}</span>
              </div>
              <div className="detail-section">
                <label>System Prompt</label>
                <textarea 
                  className="prompt-editor"
                  defaultValue={architecture?.roles.find(r => r.name === selectedAgent.name.split('_')[0])?.prompt || ''}
                />
              </div>
              <div className="detail-section">
                <label>Model</label>
                <select defaultValue={selectedAgent.model}>
                  {MODELS.map(m => (
                    <option key={m.name} value={m.name}>{m.label}</option>
                  ))}
                </select>
              </div>
              <div className="detail-section">
                <label>Execution Mode</label>
                <select defaultValue={selectedAgent.executionMode}>
                  <option value="local">Local (Free)</option>
                  <option value="cloud">Cloud (API costs)</option>
                  <option value="hybrid">Hybrid (Optimized)</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary">Save Changes</button>
              <button className="btn btn-secondary" onClick={() => setSelectedAgent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}