const ipfsService = require('./ipfsService')
const fs = require('fs')
const path = require('path')

class ProductService {
  constructor() {
    this.productCache = new Map() // companyAddress -> products
    this.cacheFile = path.join(__dirname, '../../data/products.json')
    this.loadCacheFromFile()
  }

  loadCacheFromFile() {
    try {
      if (fs.existsSync(this.cacheFile)) {
        const data = fs.readFileSync(this.cacheFile, 'utf8')
        const cache = JSON.parse(data)
        this.productCache = new Map(Object.entries(cache))
        console.log('[Product] Loaded cache from file')
      }
    } catch (error) {
      console.error('[Product] Error loading cache from file:', error)
    }
  }

  saveCacheToFile() {
    try {
      const cache = Object.fromEntries(this.productCache)
      const data = JSON.stringify(cache, null, 2)
      const dir = path.dirname(this.cacheFile)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(this.cacheFile, data)
    } catch (error) {
      console.error('[Product] Error saving cache to file:', error)
    }
  }

  // Create a new product
  async createProduct(productData, companyAddress) {
    try {
      const product = {
        id: `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        companyAddress,
        name: productData.name,
        description: productData.description,
        price: productData.price,
        currency: productData.currency || 'USD',
        category: productData.category || 'general',
        images: productData.images || [],
        specifications: productData.specifications || {},
        availability: productData.availability !== false, // default to true
        minOrderQuantity: productData.minOrderQuantity || 1,
        maxOrderQuantity: productData.maxOrderQuantity || null,
        stockQuantity: productData.stockQuantity || 0,
        deliveryTime: productData.deliveryTime || '',
        tags: productData.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      const result = await ipfsService.storeProduct(product)
      
      if (result.success) {
        // Save to file cache for persistence
        if (!this.productCache.has(companyAddress)) {
          this.productCache.set(companyAddress, [])
        }
        this.productCache.get(companyAddress).push(result.productData)
        this.saveCacheToFile()

        console.log(`[Product] Created product ${product.id} for company ${companyAddress}`)
        return {
          success: true,
          product: result.productData,
          ipfsHash: result.ipfsHash
        }
      } else {
        throw new Error(result.error)
      }

    } catch (error) {
      console.error('[Product] Error creating product:', error)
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
      
      // Reload from file to ensure persistence
      this.loadCacheFromFile()
      
      // Try exact match first
      let products = this.productCache.get(companyAddress) || []
      
      // If no exact match, try case-insensitive match
      if (products.length === 0) {
        const lowerCaseAddress = companyAddress.toLowerCase()
        for (const [key, value] of this.productCache.entries()) {
          if (key.toLowerCase() === lowerCaseAddress) {
            products = value
            break
          }
        }
      }
      
      // Sort by timestamp (newest first)
      products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

      return {
        success: true,
        products
      }

    } catch (error) {
      console.error('[Product] Error getting company products:', error)
      return {
        success: false,
        error: error.message,
        products: []
      }
    }
  }

  // Get a specific product by ID
  async getProduct(productId, companyAddress) {
    try {
      const companyProducts = await this.getCompanyProducts(companyAddress)
      
      if (companyProducts.success) {
        const product = companyProducts.products.find(p => p.id === productId)
        
        if (product) {
          return {
            success: true,
            product
          }
        } else {
          return {
            success: false,
            error: 'Product not found'
          }
        }
      } else {
        throw new Error(companyProducts.error)
      }

    } catch (error) {
      console.error('[Product] Error getting product:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Update an existing product
  async updateProduct(productId, companyAddress, updateData) {
    try {
      // Get the existing product first
      const existingProductResult = await this.getProduct(productId, companyAddress)
      
      if (!existingProductResult.success) {
        throw new Error('Product not found')
      }

      const existingProduct = existingProductResult.product
      
      // Create updated product
      const updatedProduct = {
        ...existingProduct,
        ...updateData,
        id: productId, // Ensure ID doesn't change
        companyAddress, // Ensure company address doesn't change
        updatedAt: new Date().toISOString(),
        previousVersion: existingProduct.ipfsHash || null
      }

      const result = await ipfsService.updateProduct(updatedProduct)
      
      if (result.success) {
        // Update file cache
        const cachedProducts = this.productCache.get(companyAddress) || []
        const filteredProducts = cachedProducts.filter(p => p.id !== productId)
        filteredProducts.push(result.productData)
        this.productCache.set(companyAddress, filteredProducts)
        this.saveCacheToFile()

        console.log(`[Product] Updated product ${productId} for company ${companyAddress}`)
        return {
          success: true,
          product: result.productData,
          ipfsHash: result.ipfsHash
        }
      } else {
        throw new Error(result.error)
      }

    } catch (error) {
      console.error('[Product] Error updating product:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Delete a product
  async deleteProduct(productId, companyAddress) {
    try {
      // Get the existing product to get its IPFS hash
      const existingProductResult = await this.getProduct(productId, companyAddress)
      
      if (!existingProductResult.success) {
        throw new Error('Product not found')
      }

      const existingProduct = existingProductResult.product
      
      // Remove from IPFS cache
      if (existingProduct.ipfsHash) {
        ipfsService.deleteProduct(companyAddress, existingProduct.ipfsHash)
      }

      // Remove from local cache
      const cachedProducts = this.productCache.get(companyAddress) || []
      const filteredProducts = cachedProducts.filter(p => p.id !== productId)
      this.productCache.set(companyAddress, filteredProducts)
      this.saveCacheToFile()

      console.log(`[Product] Deleted product ${productId} for company ${companyAddress}`)
      return {
        success: true,
        message: 'Product deleted successfully'
      }

    } catch (error) {
      console.error('[Product] Error deleting product:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // Search products across all companies (basic search)
  async searchProducts(searchTerm, category = null) {
    try {
      // For now, search through cached products
      // In a real implementation, you might want to maintain a search index
      const allProducts = []
      
      for (const [companyAddress, products] of this.productCache) {
        for (const product of products) {
          allProducts.push({
            ...product,
            companyAddress
          })
        }
      }

      let filteredProducts = allProducts

      // Filter by search term
      if (searchTerm) {
        const lowerSearchTerm = searchTerm.toLowerCase()
        filteredProducts = filteredProducts.filter(product => 
          product.name.toLowerCase().includes(lowerSearchTerm) ||
          product.description.toLowerCase().includes(lowerSearchTerm) ||
          product.tags.some(tag => tag.toLowerCase().includes(lowerSearchTerm))
        )
      }

      // Filter by category
      if (category) {
        filteredProducts = filteredProducts.filter(product => 
          product.category === category
        )
      }

      // Only show available products
      filteredProducts = filteredProducts.filter(product => product.availability)

      return {
        success: true,
        products: filteredProducts
      }

    } catch (error) {
      console.error('[Product] Error searching products:', error)
      return {
        success: false,
        error: error.message,
        products: []
      }
    }
  }

  // Get product categories
  getCategories() {
    return [
      'electronics',
      'machinery',
      'raw_materials',
      'consumer_goods',
      'industrial',
      'agriculture',
      'textiles',
      'chemicals',
      'general'
    ]
  }

  // Validate product data
  validateProductData(productData, isUpdate = false) {
    const errors = []

    // For partial updates, only validate the fields being sent
    if (!isUpdate) {
      if (!productData.name || productData.name.trim().length === 0) {
        errors.push('Product name is required')
      }

      // Description is now optional
      // if (!productData.description || productData.description.trim().length === 0) {
      //   errors.push('Product description is required')
      // }

      if (!productData.price || parseFloat(productData.price) <= 0) {
        errors.push('Valid product price is required')
      }
    } else {
      // For updates, only validate if the field is being sent
      if (productData.name !== undefined && (!productData.name || productData.name.trim().length === 0)) {
        errors.push('Product name is required')
      }

      // Description is now optional
      // if (productData.description !== undefined && (!productData.description || productData.description.trim().length === 0)) {
      //   errors.push('Product description is required')
      // }

      if (productData.price !== undefined && (!productData.price || parseFloat(productData.price) <= 0)) {
        errors.push('Valid product price is required')
      }
    }

    if (productData.minOrderQuantity && parseInt(productData.minOrderQuantity) <= 0) {
      errors.push('Minimum order quantity must be greater than 0')
    }

    if (productData.maxOrderQuantity && parseInt(productData.maxOrderQuantity) <= 0) {
      errors.push('Maximum order quantity must be greater than 0')
    }

    if (productData.minOrderQuantity && productData.maxOrderQuantity && 
        parseInt(productData.minOrderQuantity) > parseInt(productData.maxOrderQuantity)) {
      errors.push('Minimum order quantity cannot be greater than maximum order quantity')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  // Clear product cache for a company
  clearCompanyCache(companyAddress) {
    this.productCache.delete(companyAddress)
    ipfsService.clearCompanyProductCache(companyAddress)
    console.log(`[Product] Cleared cache for company ${companyAddress}`)
  }

  // Get cached products for a company
  getCachedProducts(companyAddress) {
    return this.productCache.get(companyAddress) || []
  }
}

module.exports = new ProductService()
