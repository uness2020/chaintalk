import { ethers } from 'ethers'
import ChainTalkEscrow from '../contracts/ChainTalkEscrow.json'

const ESCROW_ADDRESS = ChainTalkEscrow.address

class EscrowService {
  constructor() {
    this.contract = null
    this.signer = null
  }

  // Initialize contract with signer
  async initialize(provider) {
    try {
      this.signer = await provider.getSigner()
      this.contract = new ethers.Contract(ESCROW_ADDRESS, ChainTalkEscrow.abi, this.signer)
      return true
    } catch (error) {
      console.error('[Escrow] Failed to initialize contract:', error)
      return false
    }
  }

  // Create escrow deposit (buyer calls this)
  async createEscrow(quoteRef, sellerAddress, tokenAddress, amount) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      // Convert quoteRef to bytes32
      const quoteRefBytes32 = ethers.encodeBytes32String(quoteRef)
      
      // Create escrow
      const tx = await this.contract.fund(
        quoteRefBytes32,
        sellerAddress,
        tokenAddress,
        ethers.parseUnits(amount.toString(), 18)
      )
      
      const receipt = await tx.wait()
      
      return {
        success: true,
        transactionHash: receipt.hash,
        quoteRef: quoteRefBytes32
      }
    } catch (error) {
      console.error('[Escrow] Failed to create escrow:', error)
      throw error
    }
  }

  // Seller confirms shipment
  async confirmShipment(quoteRef) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      const quoteRefBytes32 = ethers.encodeBytes32String(quoteRef)
      const tx = await this.contract.confirmShipment(quoteRefBytes32)
      const receipt = await tx.wait()
      
      return {
        success: true,
        transactionHash: receipt.hash
      }
    } catch (error) {
      console.error('[Escrow] Failed to confirm shipment:', error)
      throw error
    }
  }

  // Buyer confirms receipt and releases funds
  async confirmReceipt(quoteRef) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      const quoteRefBytes32 = ethers.encodeBytes32String(quoteRef)
      const tx = await this.contract.confirmReceipt(quoteRefBytes32)
      const receipt = await tx.wait()
      
      return {
        success: true,
        transactionHash: receipt.hash
      }
    } catch (error) {
      console.error('[Escrow] Failed to confirm receipt:', error)
      throw error
    }
  }

  // Get escrow details
  async getEscrow(quoteRef) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      const quoteRefBytes32 = ethers.encodeBytes32String(quoteRef)
      const escrow = await this.contract.getEscrow(quoteRefBytes32)
      
      return {
        quoteRef: escrow.quoteRef,
        buyer: escrow.buyer,
        seller: escrow.seller,
        token: escrow.token,
        amount: ethers.formatUnits(escrow.amount, 18),
        step: ['Funded', 'Shipped', 'Received', 'Released'][escrow.step],
        status: ['Active', 'Released', 'Disputed', 'Refunded'][escrow.status],
        fundedAt: new Date(Number(escrow.fundedAt) * 1000).toISOString(),
        autoReleaseAt: new Date(Number(escrow.autoReleaseAt) * 1000).toISOString(),
        exists: escrow.exists
      }
    } catch (error) {
      console.error('[Escrow] Failed to get escrow:', error)
      throw error
    }
  }

  // Open dispute (buyer only)
  async openDispute(quoteRef) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      const quoteRefBytes32 = ethers.encodeBytes32String(quoteRef)
      const tx = await this.contract.dispute(quoteRefBytes32)
      const receipt = await tx.wait()
      
      return {
        success: true,
        transactionHash: receipt.hash
      }
    } catch (error) {
      console.error('[Escrow] Failed to open dispute:', error)
      throw error
    }
  }

  // Auto-release after 14 days
  async autoRelease(quoteRef) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      const quoteRefBytes32 = ethers.encodeBytes32String(quoteRef)
      const tx = await this.contract.autoRelease(quoteRefBytes32)
      const receipt = await tx.wait()
      
      return {
        success: true,
        transactionHash: receipt.hash
      }
    } catch (error) {
      console.error('[Escrow] Failed to auto-release:', error)
      throw error
    }
  }
}

const escrowService = new EscrowService()
export default escrowService
