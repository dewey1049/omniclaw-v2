'use client'

import { useState } from 'react'
import Layout from '../layout'
import { 
  Shield, Lock, Key, Eye, EyeOff, AlertTriangle, CheckCircle,
  Fingerprint, Smartphone, Mail, Clock, History, Users, 
  Globe, Server, Database, Trash2, Download, RefreshCw
} from 'lucide-react'

interface SecurityLog {
  id: string
  timestamp: string
  action: string
  user: string
  ip: string
  status: 'success' | 'failed'
}

interface APIKey {
  id: string
  name: string
  key: string
  created: string
  lastUsed: string
  permissions: string[]
}

interface Session {
  id: string
  device: string
  ip: string
  location: string
  lastActive: string
  current: boolean
}

const SECURITY_LOGS: SecurityLog[] = [
  { id: '1', timestamp: '2026-04-16 14:35:00', action: 'Login', user: 'admin', ip: '192.168.1.100', status: 'success' },
  { id: '2', timestamp: '2026-04-16 14:30:22', action: 'API Key Created', user: 'admin', ip: '192.168.1.100', status: 'success' },
  { id: '3', timestamp: '2026-04-16 14:25:15', action: 'Failed Login', user: 'unknown', ip: '45.33.32.156', status: 'failed' },
  { id: '4', timestamp: '2026-04-16 14:20:00', action: 'Settings Changed', user: 'admin', ip: '192.168.1.100', status: 'success' },
  { id: '5', timestamp: '2026-04-16 14:15:30', action: 'Export Data', user: 'admin', ip: '192.168.1.100', status: 'success' },
]

const API_KEYS: APIKey[] = [
  { id: '1', name: 'Production Key', key: 'om_****...****3f2a', created: '2026-04-01', lastUsed: '2 hours ago', permissions: ['read', 'write'] },
  { id: '2', name: 'Development Key', key: 'om_****...****8b1c', created: '2026-04-10', lastUsed: '5 days ago', permissions: ['read'] },
]

const SESSIONS: Session[] = [
  { id: '1', device: 'Chrome on MacOS', ip: '192.168.1.100', location: 'Local Network', lastActive: 'Now', current: true },
  { id: '2', device: 'Mobile App', ip: '192.168.1.105', location: 'Local Network', lastActive: '1 hour ago', current: false },
]

export default function SecurityPage() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({})
  const [activeTab, setActiveTab] = useState<'overview' | 'keys' | 'sessions' | 'audit'>('overview')

  const toggleShowKey = (keyId: string) => {
    setShowKeys(prev => ({ ...prev, [keyId]: !prev[keyId] }))
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>🔒 Security</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
            Manage security, API keys, and access
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary">
            <Download size={16} /> Export Audit Log
          </button>
        </div>
      </div>

      <div className="security-grid">
        <div className="security-card">
          <div className="security-header">
            <Shield size={24} />
            <h3>Security Score</h3>
          </div>
          <div className="security-score">
            <span className="score-value">85</span>
            <span className="score-label">Good</span>
          </div>
          <div className="security-recommendations">
            <div className="rec-item warning">
              <AlertTriangle size={14} />
              <span>Enable two-factor authentication</span>
            </div>
            <div className="rec-item success">
              <CheckCircle size={14} />
              <span>Password is strong</span>
            </div>
            <div className="rec-item success">
              <CheckCircle size={14} />
              <span>Audit logging enabled</span>
            </div>
          </div>
        </div>

        <div className="security-card">
          <div className="security-header">
            <Key size={24} />
            <h3>API Keys</h3>
          </div>
          <div className="stat-value">{API_KEYS.length}</div>
          <div className="stat-label">Active keys</div>
        </div>

        <div className="security-card">
          <div className="security-header">
            <Users size={24} />
            <h3>Sessions</h3>
          </div>
          <div className="stat-value">{SESSIONS.length}</div>
          <div className="stat-label">Active sessions</div>
        </div>

        <div className="security-card">
          <div className="security-header">
            <History size={24} />
            <h3>Audit Log</h3>
          </div>
          <div className="stat-value">{SECURITY_LOGS.length}</div>
          <div className="stat-label">Recent events</div>
        </div>
      </div>

      <div className="tabs">
        <div className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
          Overview
        </div>
        <div className={`tab ${activeTab === 'keys' ? 'active' : ''}`} onClick={() => setActiveTab('keys')}>
          API Keys
        </div>
        <div className={`tab ${activeTab === 'sessions' ? 'active' : ''}`} onClick={() => setActiveTab('sessions')}>
          Sessions
        </div>
        <div className={`tab ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => setActiveTab('audit')}>
          Audit Log
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="security-settings">
          <div className="settings-section">
            <h3>Authentication</h3>
            
            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-icon">
                  <Fingerprint size={20} />
                </div>
                <div>
                  <label>Two-Factor Authentication</label>
                  <p>Add an extra layer of security</p>
                </div>
              </div>
              <button 
                className={`toggle ${twoFactorEnabled ? 'active' : ''}`}
                onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
              >
                {twoFactorEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-icon">
                  <Smartphone size={20} />
                </div>
                <div>
                  <label>Session Timeout</label>
                  <p>Auto-logout after inactivity</p>
                </div>
              </div>
              <select className="input">
                <option value="15">15 minutes</option>
                <option value="30" selected>30 minutes</option>
                <option value="60">1 hour</option>
                <option value="480">8 hours</option>
              </select>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-icon">
                  <Globe size={20} />
                </div>
                <div>
                  <label>IP Allowlist</label>
                  <p>Restrict access to specific IPs</p>
                </div>
              </div>
              <button className="btn btn-secondary">Configure</button>
            </div>
          </div>

          <div className="settings-section">
            <h3>Data Protection</h3>
            
            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-icon">
                  <Lock size={20} />
                </div>
                <div>
                  <label>Encrypt Local Data</label>
                  <p>Encrypt stored API keys and tokens</p>
                </div>
              </div>
              <button className="toggle active">Enabled</button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-icon">
                  <Database size={20} />
                </div>
                <div>
                  <label>Secure Memory</label>
                  <p>Encrypt agent memory at rest</p>
                </div>
              </div>
              <button className="toggle active">Enabled</button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-icon">
                  <Server size={20} />
                </div>
                <div>
                  <label>Sandboxing</label>
                  <p>Run agents in isolated environments</p>
                </div>
              </div>
              <button className="toggle active">Enabled</button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'keys' && (
        <div className="api-keys-section">
          <div className="section-header">
            <h3>API Keys</h3>
            <button className="btn btn-primary">
              <Key size={16} /> Generate New Key
            </button>
          </div>

          <div className="keys-list">
            {API_KEYS.map(key => (
              <div key={key.id} className="key-item">
                <div className="key-info">
                  <span className="key-name">{key.name}</span>
                  <span className="key-value">
                    {showKeys[key.id] ? key.key : key.key}
                  </span>
                  <div className="key-meta">
                    <span>Created: {key.created}</span>
                    <span>Last used: {key.lastUsed}</span>
                  </div>
                  <div className="key-permissions">
                    {key.permissions.map(perm => (
                      <span key={perm} className="permission-badge">{perm}</span>
                    ))}
                  </div>
                </div>
                <div className="key-actions">
                  <button className="btn-icon" onClick={() => toggleShowKey(key.id)}>
                    {showKeys[key.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <button className="btn-icon">
                    <RefreshCw size={14} />
                  </button>
                  <button className="btn-icon danger">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'sessions' && (
        <div className="sessions-section">
          <div className="section-header">
            <h3>Active Sessions</h3>
          </div>

          <div className="sessions-list">
            {SESSIONS.map(session => (
              <div key={session.id} className={`session-item ${session.current ? 'current' : ''}`}>
                <div className="session-info">
                  <div className="session-device">
                    <Smartphone size={20} />
                    <span>{session.device}</span>
                    {session.current && <span className="current-badge">Current</span>}
                  </div>
                  <div className="session-meta">
                    <span>{session.ip}</span>
                    <span>{session.location}</span>
                    <span>Last active: {session.lastActive}</span>
                  </div>
                </div>
                {!session.current && (
                  <button className="btn btn-danger btn-sm">Revoke</button>
                )}
              </div>
            ))}
          </div>

          <button className="btn btn-danger" style={{ marginTop: '1rem' }}>
            <Trash2 size={16} /> Revoke All Other Sessions
          </button>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="audit-section">
          <div className="audit-table">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>User</th>
                  <th>IP Address</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {SECURITY_LOGS.map(log => (
                  <tr key={log.id}>
                    <td className="timestamp">{log.timestamp}</td>
                    <td>{log.action}</td>
                    <td>{log.user}</td>
                    <td className="ip">{log.ip}</td>
                    <td>
                      <span className={`status-badge ${log.status}`}>
                        {log.status === 'success' ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  )
}