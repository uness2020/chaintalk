# Contributing to ChainTalk B2B

## Architecture Overview

```
Request → Express → Route → Model/Service → DB/Blockchain
                                 ↓
                          Socket.io broadcast
```

### Web2 Layer (Node.js + PostgreSQL)
- All messaging, user management, document generation
- REST API at `/api/*`
- Real-time via Socket.io rooms per conversation

### Web3 Layer (Ethers.js + Solidity)
- Payments and escrow via smart contracts
- Frontend signs transactions with MetaMask/WalletConnect
- Backend listens for on-chain confirmations via RPC polling
- ABI interactions in `WalletContext.jsx` and `blockchainListener.js`

### Hybrid Bridge
- Quote bubble in chat contains both Web2 metadata + Web3 `PAY NOW` action
- On confirmation: tx hash stored in DB, auto-linked to PDF documents
- Socket broadcasts tx confirmation to all conversation participants

---

## Adding a New Feature

### New API Endpoint
1. Create route file in `backend/src/routes/`
2. Register it in `backend/src/app.js`
3. Add model helper in `backend/src/models/` if needed
4. Write tests in `backend/tests/`
5. Document in `API.md`

### New Frontend Screen
1. Create screen in `frontend/src/screens/`
2. Add tab to `ChatApp.jsx` nav
3. Create data hook in `frontend/src/hooks/`
4. Add translations to both `en` and `fr` in `LangContext.jsx`

### New Smart Contract
1. Write Solidity in `contracts/src/`
2. Add to `contracts/scripts/deploy.js`
3. Write tests in `contracts/test/`
4. Add ABI interaction in `WalletContext.jsx`

### New Document Type
1. Add HTML template to `documentService.js` `buildDocumentHTML()`
2. Add to `PDFViewer.jsx` type map
3. Add route trigger in `documents.js`
4. Add translation keys to `LangContext.jsx`

### Adding a Language (e.g. Arabic)
1. Copy the `fr: {}` block in `LangContext.jsx`
2. Change key to `ar`
3. Translate all values
4. Add button to `ChatApp.jsx` lang bar and `LoginPage.jsx`

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `JWT_SECRET` | ✅ | Secret for signing JWTs |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `PORT` | No | Backend port (default 3001) |
| `ETH_RPC_URL` | Recommended | Ethereum RPC (Infura/Alchemy) |
| `POLYGON_RPC_URL` | Recommended | Polygon RPC |
| `CORS_ORIGIN` | No | Frontend URL (default localhost:5173) |
| `PAYMENT_CONTRACT_ADDRESS` | Blockchain | Deployed ChainTalkPayment address |
| `ESCROW_CONTRACT_ADDRESS` | Blockchain | Deployed ChainTalkEscrow address |

---

## Running Tests

```bash
# Backend unit tests (no DB needed)
cd backend && npm run test:unit

# Backend all tests (needs DB)
cd backend && npm test

# Smart contract tests
cd contracts && npx hardhat test
```

---

## Code Style
- No semicolons (Prettier enforced)
- Single quotes
- 2-space indent
- Tailwind for all styling — no inline `style={}` except dynamic values
- All user-facing strings must have EN + FR translations
- Every new DB operation needs a model helper, not raw SQL in routes
