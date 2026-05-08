const pinataSDK = require('@pinata/sdk')
const fs = require('fs')
const path = require('path')

// Initialize Pinata with API keys (you'll need to set these in .env)
const pinata = new pinataSDK(process.env.PINATA_API_KEY, process.env.PINATA_SECRET_API_KEY)

class IPFSService {
  constructor() {
    this.isConfigured = !!(process.env.PINATA_API_KEY && process.env.PINATA_SECRET_API_KEY)
    // Local cache for message history
    this.messageCache = new Map() // conversationId -> [messageHashes]
    this.productCache = new Map() // companyAddress -> [productHashes]
    this.messageCacheFile = path.join(__dirname, '../../data/messages.json')
    this.fallbackMessageCache = new Map() // fallbackHash -> message
    this.fallbackMessageCacheFile = path.join(__dirname, '../../data/fallback-messages.json')
    this.loadMessageCacheFromFile()
    this.loadFallbackMessageCacheFromFile()
  }

  loadMessageCacheFromFile() {
    try {
      if (fs.existsSync(this.messageCacheFile)) {
        const data = fs.readFileSync(this.messageCacheFile, 'utf8')
        const cache = JSON.parse(data)
        this.messageCache = new Map(Object.entries(cache))
        console.log('[IPFS] Loaded message cache from file')
      }
    } catch (error) {
      console.error('[IPFS] Error loading message cache from file:', error)
    }
  }

  saveMessageCacheToFile() {
    try {
      const cache = Object.fromEntries(this.messageCache)
      const data = JSON.stringify(cache, null, 2)
      const dir = path.dirname(this.messageCacheFile)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(this.messageCacheFile, data)
    } catch (error) {
      console.error('[IPFS] Error saving message cache to file:', error)
    }
  }

  loadFallbackMessageCacheFromFile() {
    try {
      if (fs.existsSync(this.fallbackMessageCacheFile)) {
        const data = fs.readFileSync(this.fallbackMessageCacheFile, 'utf8')
        const cache = JSON.parse(data)
        this.fallbackMessageCache = new Map(Object.entries(cache))
        console.log('[IPFS] Loaded fallback message cache from file')
      }
    } catch (error) {
      console.error('[IPFS] Error loading fallback message cache from file:', error)
    }
  }

  saveFallbackMessageCacheToFile() {
    try {
      const cache = Object.fromEntries(this.fallbackMessageCache)
      const data = JSON.stringify(cache, null, 2)
      const dir = path.dirname(this.fallbackMessageCacheFile)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(this.fallbackMessageCacheFile, data)
    } catch (error) {
      console.error('[IPFS] Error saving fallback message cache to file:', error)
    }
  }

  // Upload file buffer to IPFS via Pinata (for multer uploads)
  async uploadFileBuffer(buffer, fileName, mimeType) {
    try {
      if (!this.isConfigured) {
        throw new Error('Pinata not configured. Please set PINATA_API_KEY and PINATA_SECRET_API_KEY in .env')
      }

      // Create a readable stream from buffer
      const { Readable } = require('stream')
      const readableStream = new Readable()
      readableStream.push(buffer)
      readableStream.push(null)

      const pinataOptions = {
        pinataMetadata: {
          name: fileName,
          keyvalues: {
            mimeType: mimeType
          }
        },
        pinataOptions: {
          cidVersion: 0
        }
      }

      const result = await pinata.pinFileToIPFS(readableStream, pinataOptions)

      return {
        ipfsHash: result.IpfsHash,
        pinSize: result.PinSize,
        timestamp: result.Timestamp
      }
    } catch (error) {
      console.error('Error uploading file buffer to IPFS:', error)
      throw error
    }
  }

  // Get file from IPFS gateway
  async getFile(hash) {
    try {
      const response = await fetch(`https://gateway.pinata.cloud/ipfs/${hash}`)
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.statusText}`)
      }
      const arrayBuffer = await response.arrayBuffer()
      return Buffer.from(arrayBuffer)
    } catch (error) {
      console.error('Error getting file from IPFS:', error)
      throw error
    }
  }

  // Upload file to IPFS via Pinata
  async uploadFile(filePath, fileName, options = {}) {
    try {
      if (!this.isConfigured) {
        throw new Error('Pinata not configured. Please set PINATA_API_KEY and PINATA_SECRET_API_KEY in .env')
      }

      const readableStreamForFile = fs.createReadStream(filePath)
      
      const pinataOptions = {
        pinataMetadata: {
          name: fileName,
          keyvalues: options.metadata || {}
        },
        pinataOptions: {
          cidVersion: 0
        }
      }

      const result = await pinata.pinFileToIPFS(readableStreamForFile, pinataOptions)
      
      return {
        ipfsHash: result.IpfsHash,
        pinSize: result.PinSize,
        timestamp: result.Timestamp
      }
    } catch (error) {
      console.error('Error uploading file to IPFS:', error)
      throw error
    }
  }

  // Upload JSON data to IPFS
  async uploadJSON(data, name) {
    try {
      console.log('[IPFS] Pinata configured:', this.isConfigured)
      
      if (!this.isConfigured) {
        console.error('[IPFS] Pinata not configured - missing API keys')
        throw new Error('Pinata not configured. Please set PINATA_API_KEY and PINATA_SECRET_API_KEY in .env')
      }

      const options = {
        pinataMetadata: {
          name: name,
        },
        pinataOptions: {
          cidVersion: 0
        }
      }

      console.log('[IPFS] Attempting to upload to Pinata:', name)
      const result = await pinata.pinJSONToIPFS(data, options)
      
      console.log('[IPFS] Pinata upload successful:', result)
      return {
        ipfsHash: result.IpfsHash || result.ipfsHash,
        pinSize: result.PinSize || result.pinSize,
        timestamp: result.Timestamp || result.timestamp
      }
    } catch (error) {
      console.error('[IPFS] Error uploading JSON to IPFS:', error.message)
      console.error('[IPFS] Full error:', error)
      throw error
    }
  }

  // Get file from IPFS (via public gateway)
  getIPFSUrl(hash) {
    return `https://gateway.pinata.cloud/ipfs/${hash}`
  }

  // Unpin file from IPFS
  async unpinFile(hash) {
    try {
      if (!this.isConfigured) {
        throw new Error('Pinata not configured')
      }

      await pinata.unpin(hash)
      return true
    } catch (error) {
      console.error('Error unpinning file from IPFS:', error)
      throw error
    }
  }

  // List all pinned files
  async listPinnedFiles() {
    try {
      if (!this.isConfigured) {
        throw new Error('Pinata not configured')
      }

      const result = await pinata.pinList()
      return result.rows
    } catch (error) {
      console.error('Error listing pinned files:', error)
      throw error
    }
  }

  // Store a chat message on IPFS
  async storeMessage(message) {
    try {
      if (!this.isConfigured) {
        console.warn('[IPFS] Pinata not configured, using fallback storage')
        return this.fallbackStoreMessage(message)
      }

      // Create message object with metadata
      const messageData = {
        ...message,
        timestamp: new Date().toISOString(),
        version: '1.0'
      }

      console.log('[IPFS] Storing message for conversation:', message.conversationId)

      // Store on IPFS via Pinata
      const result = await this.uploadJSON(messageData, `message_${message.conversationId}_${Date.now()}`)
      
      console.log('[IPFS] Upload result:', result)
      
      if (!result || (!result.IpfsHash && !result.ipfsHash)) {
        console.error('[IPFS] Invalid upload result:', result)
        throw new Error('Invalid IPFS upload result')
      }
      
      // Update local cache
      const conversationId = message.conversationId
      if (!this.messageCache.has(conversationId)) {
        this.messageCache.set(conversationId, [])
      }
      const ipfsHash = result.IpfsHash || result.ipfsHash
      this.messageCache.get(conversationId).push(ipfsHash)
      this.saveMessageCacheToFile()

      console.log(`[IPFS] Message stored on Pinata: ${ipfsHash}`)
      return {
        success: true,
        ipfsHash: ipfsHash,
        messageData
      }

    } catch (error) {
      console.error('[IPFS] Error storing message:', error)
      return this.fallbackStoreMessage(message)
    }
  }

  // Fallback storage when Pinata is not configured
  fallbackStoreMessage(message) {
    const messageData = {
      ...message,
      timestamp: new Date().toISOString(),
      version: '1.0',
      fallback: true
    }

    // Generate a mock hash for fallback
    const mockHash = `fallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Store in fallback message cache
    this.fallbackMessageCache.set(mockHash, messageData)
    this.saveFallbackMessageCacheToFile()
    
    // Update local cache
    const conversationId = message.conversationId
    if (!this.messageCache.has(conversationId)) {
      this.messageCache.set(conversationId, [])
    }
    this.messageCache.get(conversationId).push(mockHash)
    this.saveMessageCacheToFile()

    console.log(`[IPFS] Message stored in fallback: ${mockHash}`)
    return {
      success: true,
      ipfsHash: mockHash,
      messageData,
      fallback: true
    }
  }

  // Get fallback message from local cache
  getFallbackMessage(hash) {
    return this.fallbackMessageCache.get(hash)
  }

  // Retrieve a message from IPFS
  async retrieveMessage(ipfsHash) {
    try {
      // Check if it's a fallback message
      if (ipfsHash.startsWith('fallback_')) {
        console.warn('[IPFS] Cannot retrieve fallback message from IPFS')
        return {
          success: false,
          error: 'Fallback message - not stored on IPFS'
        }
      }

      if (!this.isConfigured) {
        throw new Error('Pinata not configured')
      }

      // Fetch from IPFS gateway
      const response = await fetch(this.getIPFSUrl(ipfsHash))
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      const messageData = await response.json()
      return {
        success: true,
        messageData
      }

    } catch (error) {
      console.error('[IPFS] Error retrieving message:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Get message history for a conversation
  async getConversationHistory(conversationId) {
    try {
      const messageHashes = this.messageCache.get(conversationId) || []
      const messages = []

      for (const hash of messageHashes) {
        // Skip null values
        if (!hash) {
          continue
        }

        if (hash.startsWith('fallback_')) {
          // Load fallback messages from local cache
          const message = this.getFallbackMessage(hash)
          if (message) {
            messages.push(message)
          }
        } else {
          // Load from IPFS
          const result = await this.retrieveMessage(hash)
          if (result.success) {
            messages.push(result.messageData)
          }
        }
      }

      // Sort by timestamp
      messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))

      return {
        success: true,
        messages
      }

    } catch (error) {
      console.error('[IPFS] Error getting conversation history:', error)
      return {
        success: false,
        error: error.message,
        messages: []
      }
    }
  }

  // Initialize conversation cache
  initializeConversation(conversationId, messageHashes = []) {
    this.messageCache.set(conversationId, messageHashes)
    console.log(`[IPFS] Initialized conversation ${conversationId} with ${messageHashes.length} messages`)
  }

  // Get cached message hashes for a conversation
  getConversationHashes(conversationId) {
    return this.messageCache.get(conversationId) || []
  }

  // Clear conversation cache
  clearConversationCache(conversationId) {
    this.messageCache.delete(conversationId)
    console.log(`[IPFS] Cleared cache for conversation ${conversationId}`)
  }

  // Store a product on IPFS
  async storeProduct(product) {
    try {
      if (!this.isConfigured) {
        console.warn('[IPFS] Pinata not configured, using fallback storage for product')
        return this.fallbackStoreProduct(product)
      }

      // Create product object with metadata
      const productData = {
        ...product,
        timestamp: new Date().toISOString(),
        version: '1.0',
        type: 'product'
      }

      // Store on IPFS via Pinata
      const result = await this.uploadJSON(productData, `product_${product.companyAddress}_${product.id}`)
      
      // Update local product cache
      const companyAddress = product.companyAddress
      if (!this.productCache) {
        this.productCache = new Map() // companyAddress -> [productHashes]
      }
      if (!this.productCache.has(companyAddress)) {
        this.productCache.set(companyAddress, [])
      }
      this.productCache.get(companyAddress).push(result.ipfsHash)

      console.log(`[IPFS] Product stored: ${result.ipfsHash}`)
      return {
        success: true,
        ipfsHash: result.ipfsHash,
        productData
      }

    } catch (error) {
      console.error('[IPFS] Error storing product:', error)
      return this.fallbackStoreProduct(product)
    }
  }

  // Fallback product storage when Pinata is not configured
  fallbackStoreProduct(product) {
    const productData = {
      ...product,
      timestamp: new Date().toISOString(),
      version: '1.0',
      type: 'product',
      fallback: true
    }

    // Generate a mock hash for fallback
    const mockHash = `product_fallback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Update local product cache
    const companyAddress = product.companyAddress
    if (!this.productCache) {
      this.productCache = new Map()
    }
    if (!this.productCache.has(companyAddress)) {
      this.productCache.set(companyAddress, [])
    }
    this.productCache.get(companyAddress).push(mockHash)

    console.log(`[IPFS] Product stored in fallback: ${mockHash}`)
    return {
      success: true,
      ipfsHash: mockHash,
      productData,
      fallback: true
    }
  }

  // Retrieve a product from IPFS
  async retrieveProduct(ipfsHash) {
    try {
      // Check if it's a fallback product
      if (ipfsHash.startsWith('product_fallback_')) {
        console.warn('[IPFS] Cannot retrieve fallback product from IPFS')
        return {
          success: false,
          error: 'Fallback product - not stored on IPFS'
        }
      }

      if (!this.isConfigured) {
        throw new Error('Pinata not configured')
      }

      // Fetch from IPFS gateway
      const response = await fetch(this.getIPFSUrl(ipfsHash))
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      const productData = await response.json()
      return {
        success: true,
        productData
      }

    } catch (error) {
      console.error('[IPFS] Error retrieving product:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Get all products for a company
  async getCompanyProducts(companyAddress) {
    try {
      if (!this.productCache) {
        this.productCache = new Map()
      }
      
      const productHashes = this.productCache.get(companyAddress) || []
      const products = []

      for (const hash of productHashes) {
        if (hash.startsWith('product_fallback_')) {
          // Skip fallback products for now
          continue
        }
        
        const result = await this.retrieveProduct(hash)
        if (result.success) {
          products.push(result.productData)
        }
      }

      // Sort by timestamp (newest first)
      products.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

      return {
        success: true,
        products
      }

    } catch (error) {
      console.error('[IPFS] Error getting company products:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Update a product (create new version)
  async updateProduct(updatedProduct) {
    // For IPFS, we create a new version instead of updating
    const productWithVersion = {
      ...updatedProduct,
      previousVersion: updatedProduct.previousVersion || null,
      updatedAt: new Date().toISOString()
    }

    return await this.storeProduct(productWithVersion)
  }

  // Delete a product (remove from cache)
  deleteProduct(companyAddress, productHash) {
    if (!this.productCache) {
      this.productCache = new Map()
    }

    const companyProducts = this.productCache.get(companyAddress) || []
    const index = companyProducts.indexOf(productHash)
    
    if (index > -1) {
      companyProducts.splice(index, 1)
      console.log(`[IPFS] Product ${productHash} removed from cache`)
    }
  }

  // Initialize company product cache
  initializeCompanyProducts(companyAddress, productHashes = []) {
    if (!this.productCache) {
      this.productCache = new Map()
    }
    this.productCache.set(companyAddress, productHashes)
    console.log(`[IPFS] Initialized company ${companyAddress} with ${productHashes.length} products`)
  }

  // Get cached product hashes for a company
  getCompanyProductHashes(companyAddress) {
    if (!this.productCache) {
      this.productCache = new Map()
    }
    return this.productCache.get(companyAddress) || []
  }

  // Clear company product cache
  clearCompanyProductCache(companyAddress) {
    if (!this.productCache) {
      this.productCache = new Map()
    }
    this.productCache.delete(companyAddress)
    console.log(`[IPFS] Cleared product cache for company ${companyAddress}`)
  }
}

module.exports = new IPFSService()
