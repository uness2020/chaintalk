const { Server } = require('socket.io')
const jwt = require('jsonwebtoken')
const { query } = require('../db/index')
const ipfsService = require('../services/ipfsService')

let io

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      credentials: true,
    },
  })

  // Auth middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    console.log(`[Socket] Auth attempt - Token present: ${!!token}`)
    if (!token) return next(new Error('Authentication required'))
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret')
      console.log(`[Socket] Auth successful - User: ${decoded.address}`)
      socket.user = decoded
      next()
    } catch (err) {
      console.log(`[Socket] Auth failed - Error: ${err.message}`)
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    const userId = socket.user.id || socket.user.address
    const userAddress = socket.user.address
    console.log(`[Socket] User connected: ${userId} (${userAddress})`)

    // Join personal room
    socket.join(`user:${userId}`)
    socket.join(`address:${userAddress}`)

    // Store user info
    socket.userId = userId
    socket.userAddress = userAddress

    // Notify others that this user is online
    socket.broadcast.emit('user:online', {
      id: userId,
      address: userAddress,
      name: `Business ${userAddress.slice(0, 6)}...${userAddress.slice(-4)}`,
      status: 'online'
    })

    // Join conversation rooms
    socket.on('join:conversation', async (conversationId) => {
      socket.join(`conv:${conversationId}`)
      console.log(`[Socket] ${userId} (${userAddress}) joined conv:${conversationId}`)
      console.log(`[Socket] Room members: ${io.sockets.adapter.rooms.get(`conv:${conversationId}`)?.size || 0}`)
    })

    socket.on('leave:conversation', (conversationId) => {
      socket.leave(`conv:${conversationId}`)
    })

    // Get online users
    socket.on('users:get', () => {
      const onlineUsers = []
      io.sockets.sockets.forEach((s) => {
        if (s.userId && s.userAddress) {
          onlineUsers.push({
            id: s.userId,
            address: s.userAddress,
            name: `Business ${s.userAddress.slice(0, 6)}...${s.userAddress.slice(-4)}`,
            status: 'online'
          })
        }
      })
      socket.emit('users:online', onlineUsers)
    })

    // Add user to contact list
    socket.on('user:add', (userData) => {
      // Broadcast to all users that a new contact was added
      socket.broadcast.emit('user:added', userData)
    })

    // Load conversation history from IPFS
    socket.on('conversation:history', async (conversationId) => {
      try {
        console.log(`[Socket] Loading history for conversation: ${conversationId}`)
        const result = await ipfsService.getConversationHistory(conversationId)
        
        if (result.success) {
          socket.emit('conversation:history', {
            conversationId,
            messages: result.messages
          })
          console.log(`[Socket] Loaded ${result.messages.length} messages from IPFS`)
        } else {
          socket.emit('conversation:history', {
            conversationId,
            messages: [],
            error: result.error
          })
        }
      } catch (error) {
        console.error('[Socket] Error loading conversation history:', error)
        socket.emit('conversation:history', {
          conversationId,
          messages: [],
          error: error.message
        })
      }
    })

    // New message
    socket.on('message:send', async (data) => {
      try {
        const { conversationId, type = 'text', content, metadata = {} } = data
        console.log(`[Socket] Message send request from ${userAddress}:`, { conversationId, type, content })
        
        if (!conversationId || !content) {
          console.log(`[Socket] Missing data - conversationId: ${conversationId}, content: ${content}`)
          return
        }

        // Prevent self-messaging by checking conversation ID
        if (conversationId.includes(`${userAddress.toLowerCase()}_${userAddress.toLowerCase()}`)) {
          console.log(`[Socket] Self-messaging attempt blocked for ${userAddress}`)
          return
        }

        const message = {
          id: Date.now().toString(),
          conversationId,
          senderId: userId,
          senderAddress: userAddress,
          type,
          content,
          metadata,
          timestamp: new Date()
        }

        // Broadcast message immediately for real-time delivery
        io.to(`conv:${conversationId}`).emit('message:new', message)

        // Store message on IPFS in the background for decentralized persistence
        ipfsService.storeMessage(message).then(ipfsResult => {
          console.log(`[Socket] Message stored on IPFS: ${ipfsResult.ipfsHash} in conv:${conversationId}`)
        }).catch(err => {
          console.error('[Socket] Error storing message on IPFS:', err)
        })

        console.log(`[Socket] Message broadcast immediately to conv:${conversationId} by ${userAddress}`)
      } catch (err) {
        console.error('Error sending message:', err)
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    // Typing indicator
    socket.on('typing:start', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('typing:start', { userId, conversationId })
    })

    socket.on('typing:stop', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('typing:stop', { userId, conversationId })
    })

    // Quote sent via chat
    socket.on('quote:send', async (data) => {
      try {
        const { conversationId, quoteData } = data
        
        // Decentralized: Create quote object without database storage
        const quote = {
          id: Date.now().toString(),
          ref: quoteData.ref || `QT-${Date.now()}`,
          conversationId,
          senderId: userId,
          senderAddress: userAddress,
          recipientId: quoteData.recipientId,
          items: quoteData.items,
          total: quoteData.total,
          currency: quoteData.currency || 'ETH',
          network: quoteData.network || 'Ethereum',
          useEscrow: quoteData.useEscrow || false,
          status: 'pending',
          timestamp: new Date()
        }

        // Broadcast quote to conversation
        io.to(`conv:${conversationId}`).emit('quote:new', { quote, senderId: userId })
        
        console.log(`[Socket] Quote sent in ${conversationId} by ${userAddress}:`, quote.ref)
      } catch (err) {
        console.error('Error sending quote:', err)
        socket.emit('error', { message: 'Failed to send quote' })
      }
    })

    // Transaction confirmed — broadcast to conversation
    socket.on('transaction:confirmed', async (data) => {
      const { conversationId, txHash, amount, currency, quoteId } = data
      
      // Decentralized: Create transaction object without database storage
      const transaction = {
        id: Date.now().toString(),
        conversationId,
        txHash,
        amount,
        currency,
        quoteId,
        senderId: userId,
        senderAddress: userAddress,
        status: 'confirmed',
        timestamp: new Date()
      }

      // Broadcast transaction to conversation
      io.to(`conv:${conversationId}`).emit('transaction:confirmed', transaction)
      
      console.log(`[Socket] Transaction confirmed in ${conversationId} by ${userAddress}:`, txHash)
    })

    // Escrow step advanced
    socket.on('escrow:advance', (data) => {
      const { conversationId, step } = data
      io.to(`conv:${conversationId}`).emit('escrow:advanced', { step, userId })
    })

    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${userId} (${userAddress})`)
      
      // Notify others that this user is offline
      socket.broadcast.emit('user:offline', {
        id: userId,
        address: userAddress
      })
    })
  })

  return io
}

function getIO() { return io }

module.exports = { initSocket, getIO }
