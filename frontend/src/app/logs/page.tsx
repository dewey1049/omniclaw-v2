'use client'

import { useState } from 'react'
import Layout from '../layout'
import { 
  FileText, Filter, Download, Trash2, Search, Clock, AlertCircle,
  CheckCircle, Info, Bug, X, Eye, RefreshCw, ChevronDown
} from 'lucide-react'

interface LogEntry {
  id: string
  timestamp: string
  level: 'info' | 'warning' | 'error' | 'debug' | 'success'
  source: string
  message: string
  details?: string
}

const SAMPLE_LOGS: LogEntry[] = [
  { id: '1', timestamp: '2026-04-16 14:35:22', level: 'info', source: 'Agent', message: 'Agent "Builder" started execution' },
  { id: '2', timestamp: '2026-04-16 14:35:25', level: 'success', source: 'Team', message: 'Team "Research Squad" created successfully' },
  { id: '3', timestamp: '2026-04-16 14:35:28', level: 'warning', source: 'Cost', message: 'Estimated cost exceeds budget threshold' },
  { id: '4', timestamp: '2026-04-16 14:36:01', level: 'error', source: 'Execution', message: 'Agent "Reviewer" failed: Rate limit exceeded' },
  { id: '5', timestamp: '2026-04-16 14:36:15', level: 'info', source: 'Memory', message: 'Memory "project-context" saved successfully' },
  { id: '6', timestamp: '2026-04-16 14:36:30', level: 'debug', source: 'Routing', message: 'Route selected: local (cost: $0.00, latency: 50ms)' },
  { id: '7', timestamp: '2026-04-16 14:37:00', level: 'info', source: 'Workflow', message: 'Workflow "Data Pipeline" triggered' },
  { id: '8', timestamp: '2026-04-16 14:37:45', level: 'success', source: 'Device', message: 'Orgo-VM-1 connected successfully' },
  { id: '9', timestamp: '2026-04-16 14:38:00', level: 'warning', source: 'API', message: 'OpenAI API rate limit at 80%' },
  { id: '10', timestamp: '2026-04-16 14:38:30', level: 'error', source: 'Bot', message: 'Discord bot disconnected: WebSocket error' },
]

const LOG_SOURCES = ['All', 'Agent', 'Team', 'Execution', 'Cost', 'Memory', 'Routing', 'Workflow', 'Device', 'API', 'Bot']
const LOG_LEVELS = ['All', 'info', 'warning', 'error', 'debug', 'success']

export default function LogsPage() {
  const [logs, setLogs] = useState(SAMPLE_LOGS)
  const [selectedLevel, setSelectedLevel] = useState('All')
  const [selectedSource, setSelectedSource] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  const filteredLogs = logs.filter(log => {
    if (selectedLevel !== 'All' && log.level !== selectedLevel.toLowerCase()) return false
    if (selectedSource !== 'All' && log.source !== selectedSource) return false
    if (searchQuery && !log.message.toLowerCase().includes(searchQuery.toLowerCase())) return false
    return true
  })

  const getLevelIcon = (level: string) => {
    switch(level) {
      case 'info': return <Info size={14} color="#3b82f6" />
      case 'warning': return <AlertCircle size={14} color="#f59e0b" />
      case 'error': return <AlertCircle size={14} color="#ef4444" />
      case 'success': return <CheckCircle size={14} color="#22c55e" />
      case 'debug': return <Bug size={14} color="#94a3b8" />
      default: return <Info size={14} />
    }
  }

  const getLevelColor = (level: string) => {
    switch(level) {
      case 'info': return '#3b82f6'
      case 'warning': return '#f59e0b'
      case 'error': return '#ef4444'
      case 'success': return '#22c55e'
      case 'debug': return '#94a3b8'
      default: return '#94a3b8'
    }
  }

  const clearLogs = () => {
    setLogs([])
  }

  const exportLogs = () => {
    const csv = filteredLogs.map(log => 
      `${log.timestamp},${log.level},${log.source},${log.message}`
    ).join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `omniclaw-logs-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>📋 Logs</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
            System logs and execution history
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={() => setAutoRefresh(!autoRefresh)}>
            <RefreshCw size={16} className={autoRefresh ? 'animate-spin' : ''} /> 
            {autoRefresh ? 'Auto' : 'Paused'}
          </button>
          <button className="btn btn-secondary" onClick={exportLogs}>
            <Download size={16} /> Export
          </button>
          <button className="btn btn-danger" onClick={clearLogs}>
            <Trash2 size={16} /> Clear
          </button>
        </div>
      </div>

      <div className="logs-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input 
            type="text" 
            placeholder="Search logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="filter-group">
          <select 
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="filter-select"
          >
            {LOG_LEVELS.map(level => (
              <option key={level} value={level}>{level === 'All' ? 'All Levels' : level.toUpperCase()}</option>
            ))}
          </select>

          <select 
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            className="filter-select"
          >
            {LOG_SOURCES.map(source => (
              <option key={source} value={source}>{source === 'All' ? 'All Sources' : source}</option>
            ))}
          </select>

          <button className={`filter-btn ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(!showFilters)}>
            <Filter size={16} /> Filters
          </button>
        </div>

        <div className="log-stats">
          <span className="log-count">{filteredLogs.length} entries</span>
          <span className="log-stat error">{logs.filter(l => l.level === 'error').length} errors</span>
          <span className="log-stat warning">{logs.filter(l => l.level === 'warning').length} warnings</span>
        </div>
      </div>

      <div className="logs-container">
        <div className="logs-table-container">
          <table className="logs-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Level</th>
                <th>Source</th>
                <th>Message</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map(log => (
                <tr 
                  key={log.id} 
                  className={selectedLog?.id === log.id ? 'selected' : ''}
                  onClick={() => setSelectedLog(log)}
                >
                  <td className="timestamp">{log.timestamp}</td>
                  <td>
                    <span className="level-badge" style={{ color: getLevelColor(log.level) }}>
                      {getLevelIcon(log.level)}
                      {log.level}
                    </span>
                  </td>
                  <td className="source">{log.source}</td>
                  <td className="message">{log.message}</td>
                  <td>
                    <button className="btn-icon" title="View details">
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredLogs.length === 0 && (
            <div className="logs-empty">
              <FileText size={48} />
              <p>No logs found</p>
              <span>Try adjusting your filters</span>
            </div>
          )}
        </div>

        {selectedLog && (
          <div className="log-detail-panel">
            <div className="detail-header">
              <h3>Log Details</h3>
              <button className="btn-icon" onClick={() => setSelectedLog(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="detail-content">
              <div className="detail-row">
                <label>Timestamp</label>
                <span>{selectedLog.timestamp}</span>
              </div>
              <div className="detail-row">
                <label>Level</label>
                <span className="level-badge" style={{ color: getLevelColor(selectedLog.level) }}>
                  {selectedLog.level.toUpperCase()}
                </span>
              </div>
              <div className="detail-row">
                <label>Source</label>
                <span>{selectedLog.source}</span>
              </div>
              <div className="detail-row full">
                <label>Message</label>
                <p>{selectedLog.message}</p>
              </div>
              {selectedLog.details && (
                <div className="detail-row full">
                  <label>Details</label>
                  <pre className="details-pre">{selectedLog.details}</pre>
                </div>
              )}
            </div>

            <div className="detail-actions">
              <button className="btn btn-secondary">
                <Download size={14} /> Export
              </button>
              <button className="btn btn-secondary">
                <Copy size={14} /> Copy
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}