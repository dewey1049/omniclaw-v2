'use client'

import { useState } from 'react'
import Layout from '../layout'
import { 
  Bot, MessageSquare, Send, Activity, Plus, Settings, Hash, 
  Users, MessageCircle, Phone, Video, Image, File, Zap,
  TrendingUp, Clock, AlertCircle, CheckCircle, XCircle
} from 'lucide-react'

interface BotActivity {
  id: string
  type: 'message' | 'command' | 'trigger' | 'error'
  content: string
  timestamp: string
  user: string
  channel?: string
}

interface BotChannel {
  id: string
  name: string
  type: 'text' | 'voice' | 'group'
  messages: number
  lastActivity: string
}

interface Bot {
  id: string
  name: string
  platform: 'discord' | 'telegram' | 'whatsapp'
  status: 'active' | 'inactive' | 'error'
  avatar?: string
  servers?: number
  chats?: number
  contacts?: number
  messagesToday: number
  commandsRun: number
  uptime: string
  lastError?: string
  channels?: BotChannel[]
  recentActivity?: BotActivity[]
  config: {
    prefix?: string
    responseMode: 'ai' | 'keyword' | 'hybrid'
    allowedChannels?: string[]
    autoReply: boolean
    aiModel?: string
  }
}

const PLATFORM_CONFIG = {
  discord: {
    color: '#5865F2',
    icon: <Bot size={24} />,
    label: 'Discord',
    features: ['Server Management', 'Voice Channels', 'Webhooks', 'Slash Commands'],
    maxServers: 100,
  },
  telegram: {
    color: '#0088cc',
    icon: <MessageCircle size={24} />,
    label: 'Telegram',
    features: ['Bot API', 'Inline Mode', 'Payments', 'Keyboard'],
    maxChats: 1000,
  },
  whatsapp: {
    color: '#25d366',
    icon: <Phone size={24} />,
    label: 'WhatsApp',
    features: ['Business API', 'Media Support', 'Templates', 'Labels'],
    maxContacts: 500,
  },
}

export default function BotsPage() {
  const [activePlatform, setActivePlatform] = useState<'all' | 'discord' | 'telegram' | 'whatsapp'>('all')
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)

  const [bots, setBots] = useState<Bot[]>([
    {
      id: '1',
      name: 'Omniclaw-Assistant',
      platform: 'discord',
      status: 'active',
      servers: 5,
      messagesToday: 156,
      commandsRun: 42,
      uptime: '3d 12h',
      channels: [
        { id: 'c1', name: 'general', type: 'text', messages: 89, lastActivity: '2m ago' },
        { id: 'c2', name: 'ai-commands', type: 'text', messages: 45, lastActivity: '5m ago' },
        { id: 'c3', name: 'dev-talk', type: 'text', messages: 22, lastActivity: '1h ago' },
      ],
      recentActivity: [
        { id: 'a1', type: 'command', content: '/ask Build a Python API', user: 'john_doe', timestamp: '2m ago', channel: 'ai-commands' },
        { id: 'a2', type: 'message', content: 'Processing your request...', user: 'system', timestamp: '2m ago', channel: 'ai-commands' },
        { id: 'a3', type: 'command', content: '/status', user: 'jane_smith', timestamp: '5m ago', channel: 'general' },
        { id: 'a4', type: 'trigger', content: 'Keyword: help', user: 'new_user', timestamp: '10m ago', channel: 'general' },
      ],
      config: { prefix: '/', responseMode: 'ai', autoReply: true, aiModel: 'claude-sonnet' }
    },
    {
      id: '2',
      name: 'Omniclaw-Telegram',
      platform: 'telegram',
      status: 'active',
      chats: 12,
      messagesToday: 89,
      commandsRun: 28,
      uptime: '5d 8h',
      channels: [
        { id: 't1', name: 'Omniclaw Group', type: 'group', messages: 67, lastActivity: '1m ago' },
        { id: 't2', name: 'Dev Support', type: 'group', messages: 22, lastActivity: '15m ago' },
      ],
      recentActivity: [
        { id: 'a5', type: 'command', content: '/build Create a REST API', user: 'alex_dev', timestamp: '3m ago' },
        { id: 'a6', type: 'message', content: 'Here is your API code...', user: 'bot', timestamp: '3m ago' },
        { id: 'a7', type: 'command', content: '/help', user: 'new_user', timestamp: '20m ago' },
      ],
      config: { prefix: '/', responseMode: 'hybrid', autoReply: true }
    },
    {
      id: '3',
      name: 'Omniclaw-WhatsApp',
      platform: 'whatsapp',
      status: 'inactive',
      contacts: 0,
      messagesToday: 0,
      commandsRun: 0,
      uptime: '0h',
      recentActivity: [],
      config: { responseMode: 'keyword', autoReply: false }
    },
    {
      id: '4',
      name: 'Test-Discord-Bot',
      platform: 'discord',
      status: 'error',
      servers: 1,
      messagesToday: 5,
      commandsRun: 2,
      uptime: '0h',
      lastError: 'Rate limit exceeded',
      channels: [],
      recentActivity: [
        { id: 'a8', type: 'error', content: '429 Too Many Requests', user: 'system', timestamp: '30m ago' },
      ],
      config: { prefix: '!', responseMode: 'keyword', autoReply: false }
    },
  ])

  const filteredBots = activePlatform === 'all' 
    ? bots 
    : bots.filter(b => b.platform === activePlatform)

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'active': return <CheckCircle size={16} color="#22c55e" />
      case 'inactive': return <XCircle size={16} color="#94a3b8" />
      case 'error': return <AlertCircle size={16} color="#ef4444" />
      default: return null
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>🤖 Bot Controller</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
            Manage messaging bots across Discord, Telegram, and WhatsApp
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} /> Add Bot
        </button>
      </div>

      <div className="tabs">
        <div className={`tab ${activePlatform === 'all' ? 'active' : ''}`} onClick={() => setActivePlatform('all')}>
          All Bots ({bots.length})
        </div>
        <div className={`tab ${activePlatform === 'discord' ? 'active' : ''}`} onClick={() => setActivePlatform('discord')}>
          Discord ({bots.filter(b => b.platform === 'discord').length})
        </div>
        <div className={`tab ${activePlatform === 'telegram' ? 'active' : ''}`} onClick={() => setActivePlatform('telegram')}>
          Telegram ({bots.filter(b => b.platform === 'telegram').length})
        </div>
        <div className={`tab ${activePlatform === 'whatsapp' ? 'active' : ''}`} onClick={() => setActivePlatform('whatsapp')}>
          WhatsApp ({bots.filter(b => b.platform === 'whatsapp').length})
        </div>
      </div>

      <div className="bot-stats-row">
        <div className="bot-stat">
          <div className="bot-stat-icon" style={{ background: '#22c55e20', color: '#22c55e' }}>
            <CheckCircle size={20} />
          </div>
          <div>
            <div className="bot-stat-value">{bots.filter(b => b.status === 'active').length}</div>
            <div className="bot-stat-label">Active</div>
          </div>
        </div>
        <div className="bot-stat">
          <div className="bot-stat-icon" style={{ background: '#6366f120', color: '#6366f1' }}>
            <MessageSquare size={20} />
          </div>
          <div>
            <div className="bot-stat-value">{bots.reduce((a, b) => a + b.messagesToday, 0)}</div>
            <div className="bot-stat-label">Messages Today</div>
          </div>
        </div>
        <div className="bot-stat">
          <div className="bot-stat-icon" style={{ background: '#f59e0b20', color: '#f59e0b' }}>
            <Zap size={20} />
          </div>
          <div>
            <div className="bot-stat-value">{bots.reduce((a, b) => a + b.commandsRun, 0)}</div>
            <div className="bot-stat-label">Commands Run</div>
          </div>
        </div>
        <div className="bot-stat">
          <div className="bot-stat-icon" style={{ background: '#ef444420', color: '#ef4444' }}>
            <AlertCircle size={20} />
          </div>
          <div>
            <div className="bot-stat-value">{bots.filter(b => b.status === 'error').length}</div>
            <div className="bot-stat-label">Errors</div>
          </div>
        </div>
      </div>

      <div className="bots-grid">
        {filteredBots.map(bot => {
          const config = PLATFORM_CONFIG[bot.platform as keyof typeof PLATFORM_CONFIG]
          return (
            <div 
              key={bot.id} 
              className={`bot-card ${bot.status}`}
              onClick={() => setSelectedBot(bot)}
            >
              <div className="bot-header">
                <div className="bot-platform" style={{ background: config?.color || '#6366f1' }}>
                  {config?.icon || <Bot size={20} />}
                </div>
                <div className="bot-info">
                  <div className="bot-name">{bot.name}</div>
                  <div className="bot-platform-label">{config?.label || bot.platform}</div>
                </div>
                <div className="bot-status-badge">
                  {getStatusIcon(bot.status)}
                  <span>{bot.status}</span>
                </div>
              </div>

              <div className="bot-metrics">
                <div className="bot-metric">
                  <span className="metric-icon">
                    {bot.platform === 'discord' ? <Users size={14} /> :
                     bot.platform === 'telegram' ? <MessageCircle size={14} /> :
                     <Phone size={14} />}
                  </span>
                  <span className="metric-value">
                    {bot.servers ? `${bot.servers} servers` :
                     bot.chats ? `${bot.chats} chats` :
                     bot.contacts ? `${bot.contacts} contacts` : 'Not connected'}
                  </span>
                </div>
                <div className="bot-metric">
                  <MessageSquare size={14} />
                  <span className="metric-value">{bot.messagesToday} today</span>
                </div>
                <div className="bot-metric">
                  <Zap size={14} />
                  <span className="metric-value">{bot.commandsRun} commands</span>
                </div>
              </div>

              {bot.status === 'active' && (
                <div className="bot-channels">
                  <div className="channels-label">Active Channels:</div>
                  <div className="channel-tags">
                    {bot.channels?.slice(0, 3).map(ch => (
                      <span key={ch.id} className="channel-tag">
                        {ch.type === 'text' ? <Hash size={12} /> : null}
                        {ch.name}
                      </span>
                    ))}
                    {(bot.channels?.length || 0) > 3 && (
                      <span className="channel-tag more">+{(bot.channels?.length || 0) - 3}</span>
                    )}
                  </div>
                </div>
              )}

              {bot.lastError && (
                <div className="bot-error">
                  <AlertCircle size={14} />
                  <span>{bot.lastError}</span>
                </div>
              )}

              <div className="bot-footer">
                <div className="bot-uptime">
                  <Clock size={14} />
                  <span>Uptime: {bot.uptime}</span>
                </div>
                <div className="bot-actions">
                  <button className="bot-action" title="Configure">
                    <Settings size={14} />
                  </button>
                  <button className="bot-action" title="Test">
                    <Send size={14} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Bot</h2>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="platform-select">
                <h3>Select Platform</h3>
                <div className="platform-grid">
                  {Object.entries(PLATFORM_CONFIG).map(([key, config]) => (
                    <div key={key} className="platform-option">
                      <div className="platform-icon" style={{ background: config.color }}>
                        {config.icon}
                      </div>
                      <span>{config.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bot-config-form">
                <div className="config-field">
                  <label>Bot Name</label>
                  <input type="text" placeholder="my-bot" className="input" />
                </div>
                <div className="config-field">
                  <label>API Token</label>
                  <input type="password" placeholder="Enter bot token" className="input" />
                </div>
                <div className="config-field">
                  <label>Response Mode</label>
                  <select className="input">
                    <option value="ai">AI-Powered</option>
                    <option value="keyword">Keyword-Based</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn btn-primary">
                <Zap size={16} /> Connect Bot
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedBot && (
        <div className="modal-overlay" onClick={() => setSelectedBot(null)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-content">
                <div className="bot-platform large" style={{ background: PLATFORM_CONFIG[selectedBot.platform as keyof typeof PLATFORM_CONFIG]?.color }}>
                  {PLATFORM_CONFIG[selectedBot.platform as keyof typeof PLATFORM_CONFIG]?.icon}
                </div>
                <div>
                  <h2>{selectedBot.name}</h2>
                  <span className="platform-label">{PLATFORM_CONFIG[selectedBot.platform as keyof typeof PLATFORM_CONFIG]?.label}</span>
                </div>
              </div>
              <button className="btn-icon" onClick={() => setSelectedBot(null)}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="bot-detail-grid">
                <div className="detail-section">
                  <h3>📊 Statistics</h3>
                  <div className="stats-grid-3">
                    <div className="stat-box">
                      <MessageSquare size={20} />
                      <div className="stat-value">{selectedBot.messagesToday}</div>
                      <div className="stat-label">Messages Today</div>
                    </div>
                    <div className="stat-box">
                      <Zap size={20} />
                      <div className="stat-value">{selectedBot.commandsRun}</div>
                      <div className="stat-label">Commands Run</div>
                    </div>
                    <div className="stat-box">
                      <Clock size={20} />
                      <div className="stat-value">{selectedBot.uptime}</div>
                      <div className="stat-label">Uptime</div>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>⚙️ Configuration</h3>
                  <div className="config-details">
                    <div className="config-row">
                      <span>Prefix</span>
                      <code>{selectedBot.config.prefix || 'None'}</code>
                    </div>
                    <div className="config-row">
                      <span>Response Mode</span>
                      <span>{selectedBot.config.responseMode}</span>
                    </div>
                    <div className="config-row">
                      <span>Auto Reply</span>
                      <span>{selectedBot.config.autoReply ? 'Enabled' : 'Disabled'}</span>
                    </div>
                    {selectedBot.config.aiModel && (
                      <div className="config-row">
                        <span>AI Model</span>
                        <span>{selectedBot.config.aiModel}</span>
                      </div>
                    )}
                  </div>
                </div>

                {selectedBot.channels && selectedBot.channels.length > 0 && (
                  <div className="detail-section">
                    <h3>#️⃣ Channels</h3>
                    <div className="channels-list">
                      {selectedBot.channels.map(ch => (
                        <div key={ch.id} className="channel-row">
                          <div className="channel-info">
                            <Hash size={14} />
                            <span>{ch.name}</span>
                          </div>
                          <div className="channel-stats">
                            <span>{ch.messages} msgs</span>
                            <span className="last-activity">{ch.lastActivity}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="detail-section">
                  <h3>📋 Recent Activity</h3>
                  <div className="activity-list">
                    {selectedBot.recentActivity?.length ? (
                      selectedBot.recentActivity.slice(0, 8).map(act => (
                        <div key={act.id} className={`activity-item ${act.type}`}>
                          <div className="activity-icon">
                            {act.type === 'command' && <Zap size={12} />}
                            {act.type === 'message' && <MessageSquare size={12} />}
                            {act.type === 'trigger' && <Hash size={12} />}
                            {act.type === 'error' && <AlertCircle size={12} />}
                          </div>
                          <div className="activity-content">
                            <span className="activity-text">{act.content}</span>
                            <span className="activity-meta">
                              {act.user} {act.channel && `in #${act.channel}`} • {act.timestamp}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="empty">No recent activity</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              {selectedBot.status === 'active' ? (
                <button className="btn btn-danger">
                  <XCircle size={16} /> Disconnect
                </button>
              ) : (
                <button className="btn btn-primary">
                  <Zap size={16} /> Connect
                </button>
              )}
              <button className="btn btn-secondary">
                <Settings size={16} /> Configure
              </button>
              <button className="btn btn-secondary">
                <Send size={16} /> Test
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}