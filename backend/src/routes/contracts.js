const router = require('express').Router()
const auth = require('../middleware/auth')
const { query } = require('../db')

// GET /api/contracts
router.get('/', auth, async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM smart_contracts ORDER BY created_at DESC')
    res.json({ contracts: result.rows })
  } catch (err) { next(err) }
})

// GET /api/contracts/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM smart_contracts WHERE id = $1', [req.params.id])
    if (!result.rows[0]) return res.status(404).json({ error: 'Contract not found' })
    res.json({ contract: result.rows[0] })
  } catch (err) { next(err) }
})

// POST /api/contracts
router.post('/', auth, async (req, res, next) => {
  try {
    const { type, title, parties, value, currency, network = 'Ethereum', metadata = {} } = req.body
    if (!type || !title || !parties) return res.status(400).json({ error: 'type, title, parties required' })

    const result = await query(`
      INSERT INTO smart_contracts (type, title, parties, value, currency, network, status, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7) RETURNING *
    `, [type, title, JSON.stringify(parties), value || 0, currency, network, JSON.stringify(metadata)])

    res.status(201).json({ contract: result.rows[0] })
  } catch (err) { next(err) }
})

// PATCH /api/contracts/:id/status
router.patch('/:id/status', auth, async (req, res, next) => {
  try {
    const { status, txHash, contractAddress } = req.body
    const result = await query(`
      UPDATE smart_contracts SET status = $2, tx_hash = $3, contract_address = $4
      WHERE id = $1 RETURNING *
    `, [req.params.id, status, txHash, contractAddress])
    if (!result.rows[0]) return res.status(404).json({ error: 'Contract not found' })
    res.json({ contract: result.rows[0] })
  } catch (err) { next(err) }
})

module.exports = router
