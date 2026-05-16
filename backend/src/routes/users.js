const router = require('express').Router()
const auth = require('../middleware/auth')

// GET /api/users/search?q=sarah
router.get('/search', auth, async (req, res, next) => {
  try {
    const { q } = req.query
    if (!q || q.length < 2) return res.json({ users: [] })
    // TODO: Implement on-chain user discovery
    res.json({ users: [] })
  } catch (err) { next(err) }
})

// GET /api/users/:id
router.get('/:id', auth, async (req, res, next) => {
  try {
    const user = {
      id: req.params.id,
      address: req.params.id,
      type: 'business',
      businessName: `Business ${req.params.id.slice(0, 6)}...${req.params.id.slice(-4)}`,
      authenticated: true
    }
    res.json({ user })
  } catch (err) { next(err) }
})

// PATCH /api/users/me
router.patch('/me', auth, async (req, res, next) => {
  try {
    const updated = {
      id: req.user.id,
      address: req.user.address,
      ...req.body,
      updatedAt: new Date()
    }
    res.json({ user: updated })
  } catch (err) { next(err) }
})

module.exports = router
