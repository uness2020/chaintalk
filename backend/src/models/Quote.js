const { query } = require('../db')

const Quote = {
  async findById(id) {
    const res = await query('SELECT * FROM quotes WHERE id = $1', [id])
    return res.rows[0] || null
  },

  async findByRef(ref) {
    const res = await query('SELECT * FROM quotes WHERE ref = $1', [ref])
    return res.rows[0] || null
  },

  async findByConversation(conversationId) {
    const res = await query(
      'SELECT * FROM quotes WHERE conversation_id = $1 ORDER BY created_at DESC',
      [conversationId]
    )
    return res.rows
  },

  async create({ ref, conversationId, senderId, recipientId, items, total, currency, network, useEscrow, validUntil }) {
    const res = await query(
      `INSERT INTO quotes (ref, conversation_id, sender_id, recipient_id, items, total, currency, network, use_escrow, valid_until)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [ref, conversationId, senderId, recipientId, JSON.stringify(items), total, currency, network, useEscrow || false, validUntil || null]
    )
    return res.rows[0]
  },

  async updateStatus(id, status) {
    const res = await query(
      'UPDATE quotes SET status = $2 WHERE id = $1 RETURNING *',
      [id, status]
    )
    return res.rows[0]
  },

  generateRef() {
    const now = new Date()
    const y = now.getFullYear()
    const seq = String(Math.floor(Math.random() * 9000) + 1000)
    return `QT-${y}-${seq}`
  },
}

module.exports = Quote
