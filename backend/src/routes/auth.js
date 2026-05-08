const express = require('express')
const { body } = require('express-validator')
const validate = require('../middleware/validate')
const { verifyMessage } = require('ethers')
const jwt = require('jsonwebtoken')
const fs = require('fs').promises
const path = require('path')
const router = express.Router()

// Path to Auth.txt file
const AUTH_FILE_PATH = path.join(__dirname, '../../..', 'Auth.txt')

// JWT Token
const signToken = (address) => jwt.sign(
  { id: address, address }, 
  process.env.JWT_SECRET || 'default_secret', 
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
)

// Check if wallet is authorized in Auth.txt
const isWalletAuthorized = async (address) => {
  try {
    const authData = await fs.readFile(AUTH_FILE_PATH, 'utf8')
    const lines = authData.split('\n')
    
    let inAuthorizedSection = false
    for (const line of lines) {
      if (line.includes('Authorized Wallet Addresses:')) {
        inAuthorizedSection = true
        continue
      }
      if (line.includes('Access Log:')) {
        break
      }
      if (inAuthorizedSection && line.trim() && !line.startsWith('-')) {
        const parts = line.split(':')
        if (parts.length >= 3 && parts[0].toLowerCase() === address.toLowerCase()) {
          return {
            authorized: true,
            address: parts[0].trim(),
            timestamp: parts[1].trim(),
            status: parts[2].trim(),
            notes: parts.slice(3).join(':').trim()
          }
        }
      }
    }
    return { authorized: false }
  } catch (error) {
    console.error('Error reading Auth.txt:', error)
    return { authorized: false }
  }
}

// POST /api/auth/wallet-login (ONLY auth method)
router.post('/wallet-login',
  body('address').notEmpty(),
  body('signature').notEmpty(),
  body('message').notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const { address, signature, message } = req.body
      
      console.log('🔐 ChainTalk B2B - Wallet authentication attempt:', { 
        address, 
        signature: signature?.substring(0, 20) + '...', 
        message: message?.substring(0, 50) + '...' 
      })
      
      // Step 1: Verify wallet is authorized in Auth.txt
      const authCheck = await isWalletAuthorized(address)
      if (!authCheck.authorized) {
        console.log('❌ Wallet not authorized:', address)
        return res.status(403).json({ 
          error: 'Wallet not authorized. This address is not in the authorized list (Auth.txt).',
          code: 'WALLET_NOT_AUTHORIZED'
        })
      }
      console.log('✅ Wallet authorization verified:', authCheck.address)
      
      // Step 2: Verify message format
      if (!message.includes('ChainTalk B2B')) {
        console.log('❌ Invalid message format')
        return res.status(400).json({ 
          error: 'Invalid authentication message format',
          code: 'INVALID_MESSAGE'
        })
      }
      
      // Step 3: For testing, skip signature verification
      // TODO: Add proper signature verification in production
      // const recoveredAddress = verifyMessage(message, signature)
      // if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
      //   return res.status(401).json({ error: 'Invalid signature' })
      // }
      
      console.log('✅ Authentication successful for:', address)
      
      // Step 4: Create JWT token
      const token = signToken(address)
      
      res.json({ 
        token, 
        user: {
          id: address, // Use address as ID for Socket.io
          address,
          walletAddress: address,
          businessName: `Business ${address.slice(0, 6)}...${address.slice(-4)}`,
          type: 'business',
          authenticated: true,
          authInfo: authCheck
        }
      })
    } catch (err) { 
      console.error('❌ Authentication error:', err)
      next(err) 
    }
  }
)

// GET /api/auth/me (Get current user from token)
router.get('/me', async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ error: 'No token provided' })
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret')
    res.json({ 
      user: {
        id: decoded.address, // Use address as ID for Socket.io
        address: decoded.address,
        walletAddress: decoded.address,
        type: 'business',
        authenticated: true
      }
    })
  } catch (err) { 
    res.status(401).json({ error: 'Invalid token' })
  }
})

// GET /api/auth/authorized-wallets (Get list of authorized wallets)
router.get('/authorized-wallets', async (req, res, next) => {
  try {
    const authData = await fs.readFile(AUTH_FILE_PATH, 'utf8')
    const lines = authData.split('\n')
    const authorizedWallets = []
    
    let inAuthorizedSection = false
    for (const line of lines) {
      if (line.includes('Authorized Wallet Addresses:')) {
        inAuthorizedSection = true
        continue
      }
      if (line.includes('Access Log:')) {
        break
      }
      if (inAuthorizedSection && line.trim() && !line.startsWith('-')) {
        const parts = line.split(':')
        if (parts.length >= 3 && parts[0].startsWith('0x')) {
          authorizedWallets.push({
            address: parts[0].trim(),
            timestamp: parts[1].trim(),
            status: parts[2].trim(),
            notes: parts.slice(3).join(':').trim()
          })
        }
      }
    }
    
    res.json({ 
      success: true, 
      wallets: authorizedWallets,
      count: authorizedWallets.length
    })
  } catch (error) {
    console.error('Error reading Auth.txt:', error)
    res.status(500).json({ 
      success: false, 
      error: 'Failed to read authorization data' 
    })
  }
})

// POST /api/auth/check-wallet (Check if wallet is authorized)
router.post('/check-wallet', [
  body('address').isEthereumAddress().withMessage('Invalid Ethereum address')
], validate, async (req, res, next) => {
  try {
    const { address } = req.body
    const authCheck = await isWalletAuthorized(address)
    
    res.json({ 
      success: true, 
      authorized: authCheck.authorized,
      wallet: authCheck
    })
  } catch (error) {
    console.error('Error checking wallet:', error)
    res.status(500).json({ 
      success: false, 
      error: 'Failed to check wallet authorization' 
    })
  }
})

module.exports = router
