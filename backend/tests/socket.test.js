// Socket.io integration tests
// These test the socket server events without a real DB connection

const { createServer } = require('http')
const { Server } = require('socket.io')
const { io: Client } = require('socket.io-client')
const jwt = require('jsonwebtoken')

const TEST_SECRET = 'test_secret'
const TEST_USER = { id: 'user-1', email: 'test@test.com', role: 'buyer' }

function makeToken() {
  return jwt.sign(TEST_USER, TEST_SECRET)
}

describe('Socket.io server', () => {
  let httpServer, ioServer, clientSocket, port

  beforeAll((done) => {
    httpServer = createServer()
    ioServer = new Server(httpServer)

    ioServer.use((socket, next) => {
      const token = socket.handshake.auth?.token
      if (!token) return next(new Error('No token'))
      try {
        socket.user = jwt.verify(token, TEST_SECRET)
        next()
      } catch {
        next(new Error('Invalid token'))
      }
    })

    ioServer.on('connection', (socket) => {
      socket.on('ping_test', (data, cb) => {
        if (typeof cb === 'function') cb({ received: data, user: socket.user.id })
      })
      socket.on('join:conversation', (convId) => {
        socket.join(`conv:${convId}`)
        socket.emit('joined', convId)
      })
    })

    httpServer.listen(() => {
      port = httpServer.address().port
      done()
    })
  })

  afterAll(() => {
    ioServer.close()
    httpServer.close()
  })

  afterEach(() => {
    if (clientSocket?.connected) clientSocket.disconnect()
  })

  it('connects with valid JWT', (done) => {
    clientSocket = Client(`http://localhost:${port}`, { auth: { token: makeToken() } })
    clientSocket.on('connect', done)
    clientSocket.on('connect_error', (err) => done(err))
  })

  it('rejects connection without token', (done) => {
    clientSocket = Client(`http://localhost:${port}`)
    clientSocket.on('connect_error', (err) => {
      expect(err.message).toContain('No token')
      done()
    })
  })

  it('receives acknowledgement on ping_test', (done) => {
    clientSocket = Client(`http://localhost:${port}`, { auth: { token: makeToken() } })
    clientSocket.on('connect', () => {
      clientSocket.emit('ping_test', { hello: 'world' }, (res) => {
        expect(res.received.hello).toBe('world')
        expect(res.user).toBe(TEST_USER.id)
        done()
      })
    })
  })

  it('joins a conversation room', (done) => {
    clientSocket = Client(`http://localhost:${port}`, { auth: { token: makeToken() } })
    clientSocket.on('connect', () => {
      clientSocket.emit('join:conversation', 'conv-abc-123')
      clientSocket.on('joined', (convId) => {
        expect(convId).toBe('conv-abc-123')
        done()
      })
    })
  })
})
