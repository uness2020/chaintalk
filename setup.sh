#!/usr/bin/env bash
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo ""
echo -e "${BLUE}  ██████╗██╗  ██╗ █████╗ ██╗███╗   ██╗████████╗ █████╗ ██╗     ██╗  ██╗${NC}"
echo -e "${BLUE} ██╔════╝██║  ██║██╔══██╗██║████╗  ██║╚══██╔══╝██╔══██╗██║     ██║ ██╔╝${NC}"
echo -e "${BLUE} ██║     ███████║███████║██║██╔██╗ ██║   ██║   ███████║██║     █████╔╝ ${NC}"
echo -e "${BLUE} ██║     ██╔══██║██╔══██║██║██║╚██╗██║   ██║   ██╔══██║██║     ██╔═██╗ ${NC}"
echo -e "${BLUE} ╚██████╗██║  ██║██║  ██║██║██║ ╚████║   ██║   ██║  ██║███████╗██║  ██╗${NC}"
echo -e "${BLUE}  ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝╚═╝  ╚═══╝   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝${NC}"
echo ""
echo -e "${GREEN}  ChainTalk B2B — Setup Script${NC}"
echo "  ============================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo -e "${RED}❌  Node.js not found. Install from https://nodejs.org (v18+)${NC}"
  exit 1
fi

NODE_VER=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VER" -lt 18 ]; then
  echo -e "${RED}❌  Node.js v18+ required (you have $(node -v))${NC}"
  exit 1
fi
echo -e "${GREEN}✓  Node.js $(node -v)${NC}"

# Check npm
if ! command -v npm &> /dev/null; then
  echo -e "${RED}❌  npm not found${NC}"; exit 1
fi
echo -e "${GREEN}✓  npm $(npm -v)${NC}"

# Check Docker (optional)
if command -v docker &> /dev/null; then
  echo -e "${GREEN}✓  Docker available${NC}"
  DOCKER=true
else
  echo -e "${YELLOW}⚠️   Docker not found — you'll need PostgreSQL running manually${NC}"
  DOCKER=false
fi

echo ""
echo "  Installing dependencies..."
echo "  ─────────────────────────"

npm install --silent
cd frontend && npm install --silent && cd ..
cd backend && npm install --silent && cd ..
cd contracts && npm install --silent && cd ..

echo -e "${GREEN}✓  All dependencies installed${NC}"
echo ""

# Environment setup
echo "  Setting up environment..."
echo "  ─────────────────────────"

if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  echo -e "${GREEN}✓  Created backend/.env from example${NC}"
  echo -e "${YELLOW}  → Edit backend/.env with your database URL and secrets${NC}"
else
  echo -e "${GREEN}✓  backend/.env already exists${NC}"
fi

if [ ! -f frontend/.env ]; then
  cp frontend/.env.example frontend/.env
  echo -e "${GREEN}✓  Created frontend/.env from example${NC}"
else
  echo -e "${GREEN}✓  frontend/.env already exists${NC}"
fi

echo ""

# Start Docker
if [ "$DOCKER" = true ]; then
  echo "  Starting PostgreSQL with Docker..."
  echo "  ─────────────────────────────────"
  docker-compose up -d
  echo -e "${GREEN}✓  PostgreSQL running on localhost:5432${NC}"
  echo ""
  sleep 2

  echo "  Running database migrations..."
  echo "  ──────────────────────────────"
  cd backend && npm run db:migrate && cd ..
  echo -e "${GREEN}✓  Database migrated${NC}"

  echo ""
  echo "  Seeding database..."
  echo "  ───────────────────"
  cd backend && npm run db:seed && cd ..
  echo -e "${GREEN}✓  Database seeded${NC}"
fi

echo ""
echo "  ============================================"
echo -e "${GREEN}  ✅  Setup complete!${NC}"
echo "  ============================================"
echo ""
echo "  To start the app:"
echo -e "  ${YELLOW}npm run dev${NC}  (starts both frontend + backend)"
echo ""
echo "  URLs:"
echo -e "  Frontend  →  ${BLUE}http://localhost:5173${NC}"
echo -e "  Backend   →  ${BLUE}http://localhost:3001${NC}"
echo ""
echo "  Demo login:"
echo "  Email     →  alex@alexcorp.io"
echo "  Password  →  password123"
echo ""
if [ "$DOCKER" = false ]; then
  echo -e "  ${YELLOW}⚠️   Remember to start PostgreSQL and run:${NC}"
  echo "      cd backend && npm run db:migrate && npm run db:seed"
  echo ""
fi
