import React, { useState, useEffect } from 'react'
import { useWallet } from '../context/WalletContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../utils/api'

export default function Products() {
  const { account } = useWallet()
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [isAddingProduct, setIsAddingProduct] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    currency: 'ETH',
    stock: '',
    sku: '',
    image: ''
  })

  useEffect(() => {
    if (user) {
      loadProducts()
    }
  }, [user])

  const loadProducts = async () => {
    try {
      setLoading(true)
      setError('')
      
      const response = await api.get('/products/my-products')
      
      if (response.data.success) {
        setProducts(response.data.products || [])
      }
    } catch (error) {
      console.error('Error loading products:', error)
      setError('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  const handleAddProduct = async () => {
    try {
      setError('')
      
      const response = await api.post('/products', {
        ...newProduct,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock),
        availability: true
      })
      
      if (response.data.success) {
        setProducts([...products, response.data.product])
        setNewProduct({ 
          name: '', 
          description: '',
          category: '', 
          price: '', 
          currency: 'ETH', 
          stock: '',
          sku: '',
          image: ''
        })
        setIsAddingProduct(false)
      }
    } catch (error) {
      console.error('Error adding product:', error)
      setError(error.response?.data?.error || 'Failed to add product')
    }
  }

  const handleUpdateProduct = async () => {
    try {
      setError('')
      
      const response = await api.put(`/products/${editingProduct.id}`, {
        ...editingProduct,
        price: parseFloat(editingProduct.price),
        stock: parseInt(editingProduct.stock)
      })
      
      if (response.data.success) {
        setProducts(products.map(p => 
          p.id === editingProduct.id ? response.data.product : p
        ))
        setEditingProduct(null)
      }
    } catch (error) {
      console.error('Error updating product:', error)
      setError(error.response?.data?.error || 'Failed to update product')
    }
  }

  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    
    try {
      const response = await api.delete(`/products/${id}`)
      
      if (response.data.success) {
        setProducts(products.filter(p => p.id !== id))
      }
    } catch (error) {
      console.error('Error deleting product:', error)
      setError(error.response?.data?.error || 'Failed to delete product')
    }
  }

  const handleToggleAvailability = async (product) => {
    try {
      const response = await api.put(`/products/${product.id}`, {
        availability: !product.availability
      })
      
      if (response.data.success) {
        setProducts(products.map(p => 
          p.id === product.id ? { ...p, availability: !p.availability } : p
        ))
      }
    } catch (error) {
      console.error('Error toggling availability:', error)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">Product Catalog</h2>
          <p className="text-sm text-text-muted">Manage your products and services</p>
        </div>
        <button
          onClick={() => setIsAddingProduct(true)}
          className="px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          + Add Product
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-12 text-center">
          <div className="w-8 h-8 border-2 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-muted">Loading products...</p>
        </div>
      )}

      {/* Add Product Form */}
      {isAddingProduct && (
        <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Add New Product</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Product Name *</label>
              <input
                type="text"
                value={newProduct.name}
                onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                placeholder="Enter product name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Category *</label>
              <select
                value={newProduct.category}
                onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              >
                <option value="">Select category</option>
                <option value="Machinery">Machinery</option>
                <option value="Electronics">Electronics</option>
                <option value="Materials">Materials</option>
                <option value="Components">Components</option>
                <option value="Services">Services</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Price *</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.001"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                  className="flex-1 px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                  placeholder="5.0"
                />
                <select
                  value={newProduct.currency}
                  onChange={(e) => setNewProduct({...newProduct, currency: e.target.value})}
                  className="px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                >
                  <option value="ETH">ETH</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Stock *</label>
              <input
                type="number"
                value={newProduct.stock}
                onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                placeholder="Quantity in stock"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-primary mb-1">Description</label>
              <textarea
                value={newProduct.description}
                onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                rows={3}
                className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                placeholder="Product description..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">SKU</label>
              <input
                type="text"
                value={newProduct.sku}
                onChange={(e) => setNewProduct({...newProduct, sku: e.target.value})}
                className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                placeholder="SKU-001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Image URL</label>
              <input
                type="text"
                value={newProduct.image}
                onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                placeholder="https://..."
              />
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              onClick={handleAddProduct}
              className="px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Add Product
            </button>
            <button
              onClick={() => setIsAddingProduct(false)}
              className="px-4 py-2 bg-bg-tertiary text-text-primary rounded-lg hover:bg-[#2d3039] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Edit Product Form */}
      {editingProduct && (
        <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Edit Product</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Product Name</label>
              <input
                type="text"
                value={editingProduct.name}
                onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Category</label>
              <select
                value={editingProduct.category}
                onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
                className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              >
                <option value="Machinery">Machinery</option>
                <option value="Electronics">Electronics</option>
                <option value="Materials">Materials</option>
                <option value="Components">Components</option>
                <option value="Services">Services</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Price</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.001"
                  value={editingProduct.price}
                  onChange={(e) => setEditingProduct({...editingProduct, price: e.target.value})}
                  className="flex-1 px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                />
                <select
                  value={editingProduct.currency}
                  onChange={(e) => setEditingProduct({...editingProduct, currency: e.target.value})}
                  className="px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
                >
                  <option value="ETH">ETH</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Stock</label>
              <input
                type="number"
                value={editingProduct.stock}
                onChange={(e) => setEditingProduct({...editingProduct, stock: e.target.value})}
                className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-primary mb-1">Description</label>
              <textarea
                value={editingProduct.description || ''}
                onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                rows={3}
                className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              onClick={handleUpdateProduct}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              Save Changes
            </button>
            <button
              onClick={() => setEditingProduct(null)}
              className="px-4 py-2 bg-bg-tertiary text-text-primary rounded-lg hover:bg-[#2d3039] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Products Grid */}
      {!loading && products.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <div key={product.id} className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-brand-blue/20 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">📦</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleToggleAvailability(product)}
                    className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                      product.availability 
                        ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' 
                        : 'bg-gray-500/20 text-gray-400 hover:bg-gray-500/30'
                    }`}
                  >
                    {product.availability ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">{product.name}</h3>
              <p className="text-sm text-text-muted mb-2">{product.category}</p>
              {product.description && (
                <p className="text-xs text-text-muted mb-3 line-clamp-2">{product.description}</p>
              )}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-lg font-bold text-brand-blue">{product.price} {product.currency}</p>
                  <p className="text-xs text-text-muted">Stock: {product.stock}</p>
                </div>
              </div>
              <div className="flex gap-2 pt-3 border-t border-[#2d3039]">
                <button
                  onClick={() => setEditingProduct(product)}
                  className="flex-1 px-3 py-2 bg-bg-tertiary text-text-primary rounded-lg hover:bg-[#2d3039] transition-colors text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteProduct(product.id)}
                  className="px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && products.length === 0 && (
        <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-12 text-center">
          <span className="text-6xl mb-4 block">📦</span>
          <h3 className="text-lg font-semibold text-text-primary mb-2">No Products Yet</h3>
          <p className="text-sm text-text-muted mb-4">Start by adding your first product to the catalog</p>
          <button
            onClick={() => setIsAddingProduct(true)}
            className="px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Add First Product
          </button>
        </div>
      )}
    </div>
  )
}
