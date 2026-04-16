'use client'

import { useState } from 'react'
import Layout from '../layout'
import { 
  Monitor, Cpu, HardDrive, Globe, Wifi, WifiOff, Power,
  Settings, Maximize2, Minimize2, Lock, Unlock, Eye, EyeOff,
  Server, Smartphone, Tablet, Laptop, Shield, AlertTriangle,
  CheckCircle, XCircle, Play, Pause, StopCircle, RefreshCw,
  ChevronDown, ChevronUp, Volume2, VolumeX, Camera, Mic
} from 'lucide-react'

interface DeviceControl {
  system: {
    fullScreen: boolean
    alwaysOnTop: boolean
    minimizeToTray: boolean
    startWithSystem: boolean
    remoteAccess: boolean
    remotePort: number
    firewallEnabled: boolean
  }
  audio: {
    inputEnabled: boolean
    outputEnabled: boolean
    inputDevice: string
    outputDevice: string
    volume: number
  }
  display: {
    resolution: string
    refreshRate: number
    brightness: number
    primaryDisplay: string
  }
  network: {
    vpnEnabled: boolean
    vpnServer: string
    proxyEnabled: boolean
    proxyUrl: string
  }
  security: {
    encryptionLevel: 'none' | 'standard' | 'high'
    sandboxing: boolean
    secureBoot: boolean
    biometricLock: boolean
  }
}

interface AgentControl {
  agentId: string
  agentName: string
  deviceAccess: 'full' | 'partial' | 'none'
  allowedActions: string[]
  maxResourceUsage: number
  networkAccess: boolean
  fileSystemAccess: boolean
  clipboardAccess: boolean
  cameraAccess: boolean
  microphoneAccess: boolean
}

interface TeamControl {
  teamId: string
  teamName: string
  sharedDevice: string | null
  resourcePool: number
  maxAgents: number
}

const AGENT_CONTROLS: AgentControl[] = [
  { agentId: '1', agentName: 'Builder', deviceAccess: 'full', allowedActions: ['all'], maxResourceUsage: 50, networkAccess: true, fileSystemAccess: true, clipboardAccess: true, cameraAccess: false, microphoneAccess: false },
  { agentId: '2', agentName: 'Reviewer', deviceAccess: 'partial', allowedActions: ['read', 'execute'], maxResourceUsage: 30, networkAccess: true, fileSystemAccess: true, clipboardAccess: false, cameraAccess: false, microphoneAccess: false },
  { agentId: '3', agentName: 'Researcher', deviceAccess: 'full', allowedActions: ['all'], maxResourceUsage: 40, networkAccess: true, fileSystemAccess: true, clipboardAccess: true, cameraAccess: false, microphoneAccess: false },
  { agentId: '4', agentName: 'Coordinator', deviceAccess: 'partial', allowedActions: ['read', 'write', 'execute'], maxResourceUsage: 20, networkAccess: true, fileSystemAccess: false, clipboardAccess: true, cameraAccess: false, microphoneAccess: false },
]

export default function DeviceControlPage() {
  const [activeTab, setActiveTab] = useState<'system' | 'agents' | 'teams' | 'network'>('system')
  const [controls, setControls] = useState<DeviceControl>({
    system: {
      fullScreen: false,
      alwaysOnTop: false,
      minimizeToTray: true,
      startWithSystem: false,
      remoteAccess: false,
      remotePort: 8080,
      firewallEnabled: true,
    },
    audio: {
      inputEnabled: true,
      outputEnabled: true,
      inputDevice: 'default',
      outputDevice: 'default',
      volume: 75,
    },
    display: {
      resolution: '1920x1080',
      refreshRate: 60,
      brightness: 80,
      primaryDisplay: 'main',
    },
    network: {
      vpnEnabled: false,
      vpnServer: '',
      proxyEnabled: false,
      proxyUrl: '',
    },
    security: {
      encryptionLevel: 'high',
      sandboxing: true,
      secureBoot: false,
      biometricLock: false,
    }
  })

  const [expandedAgent, setExpandedAgent] = useState<string | null>(null)

  const updateControl = (section: string, key: string, value: any) => {
    setControls(prev => ({
      ...prev,
      [section]: { ...prev[section as keyof typeof prev], [key]: value }
    }))
  }

  const updateAgentControl = (agentId: string, key: string, value: any) => {
    console.log(`Updating agent ${agentId} ${key}:`, value)
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>🖥️ Device Control</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
            Full control over tool and per-agent/device permissions
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary">
            <RefreshCw size={16} /> Sync
          </button>
          <button className="btn btn-primary">
            <Settings size={16} /> Apply
          </button>
        </div>
      </div>

      <div className="tabs">
        <div className={`tab ${activeTab === 'system' ? 'active' : ''}`} onClick={() => setActiveTab('system')}>
          <Monitor size={16} /> System
        </div>
        <div className={`tab ${activeTab === 'agents' ? 'active' : ''}`} onClick={() => setActiveTab('agents')}>
          <Cpu size={16} /> Agent Controls
        </div>
        <div className={`tab ${activeTab === 'teams' ? 'active' : ''}`} onClick={() => setActiveTab('teams')}>
          <Laptop size={16} /> Team Devices
        </div>
        <div className={`tab ${activeTab === 'network' ? 'active' : ''}`} onClick={() => setActiveTab('network')}>
          <Wifi size={16} /> Network
        </div>
      </div>

      {activeTab === 'system' && (
        <div className="device-controls-grid">
          <div className="control-section">
            <h3><Monitor size={18} /> Window Controls</h3>
            <div className="control-items">
              <div className="control-item">
                <div className="control-info">
                  <label>Always on Top</label>
                  <p>Keep window above others</p>
                </div>
                <button 
                  className={`toggle ${controls.system.alwaysOnTop ? 'active' : ''}`}
                  onClick={() => updateControl('system', 'alwaysOnTop', !controls.system.alwaysOnTop)}
                >
                  {controls.system.alwaysOnTop ? 'On' : 'Off'}
                </button>
              </div>
              <div className="control-item">
                <div className="control-info">
                  <label>Minimize to Tray</label>
                  <p>Hide to system tray on close</p>
                </div>
                <button 
                  className={`toggle ${controls.system.minimizeToTray ? 'active' : ''}`}
                  onClick={() => updateControl('system', 'minimizeToTray', !controls.system.minimizeToTray)}
                >
                  {controls.system.minimizeToTray ? 'On' : 'Off'}
                </button>
              </div>
              <div className="control-item">
                <div className="control-info">
                  <label>Start with System</label>
                  <p>Auto-start on login</p>
                </div>
                <button 
                  className={`toggle ${controls.system.startWithSystem ? 'active' : ''}`}
                  onClick={() => updateControl('system', 'startWithSystem', !controls.system.startWithSystem)}
                >
                  {controls.system.startWithSystem ? 'On' : 'Off'}
                </button>
              </div>
            </div>
          </div>

          <div className="control-section">
            <h3><Shield size={18} /> Security</h3>
            <div className="control-items">
              <div className="control-item">
                <div className="control-info">
                  <label>Remote Access</label>
                  <p>Allow external connections</p>
                </div>
                <button 
                  className={`toggle ${controls.system.remoteAccess ? 'active' : ''}`}
                  onClick={() => updateControl('system', 'remoteAccess', !controls.system.remoteAccess)}
                >
                  {controls.system.remoteAccess ? 'On' : 'Off'}
                </button>
              </div>
              <div className="control-item">
                <div className="control-info">
                  <label>Firewall</label>
                  <p>Block unauthorized access</p>
                </div>
                <button 
                  className={`toggle ${controls.system.firewallEnabled ? 'active' : ''}`}
                  onClick={() => updateControl('system', 'firewallEnabled', !controls.system.firewallEnabled)}
                >
                  {controls.system.firewallEnabled ? 'On' : 'Off'}
                </button>
              </div>
              <div className="control-item">
                <div className="control-info">
                  <label>Encryption Level</label>
                  <p>Data protection strength</p>
                </div>
                <select 
                  className="input"
                  value={controls.security.encryptionLevel}
                  onChange={(e) => updateControl('security', 'encryptionLevel', e.target.value)}
                >
                  <option value="none">None</option>
                  <option value="standard">Standard</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="control-item">
                <div className="control-info">
                  <label>Sandboxing</label>
                  <p>Isolate agent execution</p>
                </div>
                <button 
                  className={`toggle ${controls.security.sandboxing ? 'active' : ''}`}
                  onClick={() => updateControl('security', 'sandboxing', !controls.security.sandboxing)}
                >
                  {controls.security.sandboxing ? 'On' : 'Off'}
                </button>
              </div>
            </div>
          </div>

          <div className="control-section">
            <h3><Volume2 size={18} /> Audio</h3>
            <div className="control-items">
              <div className="control-item">
                <div className="control-info">
                  <label>Input (Microphone)</label>
                  <p>Enable mic for agents</p>
                </div>
                <button 
                  className={`toggle ${controls.audio.inputEnabled ? 'active' : ''}`}
                  onClick={() => updateControl('audio', 'inputEnabled', !controls.audio.inputEnabled)}
                >
                  {controls.audio.inputEnabled ? 'On' : 'Off'}
                </button>
              </div>
              <div className="control-item">
                <div className="control-info">
                  <label>Output (Speakers)</label>
                  <p>Enable audio output</p>
                </div>
                <button 
                  className={`toggle ${controls.audio.outputEnabled ? 'active' : ''}`}
                  onClick={() => updateControl('audio', 'outputEnabled', !controls.audio.outputEnabled)}
                >
                  {controls.audio.outputEnabled ? 'On' : 'Off'}
                </button>
              </div>
              <div className="control-item">
                <div className="control-info">
                  <label>Volume</label>
                  <p>{controls.audio.volume}%</p>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  value={controls.audio.volume}
                  onChange={(e) => updateControl('audio', 'volume', parseInt(e.target.value))}
                  className="slider"
                />
              </div>
            </div>
          </div>

          <div className="control-section">
            <h3><Globe size={18} /> Network</h3>
            <div className="control-items">
              <div className="control-item">
                <div className="control-info">
                  <label>VPN</label>
                  <p>Use VPN connection</p>
                </div>
                <button 
                  className={`toggle ${controls.network.vpnEnabled ? 'active' : ''}`}
                  onClick={() => updateControl('network', 'vpnEnabled', !controls.network.vpnEnabled)}
                >
                  {controls.network.vpnEnabled ? 'On' : 'Off'}
                </button>
              </div>
              <div className="control-item">
                <div className="control-info">
                  <label>Proxy</label>
                  <p>Use proxy server</p>
                </div>
                <button 
                  className={`toggle ${controls.network.proxyEnabled ? 'active' : ''}`}
                  onClick={() => updateControl('network', 'proxyEnabled', !controls.network.proxyEnabled)}
                >
                  {controls.network.proxyEnabled ? 'On' : 'Off'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'agents' && (
        <div className="agent-controls-section">
          <div className="section-header">
            <h3>Per-Agent Device Permissions</h3>
            <p>Configure device access for each agent</p>
          </div>

          <div className="agent-controls-list">
            {AGENT_CONTROLS.map(agent => (
              <div key={agent.agentId} className="agent-control-card">
                <div 
                  className="agent-control-header"
                  onClick={() => setExpandedAgent(expandedAgent === agent.agentId ? null : agent.agentId)}
                >
                  <div className="agent-info">
                    <Cpu size={20} />
                    <div>
                      <h4>{agent.agentName}</h4>
                      <span className={`access-badge ${agent.deviceAccess}`}>
                        {agent.deviceAccess} access
                      </span>
                    </div>
                  </div>
                  <div className="header-actions">
                    <button 
                      className={`toggle ${agent.deviceAccess === 'full' ? 'active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        updateAgentControl(agent.agentId, 'deviceAccess', 
                          agent.deviceAccess === 'full' ? 'none' : 'full')
                      }}
                    >
                      {agent.deviceAccess === 'full' ? 'Full' : agent.deviceAccess === 'partial' ? 'Partial' : 'None'}
                    </button>
                    {expandedAgent === agent.agentId ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>

                {expandedAgent === agent.agentId && (
                  <div className="agent-control-body">
                    <div className="permission-grid">
                      <div className="permission-item">
                        <label>Network Access</label>
                        <button 
                          className={`toggle ${agent.networkAccess ? 'active' : ''}`}
                          onClick={() => updateAgentControl(agent.agentId, 'networkAccess', !agent.networkAccess)}
                        >
                          {agent.networkAccess ? 'Allowed' : 'Blocked'}
                        </button>
                      </div>
                      <div className="permission-item">
                        <label>File System</label>
                        <button 
                          className={`toggle ${agent.fileSystemAccess ? 'active' : ''}`}
                          onClick={() => updateAgentControl(agent.agentId, 'fileSystemAccess', !agent.fileSystemAccess)}
                        >
                          {agent.fileSystemAccess ? 'Allowed' : 'Blocked'}
                        </button>
                      </div>
                      <div className="permission-item">
                        <label>Clipboard</label>
                        <button 
                          className={`toggle ${agent.clipboardAccess ? 'active' : ''}`}
                          onClick={() => updateAgentControl(agent.agentId, 'clipboardAccess', !agent.clipboardAccess)}
                        >
                          {agent.clipboardAccess ? 'Allowed' : 'Blocked'}
                        </button>
                      </div>
                      <div className="permission-item">
                        <label>Camera</label>
                        <button 
                          className={`toggle ${agent.cameraAccess ? 'active' : ''}`}
                          onClick={() => updateAgentControl(agent.agentId, 'cameraAccess', !agent.cameraAccess)}
                        >
                          {agent.cameraAccess ? 'Allowed' : 'Blocked'}
                        </button>
                      </div>
                      <div className="permission-item">
                        <label>Microphone</label>
                        <button 
                          className={`toggle ${agent.microphoneAccess ? 'active' : ''}`}
                          onClick={() => updateAgentControl(agent.agentId, 'microphoneAccess', !agent.microphoneAccess)}
                        >
                          {agent.microphoneAccess ? 'Allowed' : 'Blocked'}
                        </button>
                      </div>
                    </div>

                    <div className="resource-control">
                      <label>Max Resource Usage: {agent.maxResourceUsage}%</label>
                      <input 
                        type="range" 
                        min="10" max="100" 
                        value={agent.maxResourceUsage}
                        onChange={(e) => updateAgentControl(agent.agentId, 'maxResourceUsage', parseInt(e.target.value))}
                        className="slider"
                      />
                    </div>

                    <div className="allowed-actions">
                      <label>Allowed Actions:</label>
                      <div className="action-chips">
                        {agent.allowedActions.map(action => (
                          <span key={action} className="action-chip">{action}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'teams' && (
        <div className="team-controls-section">
          <div className="section-header">
            <h3>Team Device Management</h3>
            <p>Configure shared devices and resource pools for teams</p>
          </div>

          <div className="team-devices-list">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Shared Device</th>
                  <th>Resource Pool</th>
                  <th>Max Agents</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Research Team</td>
                  <td>Orgo-VM-1</td>
                  <td>4 cores / 8GB</td>
                  <td>5</td>
                  <td><span className="status-badge running">Active</span></td>
                  <td><button className="btn btn-sm btn-secondary">Configure</button></td>
                </tr>
                <tr>
                  <td>Dev Team</td>
                  <td>Local-MacBook</td>
                  <td>8 cores / 16GB</td>
                  <td>10</td>
                  <td><span className="status-badge running">Active</span></td>
                  <td><button className="btn btn-sm btn-secondary">Configure</button></td>
                </tr>
                <tr>
                  <td>Content Team</td>
                  <td>None (Individual)</td>
                  <td>2 cores / 4GB</td>
                  <td>3</td>
                  <td><span className="status-badge paused">Paused</span></td>
                  <td><button className="btn btn-sm btn-secondary">Configure</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'network' && (
        <div className="network-section">
          <div className="section-header">
            <h3>Network Configuration</h3>
            <p>Configure network settings and monitoring</p>
          </div>

          <div className="network-info">
            <div className="network-stat">
              <Wifi size={24} />
              <span className="stat-label">Connection</span>
              <span className="stat-value">Connected</span>
            </div>
            <div className="network-stat">
              <Globe size={24} />
              <span className="stat-label">IP Address</span>
              <span className="stat-value">192.168.1.100</span>
            </div>
            <div className="network-stat">
              <Server size={24} />
              <span className="stat-label">DNS</span>
              <span className="stat-value">8.8.8.8</span>
            </div>
            <div className="network-stat">
              <Shield size={24} />
              <span className="stat-label">Firewall</span>
              <span className="stat-value status-success">Active</span>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}