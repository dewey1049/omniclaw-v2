'use client'

import { useState } from 'react'
import Layout from '../layout'
import { 
  Wrench, Plus, Search, Star, Download, Trash2, Edit, 
  Settings, Package, Code, BookOpen, Zap, GitBranch, 
  ExternalLink, Check, X, AlertCircle, FolderOpen
} from 'lucide-react'

interface Skill {
  id: string
  name: string
  description: string
  category: string
  version: string
  installed: boolean
  source: 'local' | 'clawhub' | 'community'
  author?: string
  downloads?: number
}

interface SkillFile {
  id: string
  name: string
  type: 'tool' | 'action' | 'trigger' | 'template'
  path: string
}

const CATEGORIES = ['All', 'Tools', 'Actions', 'Triggers', 'Templates', 'Integrations']

const SAMPLE_SKILLS: Skill[] = [
  { id: '1', name: 'Web Scraper', description: 'Extract data from websites', category: 'Tools', version: '1.2.0', installed: true, source: 'clawhub', author: 'Omniclaw', downloads: 1250 },
  { id: '2', name: 'File Processor', description: 'Process and transform files', category: 'Tools', version: '2.0.1', installed: true, source: 'local' },
  { id: '3', name: 'GitHub Integration', description: 'Connect to GitHub API', category: 'Integrations', version: '1.0.0', installed: false, source: 'clawhub', author: 'Community', downloads: 890 },
  { id: '4', name: 'Database Query', description: 'Run SQL queries', category: 'Tools', version: '1.5.0', installed: false, source: 'clawhub', author: 'Omniclaw', downloads: 2100 },
  { id: '5', name: 'Email Sender', description: 'Send emails via SMTP', category: 'Actions', version: '1.0.2', installed: true, source: 'local' },
  { id: '6', name: 'API Gateway', description: 'Create API endpoints', category: 'Templates', version: '2.1.0', installed: false, source: 'clawhub', author: 'Omniclaw', downloads: 650 },
  { id: '7', name: 'Image Processor', description: 'Process and resize images', category: 'Tools', version: '1.0.0', installed: false, source: 'community', author: 'User123', downloads: 340 },
  { id: '8', name: 'Cron Scheduler', description: 'Schedule recurring tasks', category: 'Triggers', version: '1.2.0', installed: true, source: 'clawhub', author: 'Omniclaw', downloads: 1800 },
]

const SAMPLE_FILES: SkillFile[] = [
  { id: '1', name: 'web_scraper.py', type: 'tool', path: '/skills/web_scraper.py' },
  { id: '2', name: 'file_processor.py', type: 'tool', path: '/skills/file_processor.py' },
  { id: '3', name: 'email_action.py', type: 'action', path: '/skills/email_action.py' },
  { id: '4', name: 'github_trigger.py', type: 'trigger', path: '/skills/github_trigger.py' },
  { id: '5', name: 'api_template.yaml', type: 'template', path: '/skills/api_template.yaml' },
]

export default function SkillsPage() {
  const [skills, setSkills] = useState(SAMPLE_SKILLS)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [activeTab, setActiveTab] = useState<'browse' | 'installed' | 'files'>('browse')
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null)

  const filteredSkills = skills.filter(skill => {
    if (selectedCategory !== 'All' && skill.category !== selectedCategory) return false
    if (searchQuery && !skill.name.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (activeTab === 'installed' && !skill.installed) return false
    return true
  })

  const toggleInstall = (skillId: string) => {
    setSkills(skills.map(s => 
      s.id === skillId ? { ...s, installed: !s.installed } : s
    ))
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>🔧 Skills & ClawHub</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
            Browse, create, and manage agent skills
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary">
            <ExternalLink size={16} /> ClawHub
          </button>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={16} /> Create Skill
          </button>
        </div>
      </div>

      <div className="tabs">
        <div className={`tab ${activeTab === 'browse' ? 'active' : ''}`} onClick={() => setActiveTab('browse')}>
          Browse Skills
        </div>
        <div className={`tab ${activeTab === 'installed' ? 'active' : ''}`} onClick={() => setActiveTab('installed')}>
          Installed ({skills.filter(s => s.installed).length})
        </div>
        <div className={`tab ${activeTab === 'files' ? 'active' : ''}`} onClick={() => setActiveTab('files')}>
          My Skill Files
        </div>
      </div>

      {activeTab === 'files' ? (
        <div className="skill-files-section">
          <div className="files-toolbar">
            <div className="search-box" style={{ flex: 1, maxWidth: '400px' }}>
              <Search size={16} />
              <input 
                type="text" 
                placeholder="Search skill files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="btn btn-secondary">
              <FolderOpen size={16} /> Open Folder
            </button>
            <button className="btn btn-primary">
              <Plus size={16} /> New Skill File
            </button>
          </div>

          <div className="skill-files-list">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Path</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_FILES.map(file => (
                  <tr key={file.id}>
                    <td>
                      <div className="file-cell">
                        <Code size={16} />
                        <span>{file.name}</span>
                      </div>
                    </td>
                    <td><span className="type-badge">{file.type}</span></td>
                    <td className="path">{file.path}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon" title="Edit"><Edit size={14} /></button>
                        <button className="btn-icon" title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="skill-editor-section">
            <h3>Skill Builder</h3>
            <div className="code-editor-placeholder">
              <Code size={48} />
              <p>Select a file to edit or create a new one</p>
              <div className="editor-toolbar">
                <button className="btn btn-primary">
                  <Plus size={14 /> Create from Template
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="skills-toolbar">
            <div className="search-box">
              <Search size={16} />
              <input 
                type="text" 
                placeholder="Search skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="category-pills">
              {CATEGORIES.map(cat => (
                <button 
                  key={cat}
                  className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="skills-grid">
            {filteredSkills.map(skill => (
              <div 
                key={skill.id}
                className={`skill-card ${skill.installed ? 'installed' : ''}`}
                onClick={() => setSelectedSkill(skill)}
              >
                <div className="skill-header">
                  <div className="skill-icon">
                    <Wrench size={24} />
                  </div>
                  <div className="skill-info">
                    <h4>{skill.name}</h4>
                    <p>{skill.description}</p>
                  </div>
                </div>

                <div className="skill-meta">
                  <span className="skill-version">v{skill.version}</span>
                  <span className="skill-category">{skill.category}</span>
                  <span className={`skill-source ${skill.source}`}>
                    {skill.source === 'local' ? 'Local' : 
                     skill.source === 'clawhub' ? 'ClawHub' : 'Community'}
                  </span>
                </div>

                {skill.author && (
                  <div className="skill-author">
                    by {skill.author}
                  </div>
                )}

                <div className="skill-actions">
                  {skill.installed ? (
                    <button className="btn btn-secondary" onClick={(e) => { e.stopPropagation(); toggleInstall(skill.id) }}>
                      <Trash2 size={14} /> Uninstall
                    </button>
                  ) : (
                    <button className="btn btn-primary" onClick={(e) => { e.stopPropagation(); toggleInstall(skill.id) }}>
                      <Download size={14} /> Install
                    </button>
                  )}
                  <button className="btn-icon">
                    <Star size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Skill</h2>
              <button className="btn-icon" onClick={() => setShowCreateModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="create-options">
                <button className="create-option">
                  <Code size={32} />
                  <span>From Scratch</span>
                  <p>Build a custom skill</p>
                </button>
                <button className="create-option">
                  <BookOpen size={32} />
                  <span>From Template</span>
                  <p>Use a starter template</p>
                </button>
                <button className="create-option">
                  <Package size={32} />
                  <span>Import</span>
                  <p>Import existing skill</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}