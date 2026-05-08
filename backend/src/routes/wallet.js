const router = require('express').Router()
const auth = require('../middleware/auth')
const { ethers } = require('ethers')

function getProvider(network = 'ethereum') {
  const urls = {
    ethereum: process.env.ETH_RPC_URL,
    polygon: process.env.POLYGON_RPC_URL,
  }
  const url = urls[network.toLowerCase()]
  if (!url || url.includes('YOUR_')) return null
  return new ethers.JsonRpcProvider(url)
}

// GET /api/wallet/balance/:address
router.get('/balance/:address', auth, async (req, res, next) => {
  try {
    const { address } = req.params
    const { network = 'ethereum' } = req.query

    if (!ethers.isAddress(address)) return res.status(400).json({ error: 'Invalid address' })

    const provider = getProvider(network)
    if (!provider) {
      // Mock response for dev
      return res.json({
        address, network,
        balances: { ETH: '2.45', BUSD: '48200.00', USDC: '15400.00', USDT: '7850.00' },
        mock: true,
      })
    }

    const ethBalance = await provider.getBalance(address)
    res.json({ address, network, eth: ethers.formatEther(ethBalance) })
  } catch (err) { next(err) }
})

// GET /api/wallet/gas-price
router.get('/gas-price', auth, async (req, res, next) => {
  try {
    const provider = getProvider('ethereum')
    if (!provider) {
      return res.json({ gasPrice: '0.005', unit: 'ETH', mock: true })
    }
    const feeData = await provider.getFeeData()
    const gasCost = feeData.gasPrice * 21000n
    res.json({ gasPrice: ethers.formatEther(gasCost), unit: 'ETH', gwei: ethers.formatUnits(feeData.gasPrice, 'gwei') })
  } catch (err) { next(err) }
})

// GET /api/wallet/tx-history/:address
router.get('/tx-history/:address', auth, async (req, res, next) => {
  try {
    // In production: query Etherscan API or The Graph
    res.json({
      address: req.params.address,
      transactions: [
        { hash: '0x8a3f19c2e4d56b87a01fc14b', type: 'out', amount: '30000', currency: 'BUSD', network: 'Ethereum', status: 'confirmed', date: new Date().toISOString() },
        { hash: '0xd4e8f1a2b3c9d5e6f7a8b9c', type: 'out', amount: '12500', currency: 'USDC', network: 'Polygon', status: 'confirmed', date: new Date(Date.now() - 86400000 * 3).toISOString() },
      ],
      mock: true,
    })
  } catch (err) { next(err) }
})

module.exports = router
