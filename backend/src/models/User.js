const { query } = require('../db')
const bcrypt = require('bcryptjs')

const User = {
  async findById(id) {
    const res = await query('SELECT * FROM users WHERE id = $1', [id])
    return res.rows[0] || null
  },

  async findByEmail(email) {
    const res = await query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()])
    return res.rows[0] || null
  },

  async findByWallet(address) {
    const res = await query('SELECT * FROM users WHERE wallet_address ILIKE $1', [address])
    return res.rows[0] || null
  },

  async create({ email, password, name, company, role = 'buyer', walletAddress }) {
    const hash = password ? await bcrypt.hash(password, 10) : null
    const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    const res = await query(
      `INSERT INTO users (email, password_hash, name, company, role, wallet_address, avatar_initials)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [email.toLowerCase(), hash, name, company, role, walletAddress, initials]
    )
    return res.rows[0]
  },

  async update(id, fields) {
    const allowed = ['name', 'company', 'wallet_address', 'avatar_initials']
    const keys = Object.keys(fields).filter(k => allowed.includes(k))
    if (!keys.length) return null
    const sets = keys.map((k, i) => `${k} = $${i + 2}`).join(', ')
    const vals = keys.map(k => fields[k])
    const res = await query(
      `UPDATE users SET ${sets}, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, ...vals]
    )
    return res.rows[0]
  },

  sanitize(user) {
    if (!user) return null
    const { password_hash, ...safe } = user
    return safe
  },
}

module.exports = User
