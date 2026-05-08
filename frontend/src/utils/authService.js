// ChainTalk B2B - Wallet Authentication Service
// Handles wallet credential verification using Auth.txt

class AuthService {
  constructor() {
    this.authorizedWallets = new Set()
    this.loadAuthorizedWallets()
  }

  // Load authorized wallets from Auth.txt file via API
  async loadAuthorizedWallets() {
    try {
      const response = await fetch('/api/auth/authorized-wallets')
      if (!response.ok) {
        throw new Error('Failed to fetch authorized wallets')
      }
      
      const data = await response.json()
      if (data.success) {
        this.authorizedWallets = new Set(
          data.wallets.map(wallet => wallet.address.toLowerCase())
        )
        console.log('Authorized wallets loaded from API:', this.authorizedWallets.size)
      }
    } catch (error) {
      console.error('Failed to load authorized wallets from API:', error)
      // Fallback to demo wallets for development including Hardhat accounts
      const authorizedAddresses = [
        '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        '0x1234567890123456789012345678901234567890',
        '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
        '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
        '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
        '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
        '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
        '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc',
        '0x976EA74026E726554dB657fA54763abd0C3a0aa9'
      ]
      this.authorizedWallets = new Set(authorizedAddresses.map(addr => addr.toLowerCase()))
      console.log('Using fallback authorized wallets:', this.authorizedWallets.size)
    }
  }

  // Check if wallet address is authorized
  isWalletAuthorized(address) {
    if (!address) return false
    return this.authorizedWallets.has(address.toLowerCase())
  }

  // Verify wallet signature and authorization
  async verifyWalletAuth(address, signature, message) {
    try {
      // Check if wallet is in authorized list
      if (!this.isWalletAuthorized(address)) {
        throw new Error('Wallet address not authorized. Please contact administrator.')
      }

      // Verify message format
      if (!message.includes('ChainTalk B2B')) {
        throw new Error('Invalid message format')
      }

      // In a real implementation, you would verify the signature here
      // For demo purposes, we'll assume signature is valid if wallet is authorized
      
      return {
        authorized: true,
        address: address,
        timestamp: Date.now(),
        message: 'Authentication successful'
      }
    } catch (error) {
      console.error('Wallet verification failed:', error)
      throw error
    }
  }

  // Get wallet authorization status
  getWalletStatus(address) {
    if (!address) return 'unknown'
    return this.isWalletAuthorized(address) ? 'authorized' : 'unauthorized'
  }

  // Add new authorized wallet (admin function)
  addAuthorizedWallet(address, notes = '') {
    if (!address || !address.startsWith('0x') || address.length !== 42) {
      throw new Error('Invalid wallet address format')
    }
    
    this.authorizedWallets.add(address.toLowerCase())
    console.log(`Added authorized wallet: ${address} - ${notes}`)
    
    // In real implementation, this would update the Auth.txt file
    return true
  }

  // Remove authorized wallet (admin function)
  removeAuthorizedWallet(address) {
    if (!address) return false
    
    const removed = this.authorizedWallets.delete(address.toLowerCase())
    if (removed) {
      console.log(`Removed authorized wallet: ${address}`)
      // In real implementation, this would update the Auth.txt file
    }
    return removed
  }
}

// Create singleton instance
const authService = new AuthService()

export default authService
