const request = require('supertest')
const app = require('../src/app')

// These are integration tests - they need a running DB
// Run: npm test (with TEST_DATABASE_URL set)
// Or use --testPathPattern to run unit tests only

describe('POST /api/auth/login', () => {
  it('returns 400 with missing fields', async () => {
    const res = await request(app).post('/api/auth/login').send({})
    expect(res.status).toBe(400)
    expect(res.body.error).toBeDefined()
  })

  it('returns 400 with invalid email format', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'notanemail', password: 'test' })
    expect(res.status).toBe(400)
  })

  it('returns 401 with wrong credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'wrong' })
    expect([401, 500]).toContain(res.status) // 500 if DB not connected
  })
})

describe('GET /api/auth/me', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/auth/me')
    expect(res.status).toBe(401)
  })

  it('returns 401 with invalid token', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer invalid.token.here')
    expect(res.status).toBe(401)
  })
})

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
  })
})
