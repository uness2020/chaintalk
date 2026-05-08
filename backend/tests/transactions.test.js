const request = require('supertest')
const app = require('../src/app')

describe('GET /api/transactions', () => {
  it('returns 401 without auth', async () => {
    const res = await request(app).get('/api/transactions')
    expect(res.status).toBe(401)
  })
})

describe('POST /api/transactions', () => {
  it('returns 401 without auth', async () => {
    const res = await request(app).post('/api/transactions').send({
      txHash: '0xabc', amount: 100, currency: 'BUSD', network: 'Ethereum',
    })
    expect(res.status).toBe(401)
  })
})

describe('GET /api/transactions/verify/:hash', () => {
  it('returns 401 without auth', async () => {
    const res = await request(app).get('/api/transactions/verify/0xabc123')
    expect(res.status).toBe(401)
  })
})
