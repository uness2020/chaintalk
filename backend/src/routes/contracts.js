const router = require('express').Router()
const auth = require('../middleware/auth')

// GET /api/contracts — Contracts are on-chain
router.get('/', auth, async (req, res, next) => {
  try {
    res.json({ contracts: [], note: 'Contracts are deployed on blockchain' })
  } catch (err) { next(err) }
})

// GET /api/contracts/:id — Query smart contract state
router.get('/:id', auth, async (req, res, next) => {
  try {
    res.status(501).json({ error: 'Query blockchain directly using ethers.js' })
  } catch (err) { next(err) }
})

// POST /api/contracts — Submit contract deployment
router.post('/', auth, async (req, res, next) => {
  try {
    const { type, title, parties, value, currency, network = 'Ethereum', metadata = {} } = req.body
    if (!type || !title || !parties) return res.status(400).json({ error: 'type, title, parties required' })

    res.status(201).json({ 
      contract: { 
        type, title, parties, value, currency, network,
        status: 'pending_deployment',
        note: 'Deploy via B2BWorkflow contract on blockchain'
      }
    })
  } catch (err) { next(err) }
})

// PATCH /api/contracts/:id/status — Update contract status
router.patch('/:id/status', auth, async (req, res, next) => {
  try {
    const { status, txHash, contractAddress } = req.body
    res.json({ 
      contract: { 
        id: req.params.id,
        status, txHash, contractAddress,
        note: 'Contract state is on-chain'
      }
    })
  } catch (err) { next(err) }
})

module.exports = router
