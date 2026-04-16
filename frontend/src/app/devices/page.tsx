'use client'

import { useState } from 'react'
import Layout from '../layout'
import { 
  Server, Cpu, HardDrive, Globe, Plus, Activity, Power,
  Terminal, Cloud, Shield, Settings, Trash2, RefreshCw,
  Zap, Gauge, Network, ExternalLink
} from 'lucide-react'

interface VMDevice {
  id: string
  name: string
  provider: 'orgo' | 'hostinger' | 'aws' | 'gcp' | 'azure' | 'local'
  status: 'online' | 'offline' | 'booting' | 'error'
  ipAddress: string
  port: number
  cpuCores: number
  cpuUsage: number
  memoryGB: number
  memoryUsage: number
  storageGB: number
  storageUsage: number
  gpuAvailable: boolean
  costPerHour: number
  agents: { id: string; name: string; status: string }[]
  region: string
  uptime: string
  lastPing: string
}

const PROVIDER_CONFIG = {
  orgo: { 
    color: '#6366f1', 
    label: 'Orgo', 
    apiEndpoint: 'https://orgo.cloud/api',
    features: ['auto-scaling', 'container-support', ' dedicated-ip']
  },
  hostinger: { 
    color: '#f59e0b', 
    label: 'Hostinger', 
    apiEndpoint: 'https://hostinger.com/api',
    features: ['one-click-deploy', 'managed-db', 'free-ssl']
  },
  aws: { 
    color: '#ff9900', 
    label: 'AWS EC2', 
    apiEndpoint: 'https://aws.amazon.com/ec2',
    features: ['auto-scaling', 'load-balancing', 'lambda-integration']
  },
  gcp: { 
    color: '#4285f4', 
    label: 'Google Cloud', 
    apiEndpoint: 'https://cloud.google.com/compute',
    features: ['kubernetes', 'cloud-functions', 'bigquery']
  },
  azure: { 
    color: '#0078d4', 
    label: 'Azure', 
    apiEndpoint: 'https://azure.microsoft.com/virtual-machines',
    features: ['azure-functions', 'cosmos-db', 'active-directory']
  },
  local: { 
    color: '#22c55e', 
    label: 'Local', 
    apiEndpoint: 'localhost',
    features: ['zero-cost', 'privacy', 'full-control']
  },
}

const VM_PLANS = {
  orgo: [
    { name: 'Desktop S', cores: 1, ram: 2, storage: 20, price: 0.25 },
    { name: 'Desktop M', cores: 2, ram: 4, storage: 40, price: 0.50 },
    { name: 'Desktop L', cores: 4, ram: 8, storage: 80, price: 1.00 },
    { name: 'Desktop XL', cores: 8, ram: 16, storage: 160, price: 2.00 },
  ],
  hostinger: [
    { name: 'VPS Starter', cores: 1, ram: 2, storage: 20, price: 3.99 },
    { name: 'VPS Standard', cores: 2, ram: 4, storage: 50, price: 6.99 },
    { name: 'VPS Professional', cores: 4, ram: 8, storage: 100, price: 11.99 },
    { name: 'VPS Business', cores: 8, ram: 16, storage: 200, price: 19.99 },
  ],
}

export default function DevicesPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'orgo' | 'hostinger' | 'cloud' | 'local'>('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedVM, setSelectedVM] = useState<VMDevice | null>(null)
  const [selectedProvider, setSelectedProvider] = useState<string>('orgo')
  
  const [devices, setDevices] = useState<VMDevice[]>([
    { 
      id: '1', name: 'Orgo-Desktop-1', provider: 'orgo', status: 'online', 
      ipAddress: '10.0.1.101', port: 22, cpuCores: 4, cpuUsage: 45,
      memoryGB: 8, memoryUsage: 62, storageGB: 80, storageUsage: 35,
      gpuAvailable: false, costPerHour: 0.50, region: 'us-east-1',
      agents: [{ id: 'a1', name: 'Builder', status: 'running' }, { id: 'a2', name: 'Tester', status: 'idle' }],
      uptime: '2d 14h', lastPing: 'now'
    },
    { 
      id: '2', name: 'Orgo-Desktop-2', provider: 'orgo', status: 'online', 
      ipAddress: '10.0.1.102', port: 22, cpuCores: 2, cpuUsage: 30,
      memoryGB: 4, memoryUsage: 45, storageGB: 40, storageUsage: 20,
      gpuAvailable: false, costPerHour: 0.25, region: 'us-east-1',
      agents: [{ id: 'a3', name: 'Researcher', status: 'running' }],
      uptime: '5d 8h', lastPing: 'now'
    },
    { 
      id: '3', name: 'Hostinger-VPS-1', provider: 'hostinger', status: 'online', 
      ipAddress: '192.168.1.50', port: 22, cpuCores: 2, cpuUsage: 25,
      memoryGB: 4, memoryUsage: 55, storageGB: 50, storageUsage: 40,
      gpuAvailable: false, costPerHour: 0.15, region: 'eu-central',
      agents: [{ id: 'a4', name: 'API-Server', status: 'running' }],
      uptime: '1d 2h', lastPing: 'now'
    },
    { 
      id: '4', name: 'AWS-EC2-Dev', provider: 'aws', status: 'offline', 
      ipAddress: '54.123.45.67', port: 22, cpuCores: 4, cpuUsage: 0,
      memoryGB: 8, memoryUsage: 0, storageGB: 100, storageUsage: 0,
      gpuAvailable: true, costPerHour: 0.80, region: 'us-west-2',
      agents: [],
      uptime: '0h', lastPing: '5m ago'
    },
    { 
      id: '5', name: 'Local-MacBook', provider: 'local', status: 'online', 
      ipAddress: '192.168.1.100', port: 22, cpuCores: 8, cpuUsage: 70,
      memoryGB: 16, memoryUsage: 85, storageGB: 512, storageUsage: 45,
      gpuAvailable: true, costPerHour: 0, region: 'local',
      agents: [
        { id: 'a5', name: 'Coordinator', status: 'running' },
        { id: 'a6', name: 'Reviewer', status: 'running' },
        { id: 'a7', name: 'Deployer', status: 'idle' },
      ],
      uptime: '7d 3h', lastPing: 'now'
    },
  ])

  const filteredDevices = activeTab === 'all' 
    ? devices 
    : activeTab === 'cloud'
      ? devices.filter(d => ['aws', 'gcp', 'azure'].includes(d.provider))
      : devices.filter(d => d.provider === activeTab)

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'online': return '#22c55e'
      case 'offline': return '#94a3b8'
      case 'booting': return '#f59e0b'
      case 'error': return '#ef4444'
      default: return '#94a3b8'
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>🖥️ VM Controller</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
            Manage agent execution environments across providers
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} /> Add VM
        </button>
      </div>

      <div className="tabs">
        <div className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>
          All ({devices.length})
        </div>
        <div className={`tab ${activeTab === 'orgo' ? 'active' : ''}`} onClick={() => setActiveTab('orgo')}>
          Orgo ({devices.filter(d => d.provider === 'orgo').length})
        </div>
        <div className={`tab ${activeTab === 'hostinger' ? 'active' : ''}`} onClick={() => setActiveTab('hostinger')}>
          Hostinger ({devices.filter(d => d.provider === 'hostinger').length})
        </div>
        <div className={`tab ${activeTab === 'cloud' ? 'active' : ''}`} onClick={() => setActiveTab('cloud')}>
          Cloud ({devices.filter(d => ['aws', 'gcp', 'azure'].includes(d.provider)).length})
        </div>
        <div className={`tab ${activeTab === 'local' ? 'active' : ''}`} onClick={() => setActiveTab('local')}>
          Local ({devices.filter(d => d.provider === 'local').length})
        </div>
      </div>

      <div className="vm-stats-row">
        <div className="vm-stat">
          <div className="vm-stat-icon" style={{ background: '#22c55e20', color: '#22c55e' }}>
            <Power size={20} />
          </div>
          <div>
            <div className="vm-stat-value">{devices.filter(d => d.status === 'online').length}</div>
            <div className="vm-stat-label">Online</div>
          </div>
        </div>
        <div className="vm-stat">
          <div className="vm-stat-icon" style={{ background: '#6366f120', color: '#6366f1' }}>
            <Server size={20} />
          </div>
          <div>
            <div className="vm-stat-value">{devices.reduce((a, d) => a + d.agents.length, 0)}</div>
            <div className="vm-stat-label">Total Agents</div>
          </div>
        </div>
        <div className="vm-stat">
          <div className="vm-stat-icon" style={{ background: '#f59e0b20', color: '#f59e0b' }}>
            <Gauge size={20} />
          </div>
          <div>
            <div className="vm-stat-value">${devices.reduce((a, d) => a + d.costPerHour, 0).toFixed(2)}/hr</div>
            <div className="vm-stat-label">Total Cost</div>
          </div>
        </div>
        <div className="vm-stat">
          <div className="vm-stat-icon" style={{ background: '#22d3ee20', color: '#22d3ee' }}>
            <Network size={20} />
          </div>
          <div>
            <div className="vm-stat-value">{devices.filter(d => d.gpuAvailable).length}</div>
            <div className="vm-stat-label">GPU Capable</div>
          </div>
        </div>
      </div>

      <div className="devices-grid">
        {filteredDevices.map(vm => {
          const provider = PROVIDER_CONFIG[vm.provider as keyof typeof PROVIDER_CONFIG]
          return (
            <div 
              key={vm.id} 
              className={`vm-card ${vm.status}`}
              onClick={() => setSelectedVM(vm)}
            >
              <div className="vm-header">
                <div className="vm-provider" style={{ background: provider?.color || '#6366f1' }}>
                  {provider?.label || vm.provider}
                </div>
                <div className={`vm-status ${vm.status}`}>
                  <span className="status-dot" style={{ background: getStatusColor(vm.status) }} />
                  {vm.status}
                </div>
              </div>

              <div className="vm-name-row">
                <Server size={20} />
                <span className="vm-name">{vm.name}</span>
              </div>

              <div className="vm-connection">
                <ExternalLink size={14} />
                <span>{vm.ipAddress}:{vm.port}</span>
                <span className="vm-region">• {vm.region}</span>
              </div>

              {vm.status === 'online' && (
                <>
                  <div className="vm-metrics">
                    <div className="metric">
                      <div className="metric-header">
                        <Cpu size={14} />
                        <span>CPU</span>
                        <span className="metric-value">{vm.cpuUsage}%</span>
                      </div>
                      <div className="metric-bar">
                        <div 
                          className="metric-fill" 
                          style={{ 
                            width: `${vm.cpuUsage}%`,
                            background: vm.cpuUsage > 80 ? '#ef4444' : '#22c55e'
                          }} 
                        />
                      </div>
                    </div>
                    <div className="metric">
                      <div className="metric-header">
                        <HardDrive size={14} />
                        <span>RAM</span>
                        <span className="metric-value">{vm.memoryUsage}%</span>
                      </div>
                      <div className="metric-bar">
                        <div 
                          className="metric-fill" 
                          style={{ 
                            width: `${vm.memoryUsage}%`,
                            background: vm.memoryUsage > 80 ? '#ef4444' : '#22c55e'
                          }} 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="vm-specs">
                    <span>{vm.cpuCores} cores</span>
                    <span>{vm.memoryGB}GB RAM</span>
                    <span>{vm.storageGB}GB SSD</span>
                    {vm.gpuAvailable && <span className="gpu-badge">GPU</span>}
                  </div>

                  <div className="vm-agents">
                    <div className="vm-agents-label">Running Agents:</div>
                    <div className="agent-tags">
                      {vm.agents.map(agent => (
                        <span key={agent.id} className={`agent-tag ${agent.status}`}>
                          {agent.name}
                        </span>
                      ))}
                      {vm.agents.length === 0 && <span className="no-agents">None</span>}
                    </div>
                  </div>

                  <div className="vm-footer">
                    <div className="vm-cost">
                      {vm.costPerHour > 0 ? `$${vm.costPerHour.toFixed(2)}/hr` : 'Free'}
                    </div>
                    <div className="vm-actions">
                      <button className="vm-action" title="Terminal"><Terminal size={14} /></button>
                      <button className="vm-action" title="Settings"><Settings size={14} /></button>
                      <button className="vm-action danger" title="Stop"><Power size={14} /></button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New VM</h2>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="provider-select">
                <h3>Select Provider</h3>
                <div className="provider-grid">
                  {Object.entries(PROVIDER_CONFIG).map(([key, config]) => (
                    <div 
                      key={key}
                      className={`provider-option ${selectedProvider === key ? 'selected' : ''}`}
                      onClick={() => setSelectedProvider(key)}
                      style={{ borderColor: selectedProvider === key ? config.color : 'transparent' }}
                    >
                      <div className="provider-icon" style={{ background: config.color }}>
                        {key === 'local' ? <HardDrive size={20} /> : <Cloud size={20} />}
                      </div>
                      <span>{config.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedProvider !== 'local' && (
                <div className="vm-plans">
                  <h3>Select Plan</h3>
                  <div className="plans-grid">
                    {(VM_PLANS[selectedProvider as keyof typeof VM_PLANS] || VM_PLANS.hostinger).map((plan, i) => (
                      <div key={i} className="plan-option">
                        <div className="plan-name">{plan.name}</div>
                        <div className="plan-specs">
                          {plan.cores} cores • {plan.ram}GB RAM • {plan.storage}GB
                        </div>
                        <div className="plan-price">${plan.price}/mo</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="vm-config">
                <h3>Configuration</h3>
                <div className="config-grid">
                  <div className="config-field">
                    <label>VM Name</label>
                    <input type="text" placeholder="my-agent-vm" className="input" />
                  </div>
                  <div className="config-field">
                    <label>SSH Key (optional)</label>
                    <input type="text" placeholder="path/to/key" className="input" />
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn btn-primary">
                <Zap size={16} /> Provision VM
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedVM && (
        <div className="modal-overlay" onClick={() => setSelectedVM(null)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📊 {selectedVM.name}</h2>
              <button className="btn-icon" onClick={() => setSelectedVM(null)}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="vm-detail-grid">
                <div className="detail-section">
                  <h3>Connection</h3>
                  <div className="detail-row">
                    <span>IP Address</span>
                    <code>{selectedVM.ipAddress}</code>
                  </div>
                  <div className="detail-row">
                    <span>Port</span>
                    <code>{selectedVM.port}</code>
                  </div>
                  <div className="detail-row">
                    <span>Region</span>
                    <span>{selectedVM.region}</span>
                  </div>
                  <div className="detail-row">
                    <span>Uptime</span>
                    <span>{selectedVM.uptime}</span>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Resources</h3>
                  <div className="detail-row">
                    <span>CPU</span>
                    <span>{selectedVM.cpuCores} cores ({selectedVM.cpuUsage}% used)</span>
                  </div>
                  <div className="detail-row">
                    <span>Memory</span>
                    <span>{selectedVM.memoryGB}GB ({selectedVM.memoryUsage}% used)</span>
                  </div>
                  <div className="detail-row">
                    <span>Storage</span>
                    <span>{selectedVM.storageGB}GB ({selectedVM.storageUsage}% used)</span>
                  </div>
                  <div className="detail-row">
                    <span>GPU</span>
                    <span>{selectedVM.gpuAvailable ? 'Available' : 'Not available'}</span>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Assigned Agents</h3>
                  {selectedVM.agents.length > 0 ? (
                    <div className="agent-list">
                      {selectedVM.agents.map(agent => (
                        <div key={agent.id} className="agent-row">
                          <span>{agent.name}</span>
                          <span className={`status ${agent.status}`}>{agent.status}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="empty">No agents assigned</p>
                  )}
                  <button className="btn btn-secondary" style={{ marginTop: '1rem' }}>
                    <Plus size={14} /> Assign Agent
                  </button>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-danger">
                <Trash2 size={16} /> Destroy VM
              </button>
              <button className="btn btn-secondary">
                <RefreshCw size={16} /> Reboot
              </button>
              <button className="btn btn-primary">
                <Terminal size={16} /> SSH
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}