const express = require('express')
const router = express.Router()
const productService = require('../services/productService')
const auth = require('../middleware/auth')

// Public endpoints (no authentication required)

// Get products for a specific company (public endpoint)
router.get('/company/:companyAddress', async (req, res) => {
  try {
    const { companyAddress } = req.params
    
    console.log('[Products] Fetching products for company:', companyAddress)
    
    const result = await productService.getCompanyProducts(companyAddress)
    
    console.log('[Products] Found products:', result.products.length)
    console.log('[Products] Available products:', result.products.filter(p => p.availability).length)
    
    // Only return available products for public viewing
    if (result.success) {
      const availableProducts = result.products.filter(product => product.availability)
      res.json({
        success: true,
        products: availableProducts
      })
    } else {
      res.json({
        success: true,
        products: [] // Return empty array if company has no products
      })
    }

  } catch (error) {
    console.error('[Products] Error getting company products:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

// Search products (public endpoint)
router.get('/search/all', async (req, res) => {
  try {
    const { term, category } = req.query
    const searchTerm = term || ''
    
    const result = await productService.searchProducts(searchTerm, category)
    
    res.json(result)

  } catch (error) {
    console.error('[Products] Error searching products:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

// Get product categories (public endpoint)
router.get('/categories/list', (req, res) => {
  try {
    const categories = productService.getCategories()
    res.json({
      success: true,
      categories
    })
  } catch (error) {
    console.error('[Products] Error getting categories:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

// Protected endpoints (authentication required)
router.use(auth)

// Create a new product
router.post('/', async (req, res) => {
  try {
    const companyAddress = req.user.address
    const productData = req.body

    console.log('[Products] Creating product with data:', productData)

    // Validate product data
    const validation = productService.validateProductData(productData)
    if (!validation.isValid) {
      console.log('[Products] Validation failed with errors:', validation.errors)
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: validation.errors
      })
    }

    const result = await productService.createProduct(productData, companyAddress)
    
    if (result.success) {
      res.status(201).json(result)
    } else {
      res.status(400).json(result)
    }

  } catch (error) {
    console.error('[Products] Error creating product:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

// Get all products for the authenticated company
router.get('/my-products', async (req, res) => {
  try {
    const companyAddress = req.user.address
    const result = await productService.getCompanyProducts(companyAddress)
    
    res.json(result)

  } catch (error) {
    console.error('[Products] Error getting company products:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

// Get a specific product
router.get('/:productId', async (req, res) => {
  try {
    const { productId } = req.params
    const companyAddress = req.user.address

    const result = await productService.getProduct(productId, companyAddress)
    
    if (result.success) {
      res.json(result)
    } else {
      res.status(404).json(result)
    }

  } catch (error) {
    console.error('[Products] Error getting product:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

// Update a product
router.put('/:productId', async (req, res) => {
  try {
    const { productId } = req.params
    const companyAddress = req.user.address
    const updateData = req.body

    // Validate update data (isUpdate: true for partial updates)
    const validation = productService.validateProductData(updateData, true)
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: validation.errors
      })
    }

    const result = await productService.updateProduct(productId, companyAddress, updateData)
    
    if (result.success) {
      res.json(result)
    } else {
      res.status(404).json(result)
    }

  } catch (error) {
    console.error('[Products] Error updating product:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

// Delete a product
router.delete('/:productId', async (req, res) => {
  try {
    const { productId } = req.params
    const companyAddress = req.user.address

    const result = await productService.deleteProduct(productId, companyAddress)
    
    if (result.success) {
      res.json(result)
    } else {
      res.status(404).json(result)
    }

  } catch (error) {
    console.error('[Products] Error deleting product:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

// Search products (public endpoint - no authentication required for browsing)
router.get('/search/all', async (req, res) => {
  try {
    const { term, category } = req.query
    const searchTerm = term || ''
    
    const result = await productService.searchProducts(searchTerm, category)
    
    res.json(result)

  } catch (error) {
    console.error('[Products] Error searching products:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

// Get product categories
router.get('/categories/list', (req, res) => {
  try {
    const categories = productService.getCategories()
    res.json({
      success: true,
      categories
    })
  } catch (error) {
    console.error('[Products] Error getting categories:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

// Get products for a specific company (public endpoint)
router.get('/company/:companyAddress', async (req, res) => {
  try {
    const { companyAddress } = req.params
    
    console.log('[Products] Fetching products for company:', companyAddress)
    
    const result = await productService.getCompanyProducts(companyAddress)
    
    console.log('[Products] Found products:', result.products.length)
    console.log('[Products] Available products:', result.products.filter(p => p.availability).length)
    
    // Only return available products for public viewing
    if (result.success) {
      const availableProducts = result.products.filter(product => product.availability)
      res.json({
        success: true,
        products: availableProducts
      })
    } else {
      res.json({
        success: true,
        products: [] // Return empty array if company has no products
      })
    }

  } catch (error) {
    console.error('[Products] Error getting company products:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    })
  }
})

module.exports = router
