const { query } = require('../db')

const Transaction = {
  async findById(id) {
    const res = await query('SELECT * FROM transactions WHERE id = $1 OR tx_hash = $1', [id])
    return res.rows[0] || null
  },

  async list({ status, search, limit = 20, offset = 0 } = {}) {
    let sql = `
      SELECT t.*, q.ref AS quote_ref
      FROM transactions t
      LEFT JOIN quotes q ON q.id = t.quote_id
      WHERE 1=1
    `
    const params = []
    if (status && status !== 'all') {
      params.push(status)
      sql += ` AND t.status = $${params.length}`
    }
    if (search) {
      params.push(`%${search}%`)
      sql += ` AND (t.tx_hash ILIKE $${params.length} OR t.network ILIKE $${params.length} OR t.currency ILIKE $${params.length})`
    }
    params.push(limit, offset)
    sql += ` ORDER BY t.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`
    const res = await query(sql, params)
    return res.rows
  },

  async create(data) {
    const { quoteId, txHash, fromAddress, toAddress, amount, currency, network, type = 'direct', escrowAddress } = data
    const res = await query(
      `INSERT INTO transactions (quote_id, tx_hash, from_address, to_address, amount, currency, network, type, escrow_address, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending') RETURNING *`,
      [quoteId || null, txHash, fromAddress, toAddress, amount, currency, network, type, escrowAddress || null]
    )
    return res.rows[0]
  },

  async confirm(id, { blockNumber, gasUsed } = {}) {
    const res = await query(
      `UPDATE transactions SET status='confirmed', block_number=$2, gas_used=$3, confirmed_at=NOW()
       WHERE id=$1 RETURNING *`,
      [id, blockNumber, gasUsed]
    )
    return res.rows[0]
  },

  async advanceEscrow(id) {
    const res = await query(
      `UPDATE transactions
       SET escrow_step = escrow_step + 1,
           status = CASE WHEN escrow_step + 1 >= 4 THEN 'confirmed' ELSE 'escrow' END,
           confirmed_at = CASE WHEN escrow_step + 1 >= 4 THEN NOW() ELSE NULL END
       WHERE id=$1 RETURNING *`,
      [id]
    )
    return res.rows[0]
  },
}

module.exports = Transaction
