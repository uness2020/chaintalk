const router = require('express').Router()
const auth = require('../middleware/auth')
const User = require('../models/User')
const { query } = require('../db')

// GET /api/users/search?q=sarah
router.get('/search', auth, async (req, res, next) => {
  try {
    const { q } = req.query
    if (!q || q.length < 2) return res.json({ users: [] })
    const result = await query(
      `SELECT id, name, email, company, avatar_initials, wallet_address
       FROM users
       WHERE (name ILIKE $1 OR email ILIKE $1 OR company ILIKE $1)
         AND id != $2
       LIMIT 10`,
      [`%${q}%`, req.user.id]
    )
    res.json({ users: result.rows })
  } catch (err) { next(err) }
})

// GET /api/users/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json({ user: User.sanitize(user) })
  } catch (err) { next(err) }
})

// PATCH /api/users/me
router.patch('/me', auth, async (req, res, next) => {
  try {
    const updated = await User.update(req.user.id, req.body)
    if (!updated) return res.status(400).json({ error: 'Nothing to update' })
    res.json({ user: User.sanitize(updated) })
  } catch (err) { next(err) }
})

module.exports = router
