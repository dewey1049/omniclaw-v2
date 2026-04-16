'use client'

import './globals.css'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Brain, Users, Zap, Workflow, Wallet, Server, 
  Bot, Settings, Activity, Network, FileText, Mic,
  FileCode, Shield, Puzzle, Monitor, Wrench
} from 'lucide-react'

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  
  const navItems = [
    { href: '/', icon: Brain, label: 'Overview' },
    { href: '/teams', icon: Users, label: 'Teams' },
    { href: '/workflows', icon: Workflow, label: 'Workflow Builder' },
    { href: '/execution', icon: Activity, label: 'Execution' },
    { href: '/costs', icon: Wallet, label: 'Costs' },
    { href: '/devices', icon: Server, label: 'VM Controller' },
    { href: '/bots', icon: Bot, label: 'Bots' },
    { href: '/memory', icon: Zap, label: 'Memory' },
    { href: '/files', icon: FileText, label: 'Files & Context' },
    { href: '/voice', icon: Mic, label: 'Voice' },
    { href: '/logs', icon: FileCode, label: 'Logs' },
    { href: '/skills', icon: Wrench, label: 'Skills' },
    { href: '/security', icon: Shield, label: 'Security' },
    { href: '/plugins', icon: Puzzle, label: 'Plugins/MCP' },
    { href: '/device-control', icon: Monitor, label: 'Device Control' },
    { href: '/openclaw', icon: Network, label: 'OpenClaw' },
    { href: '/settings', icon: Settings, label: 'Configure' },
  ]

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">🦷</div>
          <span className="logo-text">Omniclaw</span>
        </div>
        <nav>
          {navItems.map((item) => (
            <Link 
              key={item.href} 
              href={item.href}
              className={`nav-item ${pathname === item.href ? 'active' : ''}`}
            >
              <item.icon size={20} /> {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="main-content">
        <header className="header">
          <h1>Omniclaw Mission Control</h1>
        </header>
        {children}
      </main>
    </div>
  )
}