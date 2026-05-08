const router = require('express').Router()
const { body } = require('express-validator')
const auth = require('../middleware/auth')
const validate = require('../middleware/validate')
const Quote = require('../models/Quote')
const { query } = require('../db')

// GET /api/quotes
router.get('/', auth, async (req, res, next) => {
  try {
    const { conversationId } = req.query
    let rows
    if (conversationId) {
      rows = await Quote.findByConversation(conversationId)
    } else {
      const result = await query(
        'SELECT * FROM quotes WHERE sender_id = $1 OR recipient_id = $1 ORDER BY created_at DESC LIMIT 50',
        [req.user.id]
      )
      rows = result.rows
    }
    res.json({ quotes: rows })
  } catch (err) { next(err) }
})

// GET /api/quotes/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const quote = await Quote.findById(req.params.id) || await Quote.findByRef(req.params.id)
    if (!quote) return res.status(404).json({ error: 'Quote not found' })
    res.json({ quote })
  } catch (err) { next(err) }
})

// POST /api/quotes
router.post('/',
  auth,
  body('items').isArray({ min: 1 }),
  body('total').isNumeric(),
  body('currency').notEmpty(),
  body('network').notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const { conversationId, recipientId, items, total, currency, network, useEscrow, validUntil } = req.body
      const ref = Quote.generateRef()
      const quote = await Quote.create({
        ref, conversationId, senderId: req.user.id,
        recipientId, items, total, currency, network, useEscrow, validUntil,
      })
      res.status(201).json({ quote })
    } catch (err) { next(err) }
  }
)

// PATCH /api/quotes/:id/status
router.patch('/:id/status', auth, async (req, res, next) => {
  try {
    const { status } = req.body
    const allowed = ['pending', 'paid', 'cancelled', 'expired']
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' })
    const quote = await Quote.updateStatus(req.params.id, status)
    if (!quote) return res.status(404).json({ error: 'Quote not found' })
    res.json({ quote })
  } catch (err) { next(err) }
})

module.exports = router
