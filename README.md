# OMNICLAW - AI Agent Mission Control Dashboard

## Complete Production-Ready Project

**Version:** 1.0.0  
**For:** Production Customer Deployment  
**Platform:** Cross-platform (Web, Mobile, Desktop)

---

## 🚀 Quick Start (One-Command Install)

```bash
# Clone and run the automatic installer
git clone https://github.com/Dewey1049/omniclaw.git
cd omniclaw
./install.sh
```

The installer will:
1. ✅ Detect your operating system
2. ✅ Install all required dependencies (Docker, Node.js, Python)
3. ✅ Install and configure OpenClaw (latest version)
4. ✅ Set up the Omniclaw environment
5. ✅ Launch both dashboards

---

## 📋 What Gets Installed

### System Dependencies
- **Docker** & Docker Compose
- **Git**
- **Node.js 20.x** (for frontend)
- **Python 3.11+** (for backend)

### Services (via Docker)
| Service | Port | Description |
|---------|------|-------------|
| Omniclaw Frontend | 3000 | Main dashboard UI |
| Backend API | 8000 | FastAPI server |
| OpenClaw Gateway | 18789 | OpenClaw native |
| OpenClaw UI | 8080 | OpenClaw dashboard |
| PostgreSQL | 5432 | Database |
| Redis | 6379 | Caching |
| Qdrant | 6333 | Vector DB |

---

## 🎛️ Dashboard Switching

After installation, you can switch between dashboards:

```bash
# Using the switcher
./switch

# Or manually
docker compose up -d        # Omniclaw at http://localhost:3000
/opt/openclaw/openclaw serve  # OpenClaw at http://localhost:8080
```

### Switcher Options:
1. **Omniclaw Dashboard** - Port 3000 (enhanced with all features)
2. **OpenClaw Dashboard** - Port 8080 (original)
3. **Both** - Run both simultaneously

---

## ✨ Features

### Core Features
- **One-Click Team Builder**: Generate full agent teams from natural language goals
- **Cost Intelligence Engine**: Pre-execution cost estimation with 3 plans (Cheapest/Balanced/Premium)
- **Multi-Model Support**: Claude, OpenAI, Gemini, DeepSeek, Qwen, Ollama
- **Execution Routing**: Local/Cloud/Hybrid with automatic optimization

### Management Features
- **VM Controller**: Manage Orgo, Hostinger, AWS, GCP VMs
- **Bot Management**: Discord, Telegram, WhatsApp integration
- **Workflow Builder**: Drag-and-drop DAG workflow editor
- **Memory/RAG System**: Short-term, long-term, and vector-based memory
- **Voice I/O**: Voice input and output for agents
- **Skills & ClawHub**: Browse and install agent skills

### Advanced Features
- **Plugin System**: MCP servers, CLI tools, connectors
- **Security**: API keys, 2FA, audit logging, encryption
- **Device Control**: Full control over tool and per-agent permissions
- **Files & Context**: File browser with GitHub auto-sync

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     OMNICLAW                             │
├─────────────────────────────────────────────────────────┤
│  Frontend (Next.js 14)  │  Backend (FastAPI)            │
│  - 17 Dashboard Tabs    │  - 9 API Routes              │
│  - Dark Theme UI        │  - 3 Services                 │
│                         │  - SQLAlchemy Models          │
├─────────────────────────────────────────────────────────┤
│  Docker Services                                          │
│  ┌──────────┬────────┬──────────┬──────────┐           │
│  │ Postgres │ Redis  │ Qdrant  │ OpenClaw │           │
│  └──────────┴────────┴──────────┴──────────┘           │
└─────────────────────────────────────────────────────────┘
```

---

## 🔧 Manual Setup (Without Installer)

```bash
# 1. Clone repository
git clone https://github.com/Dewey1049/omniclaw.git
cd omniclaw

# 2. Create environment file
cp .env.example .env
# Edit .env with your settings

# 3. Start services
docker compose up -d

# 4. Access
# Omniclaw: http://localhost:3000
# OpenClaw: http://localhost:8080
```

---

## 📖 API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/agents` | List all agents |
| `POST /api/teams/generate` | Generate team from goal |
| `POST /api/costs/estimate` | Get cost plans |
| `POST /api/execution/start` | Start execution |
| `GET /api/workflows` | List workflows |
| `GET /api/devices` | List VMs |
| `GET /api/bots` | List bots |
| `GET /api/memory` | List memories |
| `GET /api/openclaw/status` | OpenClaw status |

---

## 🔐 Configuration

### Environment Variables
```env
LOCAL_AUTH_TOKEN=omniclaw-local-dev-token-2026
CORS_ORIGINS=http://localhost:3000
BASE_URL=http://localhost:8000
DATABASE_URL=postgresql+psycopg://postgres:postgres@postgres:5432/omniclaw
REDIS_URL=redis://redis:6379
QDRANT_URL=http://qdrant:6333
```

### API Keys (in Configure tab)
- OpenAI
- Anthropic (Claude)
- Google AI
- Hugging Face

---

## 🐛 Troubleshooting

### Docker not running
```bash
sudo systemctl start docker
# or
sudo service docker start
```

### Ports already in use
```bash
# Check what's using the port
lsof -i :3000

# Stop the conflicting service
```

### Reset everything
```bash
docker compose down -v
./install.sh
```

---

## 📁 Project Structure

```
omniclaw/
├── install.sh           # One-command installer
├── switch               # Dashboard switcher
├── docker-compose.yml   # Docker services
├── .env                 # Environment config
├── frontend/            # Next.js 14 frontend
│   └── src/app/        # 17 dashboard pages
├── backend/            # FastAPI backend
│   ├── app/api/        # API routes
│   ├── app/services/   # Business logic
│   └── app/models/     # Database models
└── runtime/            # Runtime node
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

## 📄 License

MIT License - See LICENSE file for details

---

**Built with ❤️ for AI Agent Orchestration**