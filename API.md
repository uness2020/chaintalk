# ChainTalk B2B — API Reference

Base URL: `http://localhost:3001/api`

All protected routes require: `Authorization: Bearer <jwt_token>`

---

## Auth

### POST `/auth/login`
```json
{ "email": "alex@alexcorp.io", "password": "password123" }
```
**Response:** `{ token, user }`

### POST `/auth/wallet-login`
```json
{ "address": "0x...", "signature": "0x...", "message": "Sign in to ChainTalk..." }
```
**Response:** `{ token, user }`

### GET `/auth/me` 🔒
**Response:** `{ user }`

---

## Chat

### GET `/chat/conversations` 🔒
**Response:** `{ conversations: [...] }`

### POST `/chat/conversations` 🔒
```json
{ "participantIds": ["uuid1", "uuid2"] }
```

### GET `/chat/conversations/:id/messages` 🔒
**Query:** `?limit=50&before=<iso_date>`
**Response:** `{ messages: [...] }`

### POST `/chat/conversations/:id/messages` 🔒
```json
{ "type": "text", "content": "Hello", "metadata": {} }
```

---

## Quotes

### GET `/quotes` 🔒
**Query:** `?conversationId=<uuid>`
**Response:** `{ quotes: [...] }`

### GET `/quotes/:id` 🔒

### POST `/quotes` 🔒
```json
{
  "conversationId": "uuid",
  "recipientId": "uuid",
  "items": [{ "name": "ARMv9 Processor", "qty": 200, "unit_price": 150 }],
  "total": 30000,
  "currency": "BUSD",
  "network": "Ethereum",
  "useEscrow": false
}
```

### PATCH `/quotes/:id/status` 🔒
```json
{ "status": "paid" }
```
Status options: `pending | paid | cancelled | expired`

---

## Transactions

### GET `/transactions` 🔒
**Query:** `?status=confirmed&search=techsolutions&limit=20&offset=0`
**Response:** `{ transactions: [...], total: 42 }`

### GET `/transactions/:id` 🔒

### POST `/transactions` 🔒
```json
{
  "quoteId": "uuid",
  "txHash": "0x8a3f...",
  "fromAddress": "0x71C7...",
  "toAddress": "0xAbCd...",
  "amount": 30000,
  "currency": "BUSD",
  "network": "Ethereum",
  "type": "direct"
}
```
Type options: `direct | escrow`

### POST `/transactions/:id/confirm` 🔒
```json
{ "blockNumber": 19824441, "gasUsed": "21000" }
```

### POST `/transactions/:id/escrow/advance` 🔒
Advances the escrow step by 1 (0→1→2→3→released).

### GET `/transactions/verify/:hash` 🔒
Verifies a transaction on-chain via RPC.
**Response:** `{ verified: true, status: "confirmed", blockNumber: 19824441 }`

---

## Documents

### POST `/documents/generate` 🔒
```json
{
  "type": "invoice",
  "transactionId": "uuid",
  "quoteId": "uuid",
  "lang": "en",
  "data": { "fromName": "TechSolutions Inc." }
}
```
Type options: `quote | invoice | receipt | packing | escrow`
**Response:** PDF binary (or HTML if Puppeteer unavailable)

### GET `/documents` 🔒
**Response:** `{ documents: [...] }`

---

## Wallet

### GET `/wallet/balance/:address` 🔒
**Query:** `?network=ethereum`
**Response:** `{ address, network, balances: { ETH, BUSD, USDC, USDT } }`

### GET `/wallet/gas-price` 🔒
**Response:** `{ gasPrice: "0.005", unit: "ETH", gwei: "25.0" }`

### GET `/wallet/tx-history/:address` 🔒
**Response:** `{ address, transactions: [...] }`

---

## Contracts

### GET `/contracts` 🔒
**Response:** `{ contracts: [...] }`

### GET `/contracts/:id` 🔒

### POST `/contracts` 🔒
```json
{
  "type": "supply",
  "title": "Supply Agreement",
  "parties": [{ "name": "TechSolutions Inc." }, { "name": "AlexCorp Ltd." }],
  "value": 30000,
  "currency": "BUSD",
  "network": "Ethereum"
}
```
Type options: `supply | nda | service | escrow`

### PATCH `/contracts/:id/status` 🔒
```json
{ "status": "confirmed", "txHash": "0x...", "contractAddress": "0x..." }
```

---

## Users

### GET `/users/search?q=sarah` 🔒
**Response:** `{ users: [...] }`

### GET `/users/:id` 🔒

### PATCH `/users/me` 🔒
```json
{ "name": "Alex Chen", "company": "AlexCorp Ltd." }
```

---

## Socket.io Events

Connect: `{ auth: { token: "<jwt>" } }`

### Client → Server
| Event | Payload |
|-------|---------|
| `join:conversation` | `conversationId: string` |
| `leave:conversation` | `conversationId: string` |
| `message:send` | `{ conversationId, type, content, metadata }` |
| `typing:start` | `{ conversationId }` |
| `typing:stop` | `{ conversationId }` |
| `quote:send` | `{ conversationId, quoteData }` |
| `transaction:confirmed` | `{ conversationId, txHash, amount, currency }` |
| `escrow:advance` | `{ conversationId, step }` |

### Server → Client
| Event | Payload |
|-------|---------|
| `message:new` | Full message object |
| `typing:start` | `{ userId, conversationId }` |
| `typing:stop` | `{ userId, conversationId }` |
| `quote:new` | `{ quote, senderId }` |
| `transaction:confirmed` | Full tx data |
| `escrow:advanced` | `{ step, userId }` |

---

## Smart Contracts

### ChainTalkPayment
| Function | Description |
|----------|-------------|
| `pay(quoteRef, payee, token, amount)` | Direct stablecoin payment |
| `isPaid(quoteRef)` | Check if quote has been paid |
| `setFee(bps, recipient)` | Update platform fee (owner only) |

### ChainTalkEscrow
| Function | Description |
|----------|-------------|
| `fund(quoteRef, seller, token, amount)` | Fund escrow |
| `confirmShipment(quoteRef)` | Seller confirms shipment |
| `confirmReceipt(quoteRef)` | Buyer confirms receipt → releases funds |
| `autoRelease(quoteRef)` | Anyone can trigger after 14 days |
| `dispute(quoteRef)` | Buyer opens dispute |
| `refundBuyer(quoteRef)` | Owner resolves dispute → refund |
| `releaseToSeller(quoteRef)` | Owner resolves dispute → release |
| `getEscrow(quoteRef)` | View escrow state |
