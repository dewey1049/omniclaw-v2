'use client'

import { useState } from 'react'
import Layout from '../layout'
import { 
  Puzzle, Plus, Search, Settings, Trash2, Download, Upload,
  ExternalLink, Check, X, AlertCircle, Server, Terminal,
  Command, Box, Link, Zap, Globe, Database, Mail, MessageSquare
} from 'lucide-react'

interface Plugin {
  id: string
  name: string
  description: string
  type: 'mcp' | 'cli' | 'connector' | 'extension'
  enabled: boolean
  version: string
  author?: string
}

interface MCPConnection {
  id: string
  name: string
  url: string
  status: 'connected' | 'disconnected' | 'error'
  lastPing: string
}

interface CLICommand {
  id: string
  name: string
  command: string
  description: string
}

const PLUGINS: Plugin[] = [
  { id: '1', name: 'GitHub MCP', description: 'Connect to GitHub API', type: 'mcp', enabled: true, version: '1.0.0', author: 'Omniclaw' },
  { id: '2', name: 'Filesystem CLI', description: 'Local file operations', type: 'cli', enabled: true, version: '2.1.0', author: 'Omniclaw' },
  { id: '3', name: 'Slack Connector', description: 'Send messages to Slack', type: 'connector', enabled: false, version: '1.2.0', author: 'Community' },
  { id: '4', name: 'PostgreSQL MCP', description: 'Database queries', type: 'mcp', enabled: true, version: '1.0.0', author: 'Omniclaw' },
  { id: '5', name: 'HTTP Client', description: 'Make HTTP requests', type: 'mcp', enabled: true, version: '2.0.0' },
  { id: '6', name: 'Docker CLI', description: 'Container management', type: 'cli', enabled: false, version: '1.0.0' },
]

const MCP_SERVERS: MCPConnection[] = [
  { id: '1', name: 'GitHub API', url: 'https://api.github.com', status: 'connected', lastPing: '5s ago' },
  { id: '2', name: 'Local Database', url: 'postgresql://localhost:5432', status: 'connected', lastPing: '2s ago' },
  { id: '3', name: 'File System', url: 'file:///home/user', status: 'connected', lastPing: '1s ago' },
  { id: '4', name: 'External API', url: 'https://api.example.com', status: 'disconnected', lastPing: '5m ago' },
]

const CLI_COMMANDS: CLICommand[] = [
  { id: '1', name: 'Git', command: 'git', description: 'Version control' },
  { id: '2', name: 'Docker', command: 'docker', description: 'Container management' },
  { id: '3', name: 'NPM', command: 'npm', description: 'Node package manager' },
  { id: '4', name: 'Python', command: 'python', description: 'Python interpreter' },
  { id: '5', name: 'Node', command: 'node', description: 'Node.js runtime' },
]

export default function PluginsPage() {
  const [plugins, setPlugins] = useState(PLUGINS)
  const [activeTab, setActiveTab] = useState<'plugins' | 'mcp' | 'cli' | 'connectors'>('plugins')
  const [showAddModal, setShowAddModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const filteredPlugins = plugins.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const togglePlugin = (id: string) => {
    setPlugins(plugins.map(p => 
      p.id === id ? { ...p, enabled: !p.enabled } : p
    ))
  }

  const getTypeIcon = (type: string) => {
    switch(type) {
      case 'mcp': return <Server size={16} />
      case 'cli': return <Terminal size={16} />
      case 'connector': return <Link size={16} />
      case 'extension': return <Box size={16} />
      default: return <Puzzle size={16} />
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>🧩 Plugins, MCP & CLI</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
            Extend functionality with plugins and connections
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary">
            <Download size={16} /> Import
          </button>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} /> Add Plugin
          </button>
        </div>
      </div>

      <div className="tabs">
        <div className={`tab ${activeTab === 'plugins' ? 'active' : ''}`} onClick={() => setActiveTab('plugins')}>
          <Puzzle size={16} /> All Plugins
        </div>
        <div className={`tab ${activeTab === 'mcp' ? 'active' : ''}`} onClick={() => setActiveTab('mcp')}>
          <Server size={16} /> MCP Servers
        </div>
        <div className={`tab ${activeTab === 'cli' ? 'active' : ''}`} onClick={() => setActiveTab('cli')}>
          <Terminal size={16} /> CLI Tools
        </div>
        <div className={`tab ${activeTab === 'connectors' ? 'active' : ''}`} onClick={() => setActiveTab('connectors')}>
          <Link size={16} /> Connectors
        </div>
      </div>

      {activeTab === 'plugins' && (
        <>
          <div className="toolbar">
            <div className="search-box">
              <Search size={16} />
              <input 
                type="text" 
                placeholder="Search plugins..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="filter-chips">
              <button className="chip active">All</button>
              <button className="chip">MCP</button>
              <button className="chip">CLI</button>
              <button className="chip">Connector</button>
              <button className="chip">Extension</button>
            </div>
          </div>

          <div className="plugins-grid">
            {filteredPlugins.map(plugin => (
              <div key={plugin.id} className={`plugin-card ${plugin.enabled ? 'enabled' : ''}`}>
                <div className="plugin-header">
                  <div className="plugin-icon">
                    {getTypeIcon(plugin.type)}
                  </div>
                  <div className="plugin-info">
                    <h4>{plugin.name}</h4>
                    <p>{plugin.description}</p>
                  </div>
                  <button 
                    className={`toggle-btn ${plugin.enabled ? 'active' : ''}`}
                    onClick={() => togglePlugin(plugin.id)}
                  >
                    {plugin.enabled ? <Check size={14} /> : <X size={14} />}
                  </button>
                </div>

                <div className="plugin-meta">
                  <span className="plugin-type">{plugin.type.toUpperCase()}</span>
                  <span className="plugin-version">v{plugin.version}</span>
                  {plugin.author && <span className="plugin-author">by {plugin.author}</span>}
                </div>

                <div className="plugin-actions">
                  <button className="btn btn-sm btn-secondary">
                    <Settings size={14} /> Configure
                  </button>
                  <button className="btn-icon">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'mcp' && (
        <div className="mcp-section">
          <div className="section-header">
            <h3>MCP Servers</h3>
            <button className="btn btn-primary">
              <Plus size={16} /> Add Server
            </button>
          </div>

          <div className="mcp-servers">
            {MCP_SERVERS.map(server => (
              <div key={server.id} className={`mcp-server ${server.status}`}>
                <div className="server-status">
                  <span className={`status-dot ${server.status}`} />
                </div>
                <div className="server-info">
                  <h4>{server.name}</h4>
                  <code>{server.url}</code>
                  <span className="server-ping">Last ping: {server.lastPing}</span>
                </div>
                <div className="server-actions">
                  <button className="btn btn-sm btn-secondary">Test</button>
                  <button className="btn btn-sm btn-primary">Connect</button>
                </div>
              </div>
            ))}
          </div>

          <div className="mcp-info">
            <h3>What is MCP?</h3>
            <p>Model Context Protocol (MCP) is a standard for connecting AI agents to external tools and data sources. It provides a unified way for agents to communicate with APIs, databases, and other services.</p>
            <div className="info-links">
              <a href="#"><ExternalLink size={14} /> Documentation</a>
              <a href="#"><ExternalLink size={14} /> MCP Registry</a>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cli' && (
        <div className="cli-section">
          <div className="section-header">
            <h3>CLI Tools</h3>
            <button className="btn btn-primary">
              <Plus size={16} /> Add CLI
            </button>
          </div>

          <div className="cli-tools">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Command</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {CLI_COMMANDS.map(cmd => (
                  <tr key={cmd.id}>
                    <td><strong>{cmd.name}</strong></td>
                    <td><code>{cmd.command}</code></td>
                    <td>{cmd.description}</td>
                    <td><span className="status-badge success">Available</span></td>
                    <td>
                      <button className="btn btn-sm btn-secondary">Test</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cli-usage">
            <h3>Using CLI in Agents</h3>
            <div className="code-example">
              <pre>{`// Use CLI in agent prompt
You can execute shell commands using the CLI tools.
For example: run_command("git status")
or: run_command("npm install")`}</pre>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'connectors' && (
        <div className="connectors-section">
          <div className="section-header">
            <h3>External Connectors</h3>
            <button className="btn btn-primary">
              <Plus size={16} /> Add Connector
            </button>
          </div>

          <div className="connectors-grid">
            <div className="connector-card">
              <Globe size={32} />
              <h4>HTTP/Webhook</h4>
              <p>Connect to any HTTP API</p>
              <button className="btn btn-secondary">Configure</button>
            </div>
            <div className="connector-card">
              <Database size={32} />
              <h4>Database</h4>
              <p>Connect to SQL databases</p>
              <button className="btn btn-secondary">Configure</button>
            </div>
            <div className="connector-card">
              <Mail size={32} />
              <h4>Email</h4>
              <p>SMTP email integration</p>
              <button className="btn btn-secondary">Configure</button>
            </div>
            <div className="connector-card">
              <MessageSquare size={32} />
              <h4>Messaging</h4>
              <p>Slack, Discord, Telegram</p>
              <button className="btn btn-secondary">Configure</button>
            </div>
            <div className="connector-card">
              <Box size={32} />
              <h4>S3/Storage</h4>
              <p>Cloud storage integration</p>
              <button className="btn btn-secondary">Configure</button>
            </div>
            <div className="connector-card">
              <Zap size={32} />
              <h4>Custom</h4>
              <p>Build custom connector</p>
              <button className="btn btn-primary">Create</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}