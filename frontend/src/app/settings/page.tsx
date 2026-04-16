'use client'

import { useState } from 'react'
import Layout from '../layout'
import { 
  Settings, User, Bell, Palette, Globe, Database, Key, 
  Shield, Clock, Languages, Monitor, Zap, Save, RotateCcw,
  Check, AlertTriangle, Moon, Sun, Maximize2, Minimize2
} from 'lucide-react'

interface ConfigSection {
  id: string
  label: string
  icon: React.ReactNode
}

const CONFIG_SECTIONS: ConfigSection[] = [
  { id: 'general', label: 'General', icon: <Settings size={18} /> },
  { id: 'account', label: 'Account', icon: <User size={18} /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
  { id: 'appearance', label: 'Appearance', icon: <Palette size={18} /> },
  { id: 'language', label: 'Language & Region', icon: <Languages size={18} /> },
  { id: 'execution', label: 'Execution', icon: <Zap size={18} /> },
  { id: 'storage', label: 'Storage & Data', icon: <Database size={18} /> },
  { id: 'api', label: 'API Keys', icon: <Key size={18} /> },
  { id: 'security', label: 'Security', icon: <Shield size={18} /> },
  { id: 'advanced', label: 'Advanced', icon: <Monitor size={18} /> },
]

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('general')
  const [config, setConfig] = useState({
    general: {
      defaultModel: 'claude-sonnet-4-20250514',
      autoSave: true,
      telemetry: true,
      autoUpdate: true,
      startMinimized: false,
    },
    account: {
      username: 'admin',
      email: 'admin@omniclaw.local',
      avatar: '',
    },
    notifications: {
      emailAlerts: true,
      pushNotifications: true,
      costAlerts: true,
      errorAlerts: true,
      weeklyReport: false,
    },
    appearance: {
      theme: 'dark',
      fontSize: 'medium',
      reducedMotion: false,
      compactMode: false,
    },
    language: {
      language: 'en',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '24h',
    },
    execution: {
      maxConcurrentAgents: 10,
      defaultExecutionMode: 'smart',
      costAlertThreshold: 100,
      autoPauseOnBudget: true,
      defaultTimeout: 300,
    },
    storage: {
      cacheSize: '2GB',
      maxMemory: '5GB',
      autoCleanup: true,
      retentionDays: 30,
    },
    api: {
      openai: '',
      anthropic: '',
      google: '',
      huggingface: '',
    },
    security: {
      twoFactor: false,
      sessionTimeout: 30,
      auditLogging: true,
      encryptLocal: true,
    },
    advanced: {
      debugMode: false,
      experimentalFeatures: false,
      devTools: false,
      resetOnStartup: false,
    }
  })

  const updateConfig = (section: string, key: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [key]: value
      }
    }))
  }

  const renderSection = () => {
    const section = config[activeSection as keyof typeof config]
    
    switch (activeSection) {
      case 'general':
        return (
          <div className="config-section">
            <h3>General Settings</h3>
            
            <div className="config-group">
              <label>Default AI Model</label>
              <select 
                value={section.defaultModel}
                onChange={(e) => updateConfig('general', 'defaultModel', e.target.value)}
                className="input"
              >
                <option value="claude-opus-4-20250514">Claude Opus (Premium)</option>
                <option value="claude-sonnet-4-20250514">Claude Sonnet (Balanced)</option>
                <option value="claude-haiku-3-20240307">Claude Haiku (Fast)</option>
                <option value="gpt-4-turbo">GPT-4 Turbo</option>
                <option value="gemini-pro">Gemini Pro</option>
              </select>
            </div>

            <div className="config-toggle">
              <div>
                <label>Auto-save Progress</label>
                <p>Automatically save agent states and progress</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.autoSave}
                onChange={(e) => updateConfig('general', 'autoSave', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Telemetry</label>
                <p>Send anonymous usage data to improve Omniclaw</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.telemetry}
                onChange={(e) => updateConfig('general', 'telemetry', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Auto-update</label>
                <p>Automatically install updates</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.autoUpdate}
                onChange={(e) => updateConfig('general', 'autoUpdate', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Start Minimized</label>
                <p>Start app minimized to system tray</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.startMinimized}
                onChange={(e) => updateConfig('general', 'startMinimized', e.target.checked)}
              />
            </div>
          </div>
        )

      case 'account':
        return (
          <div className="config-section">
            <h3>Account Settings</h3>
            
            <div className="config-group">
              <label>Username</label>
              <input 
                type="text" 
                value={section.username}
                onChange={(e) => updateConfig('account', 'username', e.target.value)}
                className="input"
              />
            </div>

            <div className="config-group">
              <label>Email</label>
              <input 
                type="email" 
                value={section.email}
                onChange={(e) => updateConfig('account', 'email', e.target.value)}
                className="input"
              />
            </div>

            <div className="config-group">
              <label>Avatar</label>
              <div className="avatar-upload">
                <div className="avatar-preview">
                  {section.username[0].toUpperCase()}
                </div>
                <button className="btn btn-secondary">Change</button>
              </div>
            </div>
          </div>
        )

      case 'notifications':
        return (
          <div className="config-section">
            <h3>Notification Preferences</h3>
            
            <div className="config-toggle">
              <div>
                <label>Email Alerts</label>
                <p>Receive important alerts via email</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.emailAlerts}
                onChange={(e) => updateConfig('notifications', 'emailAlerts', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Push Notifications</label>
                <p>Desktop notifications for real-time events</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.pushNotifications}
                onChange={(e) => updateConfig('notifications', 'pushNotifications', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Cost Alerts</label>
                <p>Alert when spending exceeds threshold</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.costAlerts}
                onChange={(e) => updateConfig('notifications', 'costAlerts', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Error Alerts</label>
                <p>Immediate notification on errors</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.errorAlerts}
                onChange={(e) => updateConfig('notifications', 'errorAlerts', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Weekly Report</label>
                <p>Receive weekly summary report</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.weeklyReport}
                onChange={(e) => updateConfig('notifications', 'weeklyReport', e.target.checked)}
              />
            </div>
          </div>
        )

      case 'appearance':
        return (
          <div className="config-section">
            <h3>Appearance</h3>
            
            <div className="config-group">
              <label>Theme</label>
              <div className="theme-options">
                <button 
                  className={`theme-btn ${section.theme === 'dark' ? 'active' : ''}`}
                  onClick={() => updateConfig('appearance', 'theme', 'dark')}
                >
                  <Moon size={18} /> Dark
                </button>
                <button 
                  className={`theme-btn ${section.theme === 'light' ? 'active' : ''}`}
                  onClick={() => updateConfig('appearance', 'theme', 'light')}
                >
                  <Sun size={18} /> Light
                </button>
                <button 
                  className={`theme-btn ${section.theme === 'system' ? 'active' : ''}`}
                  onClick={() => updateConfig('appearance', 'theme', 'system')}
                >
                  <Monitor size={18} /> System
                </button>
              </div>
            </div>

            <div className="config-group">
              <label>Font Size</label>
              <select 
                value={section.fontSize}
                onChange={(e) => updateConfig('appearance', 'fontSize', e.target.value)}
                className="input"
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>

            <div className="config-toggle">
              <div>
                <label>Reduced Motion</label>
                <p>Minimize animations</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.reducedMotion}
                onChange={(e) => updateConfig('appearance', 'reducedMotion', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Compact Mode</label>
                <p>Use smaller UI elements</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.compactMode}
                onChange={(e) => updateConfig('appearance', 'compactMode', e.target.checked)}
              />
            </div>
          </div>
        )

      case 'language':
        return (
          <div className="config-section">
            <h3>Language & Region</h3>
            
            <div className="config-group">
              <label>Language</label>
              <select 
                value={section.language}
                onChange={(e) => updateConfig('language', 'language', e.target.value)}
                className="input"
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="ja">日本語</option>
                <option value="zh">中文</option>
              </select>
            </div>

            <div className="config-group">
              <label>Timezone</label>
              <select 
                value={section.timezone}
                onChange={(e) => updateConfig('language', 'timezone', e.target.value)}
                className="input"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="Europe/London">London</option>
                <option value="Asia/Tokyo">Tokyo</option>
              </select>
            </div>

            <div className="config-group">
              <label>Date Format</label>
              <select 
                value={section.dateFormat}
                onChange={(e) => updateConfig('language', 'dateFormat', e.target.value)}
                className="input"
              >
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>

            <div className="config-group">
              <label>Time Format</label>
              <select 
                value={section.timeFormat}
                onChange={(e) => updateConfig('language', 'timeFormat', e.target.value)}
                className="input"
              >
                <option value="12h">12-hour</option>
                <option value="24h">24-hour</option>
              </select>
            </div>
          </div>
        )

      case 'execution':
        return (
          <div className="config-section">
            <h3>Execution Settings</h3>
            
            <div className="config-group">
              <label>Max Concurrent Agents</label>
              <input 
                type="number" 
                value={section.maxConcurrentAgents}
                onChange={(e) => updateConfig('execution', 'maxConcurrentAgents', parseInt(e.target.value))}
                className="input"
                min={1}
                max={100}
              />
            </div>

            <div className="config-group">
              <label>Default Execution Mode</label>
              <select 
                value={section.defaultExecutionMode}
                onChange={(e) => updateConfig('execution', 'defaultExecutionMode', e.target.value)}
                className="input"
              >
                <option value="local">Local Only</option>
                <option value="cloud">Cloud Only</option>
                <option value="smart">Smart Mode</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div className="config-group">
              <label>Cost Alert Threshold ($/month)</label>
              <input 
                type="number" 
                value={section.costAlertThreshold}
                onChange={(e) => updateConfig('execution', 'costAlertThreshold', parseInt(e.target.value))}
                className="input"
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Auto-pause on Budget</label>
                <p>Pause all agents when budget exceeded</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.autoPauseOnBudget}
                onChange={(e) => updateConfig('execution', 'autoPauseOnBudget', e.target.checked)}
              />
            </div>

            <div className="config-group">
              <label>Default Timeout (seconds)</label>
              <input 
                type="number" 
                value={section.defaultTimeout}
                onChange={(e) => updateConfig('execution', 'defaultTimeout', parseInt(e.target.value))}
                className="input"
              />
            </div>
          </div>
        )

      case 'api':
        return (
          <div className="config-section">
            <h3>API Keys</h3>
            <p className="config-note">
              <AlertTriangle size={14} /> Keys are stored encrypted locally
            </p>
            
            <div className="config-group">
              <label>OpenAI API Key</label>
              <div className="api-key-input">
                <input 
                  type="password" 
                  value={section.openai}
                  onChange={(e) => updateConfig('api', 'openai', e.target.value)}
                  className="input"
                  placeholder="sk-..."
                />
                <button className="btn btn-secondary">Test</button>
              </div>
            </div>

            <div className="config-group">
              <label>Anthropic API Key</label>
              <div className="api-key-input">
                <input 
                  type="password" 
                  value={section.anthropic}
                  onChange={(e) => updateConfig('api', 'anthropic', e.target.value)}
                  className="input"
                  placeholder="sk-ant-..."
                />
                <button className="btn btn-secondary">Test</button>
              </div>
            </div>

            <div className="config-group">
              <label>Google AI API Key</label>
              <div className="api-key-input">
                <input 
                  type="password" 
                  value={section.google}
                  onChange={(e) => updateConfig('api', 'google', e.target.value)}
                  className="input"
                  placeholder="AIza..."
                />
                <button className="btn btn-secondary">Test</button>
              </div>
            </div>

            <div className="config-group">
              <label>Hugging Face API Key</label>
              <div className="api-key-input">
                <input 
                  type="password" 
                  value={section.huggingface}
                  onChange={(e) => updateConfig('api', 'huggingface', e.target.value)}
                  className="input"
                  placeholder="hf_..."
                />
                <button className="btn btn-secondary">Test</button>
              </div>
            </div>
          </div>
        )

      case 'security':
        return (
          <div className="config-section">
            <h3>Security Settings</h3>
            
            <div className="config-toggle">
              <div>
                <label>Two-Factor Authentication</label>
                <p>Add an extra layer of security</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.twoFactor}
                onChange={(e) => updateConfig('security', 'twoFactor', e.target.checked)}
              />
            </div>

            <div className="config-group">
              <label>Session Timeout (minutes)</label>
              <input 
                type="number" 
                value={section.sessionTimeout}
                onChange={(e) => updateConfig('security', 'sessionTimeout', parseInt(e.target.value))}
                className="input"
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Audit Logging</label>
                <p>Log all actions for security review</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.auditLogging}
                onChange={(e) => updateConfig('security', 'auditLogging', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Encrypt Local Data</label>
                <p>Encrypt stored data at rest</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.encryptLocal}
                onChange={(e) => updateConfig('security', 'encryptLocal', e.target.checked)}
              />
            </div>
          </div>
        )

      case 'advanced':
        return (
          <div className="config-section">
            <h3>Advanced Settings</h3>
            
            <div className="config-toggle">
              <div>
                <label>Debug Mode</label>
                <p>Show detailed debug information</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.debugMode}
                onChange={(e) => updateConfig('advanced', 'debugMode', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Experimental Features</label>
                <p>Enable beta features</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.experimentalFeatures}
                onChange={(e) => updateConfig('advanced', 'experimentalFeatures', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Developer Tools</label>
                <p>Show developer console</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.devTools}
                onChange={(e) => updateConfig('advanced', 'devTools', e.target.checked)}
              />
            </div>

            <div className="config-toggle">
              <div>
                <label>Reset on Startup</label>
                <p>Clear state on each launch</p>
              </div>
              <input 
                type="checkbox" 
                checked={section.resetOnStartup}
                onChange={(e) => updateConfig('advanced', 'resetOnStartup', e.target.checked)}
              />
            </div>

            <div className="config-actions">
              <button className="btn btn-danger">
                <RotateCcw size={16} /> Reset to Defaults
              </button>
            </div>
          </div>
        )

      default:
        return <div className="config-section"><p>Select a section to configure</p></div>
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <h1>⚙️ Configure</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary">
            <RotateCcw size={16} /> Reset
          </button>
          <button className="btn btn-primary">
            <Save size={16} /> Save Changes
          </button>
        </div>
      </div>

      <div className="config-container">
        <nav className="config-nav">
          {CONFIG_SECTIONS.map(section => (
            <button 
              key={section.id}
              className={`config-nav-item ${activeSection === section.id ? 'active' : ''}`}
              onClick={() => setActiveSection(section.id)}
            >
              {section.icon}
              <span>{section.label}</span>
            </button>
          ))}
        </nav>

        <div className="config-content">
          {renderSection()}
        </div>
      </div>
    </Layout>
  )
}