const router = require('express').Router()
const auth = require('../middleware/auth')
const ipfsService = require('../services/ipfsService')

// GET /api/chat/conversations
router.get('/conversations', auth, async (req, res, next) => {
  try {
    res.json({ conversations: [] })
  } catch (err) { next(err) }
})

// GET /api/chat/conversations/:id/messages
router.get('/conversations/:id/messages', auth, async (req, res, next) => {
  try {
    const { id } = req.params
    const result = await ipfsService.getConversationHistory(id)
    res.json({ messages: result.success ? result.messages : [] })
  } catch (err) { next(err) }
})

// POST /api/chat/conversations/:id/messages
router.post('/conversations/:id/messages', auth, async (req, res, next) => {
  try {
    const { id } = req.params
    const { type = 'text', content, metadata = {} } = req.body
    if (!content && type === 'text') return res.status(400).json({ error: 'Content required' })

    const message = {
      id: Date.now().toString(),
      conversationId: id,
      senderId: req.user.id,
      senderAddress: req.user.address,
      type,
      content,
      metadata,
      timestamp: new Date()
    }

    await ipfsService.storeMessage(message)
    res.status(201).json({ message })
  } catch (err) { next(err) }
})

// POST /api/chat/conversations
router.post('/conversations', auth, async (req, res, next) => {
  try {
    const { participantIds } = req.body
    if (!participantIds?.length) return res.status(400).json({ error: 'participantIds required' })

    const conversation = {
      id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      participantIds: [...new Set([req.user.id, ...participantIds])],
      createdAt: new Date(),
      createdBy: req.user.id
    }
    res.status(201).json({ conversation })
  } catch (err) { next(err) }
})

module.exports = router
