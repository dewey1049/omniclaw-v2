'use client'

import { useState, useRef } from 'react'
import Layout from '../layout'
import { 
  Workflow, Plus, Play, Pause, Save, Trash2, Copy, Download,
  Settings, ChevronRight, GripVertical, Zap, Clock, GitBranch,
  Filter, Code, Database, MessageSquare, Mail, Webhook, Terminal,
  ChevronDown, X, Check, AlertCircle
} from 'lucide-react'

interface Node {
  id: string
  type: 'agent' | 'trigger' | 'condition' | 'action' | 'delay' | 'transform'
  name: string
  config: Record<string, any>
  position: { x: number; y: number }
}

interface Edge {
  id: string
  from: string
  to: string
}

interface WorkflowTemplate {
  id: string
  name: string
  description: string
  nodes: number
  status: 'active' | 'paused' | 'draft'
}

const NODE_TYPES = [
  { type: 'trigger', label: 'Trigger', icon: <Zap size={16} />, color: '#f59e0b', description: 'Start workflow' },
  { type: 'agent', label: 'Agent', icon: <Workflow size={16} />, color: '#6366f1', description: 'AI agent task' },
  { type: 'condition', label: 'Condition', icon: <GitBranch size={16} />, color: '#22c55e', description: 'Branch logic' },
  { type: 'action', label: 'Action', icon: <Code size={16} />, color: '#3b82f6', description: 'Execute action' },
  { type: 'delay', label: 'Delay', icon: <Clock size={16} />, color: '#94a3b8', description: 'Wait period' },
  { type: 'transform', label: 'Transform', icon: <Filter size={16} />, color: '#ec4899', description: 'Transform data' },
]

const TRIGGERS = [
  { id: 'webhook', label: 'Webhook', icon: <Webhook size={16} /> },
  { id: 'schedule', label: 'Schedule', icon: <Clock size={16} /> },
  { id: 'event', label: 'Event', icon: <Zap size={16} /> },
  { id: 'manual', label: 'Manual', icon: <Play size={16} /> },
]

const ACTIONS = [
  { id: 'http', label: 'HTTP Request', icon: <Webhook size={16} /> },
  { id: 'database', label: 'Database', icon: <Database size={16} /> },
  { id: 'email', label: 'Send Email', icon: <Mail size={16} /> },
  { id: 'message', label: 'Send Message', icon: <MessageSquare size={16} /> },
  { id: 'shell', label: 'Shell Command', icon: <Terminal size={16} /> },
]

export default function WorkflowBuilderPage() {
  const [nodes, setNodes] = useState<Node[]>([
    { id: '1', type: 'trigger', name: 'Webhook Trigger', config: {}, position: { x: 50, y: 100 } },
    { id: '2', type: 'agent', name: 'Research Agent', config: { model: 'claude-sonnet' }, position: { x: 250, y: 100 } },
    { id: '3', type: 'condition', name: 'Check Result', config: {}, position: { x: 450, y: 100 } },
    { id: '4', type: 'action', name: 'Send Response', config: {}, position: { x: 650, y: 50 } },
    { id: '5', type: 'delay', name: 'Wait 5s', config: { seconds: 5 }, position: { x: 650, y: 150 } },
  ])
  
  const [edges, setEdges] = useState<Edge[]>([
    { id: 'e1', from: '1', to: '2' },
    { id: 'e2', from: '2', to: '3' },
    { id: 'e3', from: '3', to: '4' },
    { id: 'e4', from: '3', to: '5' },
  ])

  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [draggedNode, setDraggedNode] = useState<string | null>(null)
  const [showNodeMenu, setShowNodeMenu] = useState(false)
  const [workflowName, setWorkflowName] = useState('New Workflow')
  const [isRunning, setIsRunning] = useState(false)
  const canvasRef = useRef<HTMLDivElement>(null)

  const [savedWorkflows] = useState<WorkflowTemplate[]>([
    { id: '1', name: 'Daily Research Sync', description: 'Automated research pipeline', nodes: 6, status: 'active' },
    { id: '2', name: 'Content Pipeline', description: 'Generate and publish content', nodes: 8, status: 'paused' },
    { id: '3', name: 'Code Review Flow', description: 'Automated code review', nodes: 4, status: 'active' },
    { id: '4', name: 'Data Processing', description: 'ETL pipeline', nodes: 12, status: 'draft' },
  ])

  const handleDragStart = (e: React.DragEvent, nodeId: string) => {
    setDraggedNode(nodeId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (!draggedNode || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left - 50
    const y = e.clientY - rect.top - 30

    setNodes(nodes.map(n => 
      n.id === draggedNode ? { ...n, position: { x, y } } : n
    ))
    setDraggedNode(null)
  }

  const addNode = (type: string) => {
    const newNode: Node = {
      id: `node_${Date.now()}`,
      type: type as Node['type'],
      name: `New ${type}`,
      config: {},
      position: { x: 100 + nodes.length * 50, y: 100 + nodes.length * 30 }
    }
    setNodes([...nodes, newNode])
    setShowNodeMenu(false)
  }

  const deleteNode = (nodeId: string) => {
    setNodes(nodes.filter(n => n.id !== nodeId))
    setEdges(edges.filter(e => e.from !== nodeId && e.to !== nodeId))
    setSelectedNode(null)
  }

  const getNodeColor = (type: string) => {
    return NODE_TYPES.find(n => n.type === type)?.color || '#6366f1'
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>🔀 Workflow Builder</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
            Drag and drop to create automated agent workflows
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary">
            <Download size={16} /> Export
          </button>
          <button className="btn btn-secondary">
            <Copy size={16} /> Duplicate
          </button>
          <button 
            className={`btn ${isRunning ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => setIsRunning(!isRunning)}
          >
            {isRunning ? <><Pause size={16} /> Stop</> : <><Play size={16} /> Run</>}
          </button>
        </div>
      </div>

      <div className="workflow-builder">
        <div className="workflow-sidebar">
          <div className="sidebar-section">
            <h4>Nodes</h4>
            <div className="node-palette">
              {NODE_TYPES.map(nodeType => (
                <div 
                  key={nodeType.type}
                  className="node-type-item"
                  draggable
                  onDragStart={(e) => {
                    const newNode: Node = {
                      id: `node_${Date.now()}`,
                      type: nodeType.type as Node['type'],
                      name: `New ${nodeType.label}`,
                      config: {},
                      position: { x: 200, y: 200 }
                    }
                    setNodes([...nodes, newNode])
                  }}
                >
                  <div className="node-icon" style={{ background: nodeType.color }}>
                    {nodeType.icon}
                  </div>
                  <div className="node-info">
                    <span className="node-label">{nodeType.label}</span>
                    <span className="node-desc">{nodeType.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h4>Saved Workflows</h4>
            <div className="workflow-list">
              {savedWorkflows.map(wf => (
                <div 
                  key={wf.id} 
                  className="workflow-item"
                  onClick={() => setWorkflowName(wf.name)}
                >
                  <div className="workflow-info">
                    <span className="workflow-name">{wf.name}</span>
                    <span className="workflow-meta">{wf.nodes} nodes</span>
                  </div>
                  <span className={`status-badge ${wf.status}`}>{wf.status}</span>
                </div>
              ))}
            </div>
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }}>
              <Plus size={16} /> New Workflow
            </button>
          </div>
        </div>

        <div className="workflow-canvas-container">
          <div className="workflow-toolbar">
            <div className="workflow-name-input">
              <Workflow size={18} />
              <input 
                type="text" 
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                className="input"
              />
            </div>
            <div className="workflow-actions">
              <button className="toolbar-btn" title="Zoom In">+</button>
              <button className="toolbar-btn" title="Zoom Out">-</button>
              <button className="toolbar-btn" title="Fit">Fit</button>
              <button className="toolbar-btn" title="Grid">
                <Settings size={14} />
              </button>
            </div>
          </div>

          <div 
            className="workflow-canvas"
            ref={canvasRef}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <svg className="workflow-edges">
              {edges.map(edge => {
                const fromNode = nodes.find(n => n.id === edge.from)
                const toNode = nodes.find(n => n.id === edge.to)
                if (!fromNode || !toNode) return null
                
                const x1 = fromNode.position.x + 50
                const y1 = fromNode.position.y + 30
                const x2 = toNode.position.x + 50
                const y2 = toNode.position.y + 30
                
                return (
                  <g key={edge.id}>
                    <line 
                      x1={x1} y1={y1} x2={x2} y2={y2}
                      stroke="#6366f1" strokeWidth="2"
                      markerEnd="url(#arrowhead)"
                    />
                  </g>
                )
              })}
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#6366f1" />
                </marker>
              </defs>
            </svg>

            {nodes.map(node => (
              <div
                key={node.id}
                className={`workflow-node ${node.type} ${selectedNode?.id === node.id ? 'selected' : ''}`}
                style={{ 
                  left: node.position.x, 
                  top: node.position.y,
                  borderColor: getNodeColor(node.type)
                }}
                draggable
                onDragStart={(e) => handleDragStart(e, node.id)}
                onClick={() => setSelectedNode(node)}
              >
                <div className="node-header" style={{ background: getNodeColor(node.type) }}>
                  <GripVertical size={14} />
                  <span>{node.type}</span>
                </div>
                <div className="node-body">
                  <span className="node-title">{node.name}</span>
                  {node.config?.model && (
                    <span className="node-meta">{node.config.model}</span>
                  )}
                </div>
                <div className="node-ports">
                  <div className="port input" />
                  <div className="port output" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="workflow-properties">
          {selectedNode ? (
            <div className="node-config">
              <div className="config-header">
                <h4>Node Configuration</h4>
                <button 
                  className="btn-icon" 
                  onClick={() => setSelectedNode(null)}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="config-body">
                <div className="config-field">
                  <label>Name</label>
                  <input 
                    type="text" 
                    value={selectedNode.name}
                    onChange={(e) => {
                      setNodes(nodes.map(n => 
                        n.id === selectedNode.id ? { ...n, name: e.target.value } : n
                      ))
                      setSelectedNode({ ...selectedNode, name: e.target.value })
                    }}
                    className="input"
                  />
                </div>

                {selectedNode.type === 'trigger' && (
                  <div className="config-field">
                    <label>Trigger Type</label>
                    <select className="input">
                      {TRIGGERS.map(t => (
                        <option key={t.id} value={t.id}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                )}

                {selectedNode.type === 'agent' && (
                  <>
                    <div className="config-field">
                      <label>AI Model</label>
                      <select className="input">
                        <option value="claude-opus">Claude Opus</option>
                        <option value="claude-sonnet">Claude Sonnet</option>
                        <option value="claude-haiku">Claude Haiku</option>
                      </select>
                    </div>
                    <div className="config-field">
                      <label>System Prompt</label>
                      <textarea className="input" rows={4} placeholder="Enter agent instructions..." />
                    </div>
                    <div className="config-field">
                      <label>Execution Mode</label>
                      <select className="input">
                        <option value="local">Local</option>
                        <option value="cloud">Cloud</option>
                        <option value="hybrid">Hybrid</option>
                      </select>
                    </div>
                  </>
                )}

                {selectedNode.type === 'condition' && (
                  <div className="config-field">
                    <label>Condition</label>
                    <select className="input">
                      <option value="equals">Equals</option>
                      <option value="contains">Contains</option>
                      <option value="greater">Greater Than</option>
                      <option value="less">Less Than</option>
                    </select>
                  </div>
                )}

                {selectedNode.type === 'delay' && (
                  <div className="config-field">
                    <label>Delay (seconds)</label>
                    <input type="number" className="input" defaultValue={5} />
                  </div>
                )}

                {selectedNode.type === 'action' && (
                  <div className="config-field">
                    <label>Action Type</label>
                    <select className="input">
                      {ACTIONS.map(a => (
                        <option key={a.id} value={a.id}>{a.label}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="config-footer">
                <button className="btn btn-danger" onClick={() => deleteNode(selectedNode.id)}>
                  <Trash2 size={14} /> Delete
                </button>
                <button className="btn btn-primary">
                  <Check size={14} /> Save
                </button>
              </div>
            </div>
          ) : (
            <div className="no-selection">
              <Workflow size={48} />
              <p>Select a node to configure</p>
              <span>Click on any node in the canvas to edit its properties</span>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}