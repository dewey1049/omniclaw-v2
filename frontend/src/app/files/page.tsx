'use client'

import { useState } from 'react'
import Layout from '../layout'
import { 
  FileText, Folder, GitBranch, Upload, Download, Search,
  Plus, MoreVertical, Star, Clock, Trash2, Share2, Lock,
  File, FileCode, FileImage, FileJson, FilePlus, Filter,
  ChevronRight, Home, FolderOpen, Check, X
} from 'lucide-react'

interface FileItem {
  id: string
  name: string
  type: 'file' | 'folder'
  extension?: string
  size?: string
  modified: string
  starred?: boolean
  path: string
}

interface GitRepo {
  id: string
  name: string
  branch: string
  status: 'synced' | 'modified' | 'ahead' | 'behind'
  lastPush: string
  autoPush: boolean
}

const SAMPLE_FILES: FileItem[] = [
  { id: '1', name: 'Agents', type: 'folder', modified: '2h ago', path: '/Agents' },
  { id: '2', name: 'Teams', type: 'folder', modified: '1d ago', path: '/Teams' },
  { id: '3', name: 'Workflows', type: 'folder', modified: '3h ago', path: '/Workflows' },
  { id: '4', name: 'Knowledge', type: 'folder', modified: '5h ago', path: '/Knowledge' },
  { id: '5', name: 'config.json', type: 'file', extension: 'json', size: '2.4KB', modified: '1h ago', path: '/config.json' },
  { id: '6', name: 'system-prompts.md', type: 'file', extension: 'md', size: '8.1KB', modified: '2h ago', path: '/system-prompts.md' },
  { id: '7', name: 'agent_builder.py', type: 'file', extension: 'py', size: '15KB', modified: '3h ago', path: '/agent_builder.py' },
  { id: '8', name: 'team-arch.json', type: 'file', extension: 'json', size: '4.2KB', modified: '1d ago', path: '/team-arch.json' },
]

const SAMPLE_REPOS: GitRepo[] = [
  { id: '1', name: 'omniclaw-agents', branch: 'main', status: 'synced', lastPush: '1h ago', autoPush: true },
  { id: '2', name: 'workflow-library', branch: 'dev', status: 'modified', lastPush: '3h ago', autoPush: false },
  { id: '3', name: 'knowledge-base', branch: 'main', status: 'ahead', lastPush: '30m ago', autoPush: true },
]

export default function FilesPage() {
  const [currentPath, setCurrentPath] = useState('/')
  const [files, setFiles] = useState(SAMPLE_FILES)
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showNewFileModal, setShowNewFileModal] = useState(false)
  const [showGitPanel, setShowGitPanel] = useState(false)
  const [githubConnected, setGithubConnected] = useState(true)
  const [repos, setRepos] = useState(SAMPLE_REPOS)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list')

  const filteredFiles = searchQuery 
    ? files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : files

  const navigateTo = (path: string) => {
    setCurrentPath(path)
    setSelectedFiles([])
  }

  const toggleSelect = (fileId: string) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    )
  }

  const getFileIcon = (file: FileItem) => {
    if (file.type === 'folder') return <FolderOpen size={20} color="#f59e0b" />
    switch (file.extension) {
      case 'py': return <FileCode size={20} color="#3b82f6" />
      case 'js': case 'ts': case 'tsx': return <FileCode size={20} color="#22c55e" />
      case 'json': return <FileJson size={20} color="#f59e0b" />
      case 'md': return <FileText size={20} color="#94a3b8" />
      case 'png': case 'jpg': case 'gif': return <FileImage size={20} color="#ec4899" />
      default: return <File size={20} color="#94a3b8" />
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>📁 Files & Context</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
            Manage agent knowledge, teams, and auto-sync to GitHub
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={() => setShowGitPanel(!showGitPanel)}>
            <GitBranch size={16} /> GitHub {showGitPanel ? '✕' : ''}
          </button>
          <button className="btn btn-primary" onClick={() => setShowNewFileModal(true)}>
            <Plus size={16} /> New
          </button>
        </div>
      </div>

      <div className="files-container" style={{ display: showGitPanel ? 'grid' : 'block', gridTemplateColumns: showGitPanel ? '1fr 350px' : '1fr' }}>
        <div className="files-main">
          <div className="files-toolbar">
            <div className="breadcrumb">
              <button onClick={() => navigateTo('/')} className="breadcrumb-item">
                <Home size={14} /> Home
              </button>
              {currentPath !== '/' && (
                <>
                  <ChevronRight size={14} />
                  <span className="breadcrumb-item">{currentPath}</span>
                </>
              )}
            </div>
            <div className="toolbar-actions">
              <div className="search-box">
                <Search size={16} />
                <input 
                  type="text" 
                  placeholder="Search files..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button 
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                List
              </button>
              <button 
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                Grid
              </button>
              <button className="toolbar-btn" title="Filter">
                <Filter size={16} />
              </button>
            </div>
          </div>

          {selectedFiles.length > 0 && (
            <div className="selection-bar">
              <span>{selectedFiles.length} selected</span>
              <div className="selection-actions">
                <button className="btn-small"><Download size={14} /> Download</button>
                <button className="btn-small"><Share2 size={14} /> Share</button>
                <button className="btn-small btn-danger"><Trash2 size={14} /> Delete</button>
                <button className="btn-icon" onClick={() => setSelectedFiles([])}>
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          <div className={`files-grid ${viewMode}`}>
            {filteredFiles.map(file => (
              <div 
                key={file.id}
                className={`file-item ${selectedFiles.includes(file.id) ? 'selected' : ''}`}
                onClick={() => file.type === 'folder' ? navigateTo(file.path) : toggleSelect(file.id)}
              >
                <div className="file-icon">{getFileIcon(file)}</div>
                <div className="file-info">
                  <span className="file-name">{file.name}</span>
                  <div className="file-meta">
                    {file.size && <span>{file.size}</span>}
                    <span>{file.modified}</span>
                  </div>
                </div>
                <button className="file-menu btn-icon">
                  <MoreVertical size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="files-dropzone">
            <Upload size={24} />
            <p>Drop files here or click to upload</p>
            <span>Files will be added to current directory</span>
          </div>
        </div>

        {showGitPanel && (
          <div className="git-panel">
            <div className="git-header">
              <h3>GitHub Sync</h3>
              {githubConnected ? (
                <span className="status-badge connected">Connected</span>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={() => setGithubConnected(true)}>
                  Connect
                </button>
              )}
            </div>

            {githubConnected && (
              <>
                <div className="git-stats">
                  <div className="git-stat">
                    <GitBranch size={16} />
                    <span>{repos.length} repos</span>
                  </div>
                  <div className="git-stat">
                    <Check size={16} />
                    <span>{repos.filter(r => r.status === 'synced').length} synced</span>
                  </div>
                </div>

                <div className="repos-list">
                  <h4>Repositories</h4>
                  {repos.map(repo => (
                    <div key={repo.id} className="repo-item">
                      <div className="repo-info">
                        <span className="repo-name">{repo.name}</span>
                        <span className="repo-branch">{repo.branch}</span>
                      </div>
                      <div className="repo-status">
                        <span className={`status-dot ${repo.status}`} />
                        <span className="repo-time">{repo.lastPush}</span>
                      </div>
                      <div className="repo-toggle">
                        <label>
                          <input 
                            type="checkbox" 
                            checked={repo.autoPush}
                            onChange={(e) => {
                              setRepos(repos.map(r => 
                                r.id === repo.id ? { ...r, autoPush: e.target.checked } : r
                              ))
                            }}
                          />
                          Auto-push
                        </label>
                      </div>
                    </div>
                  ))}

                  <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }}>
                    <Plus size={14} /> Add Repository
                  </button>
                </div>

                <div className="git-actions">
                  <button className="btn btn-primary" style={{ width: '100%' }}>
                    <Upload size={14} /> Push All
                  </button>
                  <button className="btn btn-secondary" style={{ width: '100%' }}>
                    <Download size={14} /> Pull All
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {showNewFileModal && (
        <div className="modal-overlay" onClick={() => setShowNewFileModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New</h2>
              <button className="btn-icon" onClick={() => setShowNewFileModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="new-file-options">
                <button className="new-file-option">
                  <Folder size={24} />
                  <span>Folder</span>
                </button>
                <button className="new-file-option">
                  <FileCode size={24} />
                  <span>Python</span>
                </button>
                <button className="new-file-option">
                  <FileJson size={24} />
                  <span>JSON</span>
                </button>
                <button className="new-file-option">
                  <FileText size={24} />
                  <span>Markdown</span>
                </button>
                <button className="new-file-option">
                  <FilePlus size={24} />
                  <span>Custom</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}