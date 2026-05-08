const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const rateLimit = require('express-rate-limit')

const authRoutes        = require('./routes/auth')
const chatRoutes        = require('./routes/chat')
const transactionRoutes = require('./routes/transactions')
const documentRoutes    = require('./routes/documents')
const walletRoutes      = require('./routes/wallet')
const contractRoutes    = require('./routes/contracts')
const quotesRoutes      = require('./routes/quotes')
const usersRoutes       = require('./routes/users')
const b2bRoutes         = require('./routes/b2b')
const productRoutes     = require('./routes/products')
const ipfsRoutes        = require('./routes/ipfs')
const { globalErrorHandler } = require('./middleware/errorHandler')

const app = express()

// Security
app.use(helmet())
const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://localhost:5177',
  'http://localhost:3000',
])

if (process.env.CORS_ORIGIN) {
  allowedOrigins.add(process.env.CORS_ORIGIN)
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true)
    if (allowedOrigins.has(origin)) return callback(null, true)
    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
}))

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  message: { error: 'Too many requests, please try again later.' },
})
app.use('/api', limiter)

// Body parsing & logging
app.use(express.json({ limit: '10mb' }))
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))

// Health check
app.get('/health', (req, res) => res.json({ 
  status: 'ok', 
  timestamp: new Date().toISOString(),
  type: 'decentralized'
}))

// API Routes (Decentralized)
app.use('/api/auth',         authRoutes)        // MetaMask only
app.use('/api/chat',         chatRoutes)        // IPFS messages
app.use('/api/transactions', transactionRoutes) // Blockchain only
app.use('/api/documents',    documentRoutes)    // IPFS/Pinata
app.use('/api/wallet',       walletRoutes)      // Blockchain data
app.use('/api/contracts',    contractRoutes)    // B2B workflow contracts
app.use('/api/quotes',       quotesRoutes)      // Devis/Quotes
app.use('/api/users',        usersRoutes)       // Profile via blockchain
app.use('/api/b2b',          b2bRoutes)         // B2B workflow
app.use('/api/products',     productRoutes)     // Product management (IPFS)
app.use('/api/ipfs',         ipfsRoutes)        // IPFS upload

// 404
app.use((req, res) => res.status(404).json({ error: 'Route not found', code: 'NOT_FOUND' }))

// Global error handler
app.use(globalErrorHandler)

module.exports = app
