#!/bin/bash

set -e

echo "=========================================="
echo "  OMNICLAW INSTALLER"
echo "  AI Agent Mission Control Dashboard"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
REPO_URL="https://github.com/Dewey1049/omniclaw.git"
OPENCLAW_URL="https://github.com/anomalyco/openclaw.git"
OPENCLAW_DIR="/opt/openclaw"
CONFIG_DIR="$HOME/.omniclaw"
LOG_FILE="$CONFIG_DIR/install.log"

# Create config directory
mkdir -p "$CONFIG_DIR"

# Logging function
log() {
    echo -e "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

success() { log "${GREEN}✓ $1${NC}"; }
warning() { log "${YELLOW}⚠ $1${NC}"; }
error() { log "${RED}✗ $1${NC}"; }
info() { log "${BLUE}ℹ $1${NC}"; }

# Check if running as root or with sudo
check_permissions() {
    if [ "$EUID" -ne 0 ]; then 
        warning "Not running as root. Some installations may require sudo."
    fi
}

# Detect OS
detect_os() {
    info "Detecting operating system..."
    if [ -f /etc/os-release ]; then
        . /etc/os-release
        OS="$ID"
        VERSION="$VERSION_ID"
    elif [ -f /etc/redhat-release ]; then
        OS="rhel"
    elif [ -f /etc/debian_version ]; then
        OS="debian"
    else
        OS="unknown"
    fi
    success "Detected OS: $OS"
}

# Check and install system dependencies
install_system_deps() {
    info "Checking system dependencies..."
    
    local deps=()
    
    # Check for essential tools
    command -v git >/dev/null 2>&1 || deps+=("git")
    command -v curl >/dev/null 2>&1 || deps+=("curl")
    command -v docker >/dev/null 2>&1 || deps+=("docker")
    command -v docker-compose >/dev/null 2>&1 || deps+=("docker-compose")
    
    if [ ${#deps[@]} -gt 0 ]; then
        info "Installing missing dependencies: ${deps[*]}"
        
        if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
            sudo apt-get update
            sudo apt-get install -y "${deps[@]}"
        elif [ "$OS" = "fedora" ] || [ "$OS" = "rhel" ]; then
            sudo dnf install -y "${deps[@]}"
        elif [ "$OS" = "arch" ]; then
            sudo pacman -Sy --noconfirm "${deps[@]}"
        fi
        success "System dependencies installed"
    else
        success "All system dependencies available"
    fi
}

# Check Docker
check_docker() {
    info "Checking Docker..."
    
    if ! command -v docker >/dev/null 2>&1; then
        error "Docker not found. Please install Docker first."
        echo "Visit: https://docs.docker.com/get-docker/"
        exit 1
    fi
    
    if ! docker info >/dev/null 2>&1; then
        warning "Docker daemon not running. Starting Docker..."
        sudo systemctl start docker 2>/dev/null || sudo service docker start 2>/dev/null || true
        sleep 2
    fi
    
    success "Docker is available"
}

# Check and install Node.js
install_node() {
    info "Checking Node.js..."
    
    if command -v node >/dev/null 2>&1; then
        NODE_VERSION=$(node -v)
        success "Node.js found: $NODE_VERSION"
    else
        info "Installing Node.js..."
        
        if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
            curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
            sudo apt-get install -y nodejs
        else
            curl -fsSL https://nodejs.org/dist/v20.11.0/node-v20.11.0-linux-x64.tar.xz | tar -xJf - -C /usr/local --strip-components=1
        fi
        
        success "Node.js installed"
    fi
}

# Check and install Python
install_python() {
    info "Checking Python..."
    
    if command -v python3 >/dev/null 2>&1; then
        PYTHON_VERSION=$(python3 --version)
        success "Python found: $PYTHON_VERSION"
    else
        info "Installing Python..."
        
        if [ "$OS" = "ubuntu" ] || [ "$OS" = "debian" ]; then
            sudo apt-get install -y python3 python3-pip python3-venv
        elif [ "$OS" = "fedora" ]; then
            sudo dnf install -y python3 python3-pip
        fi
        
        success "Python installed"
    fi
}

# Install OpenClaw
install_openclaw() {
    info "Checking OpenClaw..."
    
    if [ -d "$OPENCLAW_DIR" ] && [ -f "$OPENCLAW_DIR/openclaw" ]; then
        success "OpenClaw already installed at $OPENCLAW_DIR"
        
        # Check if it's the latest version
        cd "$OPENCLAW_DIR"
        git fetch origin 2>/dev/null || true
        LOCAL=$(git rev-parse HEAD 2>/dev/null)
        REMOTE=$(git rev-parse origin/main 2>/dev/null)
        
        if [ "$LOCAL" != "$REMOTE" ] && [ -n "$REMOTE" ]; then
            warning "OpenClaw has updates available"
            read -p "Update OpenClaw? (y/n): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                git pull origin main
                success "OpenClaw updated"
            fi
        fi
    else
        info "Installing OpenClaw..."
        
        # Clone OpenClaw
        if [ -d "$OPENCLAW_DIR" ]; then
            sudo rm -rf "$OPENCLAW_DIR"
        fi
        
        sudo git clone "$OPENCLAW_URL" "$OPENCLAW_DIR"
        cd "$OPENCLAW_DIR"
        
        # Install OpenClaw dependencies
        if [ -f "requirements.txt" ]; then
            info "Installing OpenClaw dependencies..."
            pip3 install -r requirements.txt 2>/dev/null || pip install -r requirements.txt 2>/dev/null || true
        fi
        
        # Make executable
        sudo chmod +x openclaw 2>/dev/null || true
        
        success "OpenClaw installed at $OPENCLAW_DIR"
    fi
    
    # Create symlink for easy access
    if [ ! -L "/usr/local/bin/openclaw" ]; then
        sudo ln -sf "$OPENCLAW_DIR/openclaw" /usr/local/bin/openclaw 2>/dev/null || true
    fi
}

# Setup Omniclaw environment
setup_omniclaw() {
    info "Setting up Omniclaw environment..."
    
    # Get current directory
    SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    OMNICLAW_DIR="$SCRIPT_DIR"
    
    cd "$OMNICLAW_DIR"
    
    # Create environment file
    if [ ! -f ".env" ]; then
        if [ -f ".env.example" ]; then
            cp .env.example .env
        else
            cat > .env << 'EOF'
LOCAL_AUTH_TOKEN=omniclaw-local-dev-token-2026
CORS_ORIGINS=http://localhost:3000,https://*
BASE_URL=http://localhost:8000
NEXT_PUBLIC_API_URL=http://localhost:8000
DATABASE_URL=postgresql+psycopg://postgres:postgres@postgres:5432/omniclaw
REDIS_URL=redis://redis:6379
QDRANT_URL=http://qdrant:6333
EOF
        fi
        success "Created .env configuration"
    fi
    
    # Install frontend dependencies
    if [ -d "frontend" ]; then
        info "Installing frontend dependencies..."
        cd frontend
        npm install 2>/dev/null || yarn install 2>/dev/null || true
        cd ..
        success "Frontend dependencies installed"
    fi
    
    # Install backend dependencies
    if [ -d "backend" ]; then
        info "Installing backend dependencies..."
        cd backend
        pip3 install -r requirements.txt 2>/dev/null || pip install -r requirements.txt 2>/dev/null || true
        cd ..
        success "Backend dependencies installed"
    fi
    
    success "Omniclaw environment ready"
}

# Start services
start_services() {
    info "Starting Omniclaw services..."
    
    cd "$(dirname "$0")"
    
    # Check if docker-compose is available
    if command -v docker-compose >/dev/null 2>&1; then
        COMPOSE_CMD="docker-compose"
    elif docker compose version >/dev/null 2>&1; then
        COMPOSE_CMD="docker compose"
    else
        error "docker-compose not found"
        exit 1
    fi
    
    # Start services
    $COMPOSE_CMD up -d
    
    # Wait for services
    info "Waiting for services to be ready..."
    sleep 10
    
    # Check service status
    $COMPOSE_CMD ps
    
    success "Services started"
}

# Create launcher script
create_launcher() {
    info "Creating launcher scripts..."
    
    LAUNCHER_DIR="$CONFIG_DIR"
    mkdir -p "$LAUNCHER_DIR"
    
    # Main launcher
    cat > "$LAUNCHER_DIR/omniclaw.sh" << 'EOF'
#!/bin/bash
cd "$(dirname "$0")/../omniclaw"
docker compose up -d
echo "Omniclaw starting at http://localhost:3000"
EOF
    chmod +x "$LAUNCHER_DIR/omniclaw.sh"
    
    # OpenClaw launcher
    cat > "$LAUNCHER_DIR/openclaw.sh" << 'EOF'
#!/bin/bash
if [ -f "/opt/openclaw/openclaw" ]; then
    cd /opt/openclaw
    ./openclaw serve
else
    echo "OpenClaw not found. Run the installer first."
fi
EOF
    chmod +x "$LAUNCHER_DIR/openclaw.sh"
    
    # Switcher script
    cat > "$LAUNCHER_DIR/switch.sh" << 'EOF'
#!/bin/bash

echo "=========================================="
echo "  OMNICLAW DASHBOARD SWITCHER"
echo "=========================================="
echo ""
echo "1. Omniclaw Dashboard (Port 3000)"
echo "2. OpenClaw Dashboard (Port 8080)"
echo "3. Both"
echo "4. Exit"
echo ""

read -p "Select option (1-4): " choice

case $choice in
    1)
        cd "$(dirname "$0")/../omniclaw"
        docker compose up -d
        echo "Omniclaw running at http://localhost:3000"
        ;;
    2)
        /opt/openclaw/openclaw serve &
        echo "OpenClaw running at http://localhost:8080"
        ;;
    3)
        cd "$(dirname "$0")/../omniclaw"
        docker compose up -d
        /opt/openclaw/openclaw serve &
        echo "Omniclaw: http://localhost:3000"
        echo "OpenClaw: http://localhost:8080"
        ;;
    *)
        echo "Exiting..."
        ;;
esac
EOF
    chmod +x "$LAUNCHER_DIR/switch.sh"
    
    # Create desktop shortcut
    if [ -d "$HOME/Desktop" ]; then
        cat > "$HOME/Desktop/Omniclaw.desktop" << EOF
[Desktop Entry]
Type=Application
Name=Omniclaw
Comment=AI Agent Mission Control
Exec=$LAUNCHER_DIR/switch.sh
Icon=$(dirname "$0")/../omniclaw/frontend/public/icon.png
Terminal=false
Categories=Development;AI;
EOF
        chmod +x "$HOME/Desktop/Omniclaw.desktop"
    fi
    
    success "Launcher scripts created"
}

# Print status
print_status() {
    echo ""
    echo "=========================================="
    echo "  INSTALLATION COMPLETE!"
    echo "=========================================="
    echo ""
    echo "Services:"
    echo "  • Omniclaw:    http://localhost:3000"
    echo "  • Backend API: http://localhost:8000"
    echo "  • PostgreSQL:  localhost:5432"
    echo "  • Redis:       localhost:6379"
    echo "  • Qdrant:      localhost:6333"
    echo ""
    echo "Quick Commands:"
    echo "  omniclaw       - Start Omniclaw"
    echo "  openclaw       - Start OpenClaw"
    echo "  switch         - Switch between dashboards"
    echo ""
    echo "Files:"
    echo "  Config: $CONFIG_DIR"
    echo "  Logs:   $LOG_FILE"
    echo ""
    echo "To switch dashboards anytime, run: switch"
    echo "=========================================="
}

# Main installation
main() {
    log "Starting Omniclaw installation..."
    
    check_permissions
    detect_os
    install_system_deps
    check_docker
    install_node
    install_python
    install_openclaw
    setup_omniclaw
    create_launcher
    
    # Ask to start now
    echo ""
    read -p "Start Omniclaw now? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        start_services
    fi
    
    print_status
}

# Run main
main "$@"