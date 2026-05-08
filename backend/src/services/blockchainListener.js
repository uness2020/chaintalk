const { ethers } = require('ethers')
const { query } = require('../db')

/**
 * BlockchainListener
 * Polls pending transactions and confirms them once on-chain.
 * In production, replace polling with WebSocket subscriptions.
 */
class BlockchainListener {
  constructor() {
    this.providers = {}
    this.running = false
    this.interval = null
  }

  getProvider(network = 'ethereum') {
    if (this.providers[network]) return this.providers[network]
    const urls = {
      ethereum: process.env.ETH_RPC_URL,
      polygon: process.env.POLYGON_RPC_URL,
    }
    const url = urls[network.toLowerCase()]
    if (!url || url.includes('YOUR_')) return null
    this.providers[network] = new ethers.JsonRpcProvider(url)
    return this.providers[network]
  }

  async checkPendingTransactions() {
    try {
      const pending = await query(
        "SELECT * FROM transactions WHERE status = 'pending' AND tx_hash IS NOT NULL AND created_at > NOW() - INTERVAL '24 hours'",
        []
      )
      for (const tx of pending.rows) {
        await this.checkTransaction(tx)
      }
    } catch (err) {
      console.error('[BlockchainListener] Error checking pending txs:', err.message)
    }
  }

  async checkTransaction(tx) {
    const provider = this.getProvider(tx.network)
    if (!provider) return // No RPC configured — skip

    try {
      const receipt = await provider.getTransactionReceipt(tx.tx_hash)
      if (!receipt) return // Still pending

      const confirmed = receipt.status === 1
      await query(
        `UPDATE transactions
         SET status = $2, block_number = $3, gas_used = $4, confirmed_at = NOW()
         WHERE id = $1`,
        [tx.id, confirmed ? 'confirmed' : 'failed', Number(receipt.blockNumber), receipt.gasUsed?.toString()]
      )

      // Update linked quote
      if (tx.quote_id && confirmed) {
        await query("UPDATE quotes SET status = 'paid' WHERE id = $1", [tx.quote_id])
      }

      console.log(`[BlockchainListener] Tx ${tx.tx_hash.slice(0, 10)}… → ${confirmed ? 'confirmed' : 'failed'}`)
    } catch (err) {
      // Network error — will retry next poll
    }
  }

  start(intervalMs = 30000) {
    if (this.running) return
    this.running = true
    console.log('[BlockchainListener] Started — polling every', intervalMs / 1000, 's')
    this.interval = setInterval(() => this.checkPendingTransactions(), intervalMs)
  }

  stop() {
    if (this.interval) clearInterval(this.interval)
    this.running = false
    console.log('[BlockchainListener] Stopped')
  }
}

module.exports = new BlockchainListener()
