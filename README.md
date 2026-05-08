# ChainTalk B2B

A Web2.5 B2B trade platform combining real-time chat with blockchain payments.

## Project Structure

```
chaintalk-b2b/
├── frontend/          # React + Vite (UI)
├── backend/           # Node.js + Express + Socket.io (API)
├── contracts/         # Solidity smart contracts (Hardhat)
├── shared/            # Shared types and constants
└── docker-compose.yml
```

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- MetaMask browser extension (for blockchain features)

### 1. Install all dependencies
```bash
npm run install:all
```

### 2. Configure environment variables
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit both .env files with your values
```

### 3. Set up the database
```bash
cd backend
npm run db:migrate
npm run db:seed
```

### 4. Start development servers
```bash
# From root — starts both frontend and backend
npm run dev
```

Frontend runs on: http://localhost:5173  
Backend API runs on: http://localhost:3001  
Socket.io runs on: http://localhost:3001

### 5. (Optional) Deploy smart contracts locally
```bash
cd contracts
npm run node        # Start local Hardhat node
npm run deploy:local
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TailwindCSS, Ethers.js |
| Backend | Node.js, Express, Socket.io, PostgreSQL |
| Blockchain | Solidity, Hardhat, Ethers.js |
| Auth | JWT + Wallet signature verification |
| Docs | Puppeteer (PDF generation) |

## Key Features
- Real-time B2B chat with Socket.io
- Inline quote/invoice generation
- One-click blockchain payments (BUSD/USDC/USDT)
- Escrow smart contracts
- Auto-generated PDF documents
- Full audit trail with on-chain hash linking
- Multi-chain wallet management
- EN/FR language support
