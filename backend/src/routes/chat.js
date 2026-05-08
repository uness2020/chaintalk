const router = require('express').Router()
const auth = require('../middleware/auth')
const { query } = require('../db')

// GET /api/chat/conversations
router.get('/conversations', auth, async (req, res, next) => {
  try {
    const result = await query(`
      SELECT c.*, 
        (SELECT content FROM messages m WHERE m.conversation_id = c.id ORDER BY created_at DESC LIMIT 1) AS last_message,
        (SELECT created_at FROM messages m WHERE m.conversation_id = c.id ORDER BY created_at DESC LIMIT 1) AS last_message_at
      FROM conversations c
      WHERE $1 = ANY(c.participant_ids)
      ORDER BY last_message_at DESC NULLS LAST
    `, [req.user.id])
    res.json({ conversations: result.rows })
  } catch (err) { next(err) }
})

// GET /api/chat/conversations/:id/messages
router.get('/conversations/:id/messages', auth, async (req, res, next) => {
  try {
    const { id } = req.params
    const { limit = 50, before } = req.query

    // Verify user is participant
    const conv = await query('SELECT * FROM conversations WHERE id = $1', [id])
    if (!conv.rows[0]) return res.status(404).json({ error: 'Conversation not found' })
    if (!conv.rows[0].participant_ids.includes(req.user.id)) {
      return res.status(403).json({ error: 'Access denied' })
    }

    let queryText = `
      SELECT m.*, u.name AS sender_name, u.avatar_initials, u.company
      FROM messages m
      JOIN users u ON u.id = m.sender_id
      WHERE m.conversation_id = $1
    `
    const params = [id]
    if (before) {
      params.push(before)
      queryText += ` AND m.created_at < $${params.length}`
    }
    queryText += ` ORDER BY m.created_at DESC LIMIT $${params.length + 1}`
    params.push(parseInt(limit))

    const result = await query(queryText, params)
    res.json({ messages: result.rows.reverse() })
  } catch (err) { next(err) }
})

// POST /api/chat/conversations/:id/messages
router.post('/conversations/:id/messages', auth, async (req, res, next) => {
  try {
    const { id } = req.params
    const { type = 'text', content, metadata = {} } = req.body
    if (!content && type === 'text') return res.status(400).json({ error: 'Content required' })

    const result = await query(`
      INSERT INTO messages (conversation_id, sender_id, type, content, metadata)
      VALUES ($1, $2, $3, $4, $5) RETURNING *
    `, [id, req.user.id, type, content, JSON.stringify(metadata)])

    await query('UPDATE conversations SET last_message_at = NOW() WHERE id = $1', [id])

    res.status(201).json({ message: result.rows[0] })
  } catch (err) { next(err) }
})

// POST /api/chat/conversations
router.post('/conversations', auth, async (req, res, next) => {
  try {
    const { participantIds } = req.body
    if (!participantIds?.length) return res.status(400).json({ error: 'participantIds required' })

    const allIds = [...new Set([req.user.id, ...participantIds])]
    const result = await query(
      'INSERT INTO conversations (participant_ids) VALUES ($1) RETURNING *',
      [allIds]
    )
    res.status(201).json({ conversation: result.rows[0] })
  } catch (err) { next(err) }
})

module.exports = router
