const router = require('express').Router()
const { body } = require('express-validator')
const auth = require('../middleware/auth')
const validate = require('../middleware/validate')

// GET /api/quotes
router.get('/', auth, async (req, res, next) => {
  try {
    // Quotes are managed via socket events and stored on client
    // Return empty array - quotes flow through real-time events
    res.json({ quotes: [] })
  } catch (err) { next(err) }
})

// GET /api/quotes/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    // Quotes live in socket state, not in DB
    return res.status(404).json({ error: 'Quote not found' })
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
      const quote = {
        id: `quote_${Date.now()}`,
        ref: `QT-${Date.now()}`,
        conversationId,
        senderId: req.user.id,
        senderAddress: req.user.address,
        recipientId,
        items,
        total,
        currency,
        network,
        useEscrow: useEscrow || false,
        validUntil,
        status: 'pending',
        createdAt: new Date()
      }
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
    
    // Quote status updates flow through blockchain events, not DB
    const quote = { id: req.params.id, status, updatedAt: new Date() }
    res.json({ quote })
  } catch (err) { next(err) }
})

module.exports = router
