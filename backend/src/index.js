require('dotenv').config()
const http = require('http')
const app = require('./app')
const { initSocket } = require('./socket/socketServer')

const PORT = process.env.PORT || 3001

const server = http.createServer(app)
initSocket(server)

server.listen(PORT, () => {
  console.log(`\n🚀  ChainTalk B2B Backend (Decentralized) →  http://localhost:${PORT}`)
  console.log(`    Environment : ${process.env.NODE_ENV || 'development'}`)
  console.log(`    Socket.io   : enabled`)
  console.log(`    Storage     : IPFS/Pinata (Decentralized)\n`)
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌  Port ${PORT} is already in use. Change PORT in backend/.env\n`)
  } else {
    console.error('Server error:', err)
  }
  process.exit(1)
})

process.on('SIGTERM', () => {
  console.log('\nShutting down gracefully...')
  blockchainListener.stop()
  server.close(() => process.exit(0))
})

process.on('SIGINT', () => {
  blockchainListener.stop()
  server.close(() => process.exit(0))
})
