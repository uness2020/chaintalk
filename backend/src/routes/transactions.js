const router = require('express').Router()
const auth = require('../middleware/auth')
const { query } = require('../db')
const { ethers } = require('ethers')

// GET /api/transactions — audit trail
router.get('/', auth, async (req, res, next) => {
  try {
    const { status, search, limit = 20, offset = 0 } = req.query
    let q = `
      SELECT t.*, q.ref AS quote_ref, q.items AS quote_items
      FROM transactions t
      LEFT JOIN quotes q ON q.id = t.quote_id
      WHERE 1=1
    `
    const params = []
    if (status && status !== 'all') {
      params.push(status)
      q += ` AND t.status = $${params.length}`
    }
    if (search) {
      params.push(`%${search}%`)
      q += ` AND (t.tx_hash ILIKE $${params.length} OR t.currency ILIKE $${params.length} OR t.network ILIKE $${params.length})`
    }
    params.push(parseInt(limit), parseInt(offset))
    q += ` ORDER BY t.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`

    const result = await query(q, params)
    const total = await query('SELECT COUNT(*) FROM transactions', [])
    res.json({ transactions: result.rows, total: parseInt(total.rows[0].count) })
  } catch (err) { next(err) }
})

// GET /api/transactions/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM transactions WHERE id = $1 OR tx_hash = $1', [req.params.id])
    if (!result.rows[0]) return res.status(404).json({ error: 'Transaction not found' })
    res.json({ transaction: result.rows[0] })
  } catch (err) { next(err) }
})

// POST /api/transactions — record a new payment
router.post('/', auth, async (req, res, next) => {
  try {
    const { quoteId, txHash, fromAddress, toAddress, amount, currency, network, type = 'direct', escrowAddress } = req.body
    if (!txHash || !amount || !currency || !network) {
      return res.status(400).json({ error: 'txHash, amount, currency, network required' })
    }
    const result = await query(`
      INSERT INTO transactions (quote_id, tx_hash, from_address, to_address, amount, currency, network, status, type, escrow_address)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending', $8, $9)
      RETURNING *
    `, [quoteId || null, txHash, fromAddress, toAddress, amount, currency, network, type, escrowAddress || null])

    // Update quote status if linked
    if (quoteId) {
      await query("UPDATE quotes SET status = 'paid' WHERE id = $1", [quoteId])
    }

    res.status(201).json({ transaction: result.rows[0] })
  } catch (err) { next(err) }
})

// POST /api/transactions/:id/confirm — called by blockchain listener or user
router.post('/:id/confirm', auth, async (req, res, next) => {
  try {
    const { blockNumber, gasUsed } = req.body
    const result = await query(`
      UPDATE transactions
      SET status = 'confirmed', block_number = $2, gas_used = $3, confirmed_at = NOW()
      WHERE id = $1 RETURNING *
    `, [req.params.id, blockNumber, gasUsed])
    if (!result.rows[0]) return res.status(404).json({ error: 'Transaction not found' })
    res.json({ transaction: result.rows[0] })
  } catch (err) { next(err) }
})

// POST /api/transactions/:id/escrow/advance — advance escrow step
router.post('/:id/escrow/advance', auth, async (req, res, next) => {
  try {
    const result = await query(`
      UPDATE transactions
      SET escrow_step = escrow_step + 1,
          status = CASE WHEN escrow_step + 1 >= 4 THEN 'confirmed' ELSE 'escrow' END,
          confirmed_at = CASE WHEN escrow_step + 1 >= 4 THEN NOW() ELSE NULL END
      WHERE id = $1
      RETURNING *
    `, [req.params.id])
    if (!result.rows[0]) return res.status(404).json({ error: 'Transaction not found' })
    res.json({ transaction: result.rows[0] })
  } catch (err) { next(err) }
})

// GET /api/transactions/verify/:hash — verify tx on chain
router.get('/verify/:hash', auth, async (req, res, next) => {
  try {
    const { hash } = req.params
    const rpcUrl = process.env.ETH_RPC_URL
    if (!rpcUrl || rpcUrl.includes('YOUR_')) {
      // Mock response for dev
      return res.json({ verified: true, status: 'confirmed', blockNumber: 19824441, mock: true })
    }
    const provider = new ethers.JsonRpcProvider(rpcUrl)
    const receipt = await provider.getTransactionReceipt(hash)
    if (!receipt) return res.json({ verified: false, status: 'pending' })
    res.json({
      verified: true,
      status: receipt.status === 1 ? 'confirmed' : 'failed',
      blockNumber: Number(receipt.blockNumber),
      gasUsed: receipt.gasUsed.toString(),
    })
  } catch (err) { next(err) }
})

module.exports = router
