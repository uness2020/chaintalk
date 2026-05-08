import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useWallet } from '../context/WalletContext.jsx'
import api from '../utils/api.js'

const BusinessProfile = () => {
  const { user } = useAuth()
  const { account, formatAddress } = useWallet()
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  
  // Profile state
  const [profile, setProfile] = useState({
    businessName: '',
    description: '',
    category: '',
    contactEmail: '',
    phone: '',
    address: '',
    website: ''
  })
  
  // Products state
  const [products, setProducts] = useState([])
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    unit: 'pcs',
    category: '',
    inStock: true,
    minOrder: 1
  })
  const [editingProduct, setEditingProduct] = useState(null)
  const [editForm, setEditForm] = useState({
    availability: true,
    minOrderQuantity: 1,
    stockQuantity: 0
  })

  useEffect(() => {
    if (account) {
      loadProfile()
      loadProducts()
    }
  }, [account])

  const loadProfile = async () => {
    try {
      // For now, use wallet address as business name
      setProfile(prev => ({
        ...prev,
        businessName: `Business ${formatAddress(account)}`
      }))
    } catch (error) {
      console.error('Error loading profile:', error)
    }
  }

  const loadProducts = async () => {
    try {
      const response = await fetch('/api/products/my-products', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('ct_token')}`
        }
      })
      
      const data = await response.json()
      
      if (data.success) {
        setProducts(data.products)
      } else {
        console.error('Error loading products:', data.error)
        setProducts([])
      }
    } catch (error) {
      console.error('Error loading products:', error)
      setProducts([])
    }
  }

  const saveProfile = async () => {
    setLoading(true)
    try {
      // TODO: Implement profile save API
      console.log('Saving profile:', profile)
      alert('Profile saved successfully!')
    } catch (error) {
      console.error('Error saving profile:', error)
      alert('Error saving profile')
    } finally {
      setLoading(false)
    }
  }

  const addProduct = async () => {
    if (!productForm.name || !productForm.price) {
      alert('Please fill in product name and price')
      return
    }

    setLoading(true)
    try {
      const productData = {
        name: productForm.name,
        description: productForm.description,
        price: productForm.price,
        currency: 'USD', // Default to USD for now
        category: productForm.category.toLowerCase() || 'general',
        availability: productForm.inStock,
        minOrderQuantity: productForm.minOrder,
        tags: []
      }

      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('ct_token')}`
        },
        body: JSON.stringify(productData)
      })

      const data = await response.json()
      
      if (data.success) {
        // Reload products to get the updated list
        await loadProducts()
        
        // Reset form
        setProductForm({
          name: '',
          description: '',
          price: '',
          unit: 'pcs',
          category: '',
          inStock: true,
          minOrder: 1
        })
        
        alert('Product added successfully!')
      } else {
        alert(`Error adding product: ${data.error}`)
      }
    } catch (error) {
      console.error('Error adding product:', error)
      alert('Error adding product')
    } finally {
      setLoading(false)
    }
  }

  const deleteProduct = async (productId) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    
    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('ct_token')}`
        }
      })

      const data = await response.json()
      
      if (data.success) {
        // Reload products to get the updated list
        await loadProducts()
        alert('Product deleted successfully!')
      } else {
        alert(`Error deleting product: ${data.error}`)
      }
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Error deleting product')
    }
  }

  const startEditingProduct = (product) => {
    setEditingProduct(product)
    setEditForm({
      availability: product.availability,
      minOrderQuantity: product.minOrderQuantity || 1,
      stockQuantity: product.stockQuantity || 0
    })
  }

  const updateProduct = async () => {
    if (!editingProduct) return

    setLoading(true)
    try {
      const updateData = {
        availability: editForm.availability,
        minOrderQuantity: editForm.minOrderQuantity,
        stockQuantity: editForm.stockQuantity
      }

      const response = await fetch(`/api/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('ct_token')}`
        },
        body: JSON.stringify(updateData)
      })

      const data = await response.json()
      
      if (data.success) {
        // Reload products to get the updated list
        await loadProducts()
        setEditingProduct(null)
        alert('Product updated successfully!')
      } else {
        alert(`Error updating product: ${data.error}`)
      }
    } catch (error) {
      console.error('Error updating product:', error)
      alert('Error updating product')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <div className="bg-bg-secondary rounded-xl border border-border-primary">
        {/* Tabs */}
        <div className="flex border-b border-border-primary">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'profile'
                ? 'border-b-2 border-brand-blue text-brand-blue'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Business Profile
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'products'
                ? 'border-b-2 border-brand-blue text-brand-blue'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            My Products
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Business Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Business Name</label>
                <input
                  type="text"
                  className="input w-full"
                  value={profile.businessName}
                  onChange={(e) => setProfile({ ...profile, businessName: e.target.value })}
                  placeholder="Your business name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Category</label>
                <select
                  className="input w-full"
                  value={profile.category}
                  onChange={(e) => setProfile({ ...profile, category: e.target.value })}
                >
                  <option value="">Select category</option>
                  <option value="electronics">Electronics</option>
                  <option value="software">Software</option>
                  <option value="consulting">Consulting</option>
                  <option value="manufacturing">Manufacturing</option>
                  <option value="retail">Retail</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                <textarea
                  className="input w-full"
                  rows={3}
                  value={profile.description}
                  onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                  placeholder="Describe your business..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Contact Email</label>
                <input
                  type="email"
                  className="input w-full"
                  value={profile.contactEmail}
                  onChange={(e) => setProfile({ ...profile, contactEmail: e.target.value })}
                  placeholder="contact@business.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Phone</label>
                <input
                  type="tel"
                  className="input w-full"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  placeholder="+1 234 567 8900"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Website</label>
                <input
                  type="url"
                  className="input w-full"
                  value={profile.website}
                  onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                  placeholder="https://yourbusiness.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Address</label>
                <input
                  type="text"
                  className="input w-full"
                  value={profile.address}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  placeholder="123 Business St, City, Country"
                />
              </div>
            </div>
            
            <div className="mt-6">
              <button
                onClick={saveProfile}
                disabled={loading}
                className="btn-primary px-6 py-2"
              >
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-text-primary">My Products</h3>
              <button
                onClick={() => setActiveTab('add-product')}
                className="btn-primary px-4 py-2 text-sm"
              >
                + Add Product
              </button>
            </div>

            {/* Products List */}
            {products.length === 0 ? (
              <div className="text-center py-8 text-text-muted">
                No products yet. Add your first product above.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((product) => (
                  <div key={product.id} className="bg-bg-primary rounded-lg p-4 border border-border-primary">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-text-primary">{product.name}</h4>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEditingProduct(product)}
                          className="text-blue-400 hover:text-blue-300 text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteProduct(product.id)}
                          className="text-red-400 hover:text-red-300 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-text-secondary mb-2">{product.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-brand-blue">{product.price} {product.currency || 'USD'}/{product.minOrderQuantity > 0 ? product.minOrderQuantity + ' units' : 'unit'}</span>
                      <span className={`text-xs px-2 py-1 rounded ${product.availability ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {product.availability ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                    <div className="mt-2 text-xs text-text-muted">
                      Min Order: {product.minOrderQuantity} units • {product.stockQuantity ? `Stock: ${product.stockQuantity}` : 'Stock: Not specified'}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Edit Product Modal */}
            {editingProduct && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-bg-secondary rounded-lg p-6 max-w-md w-full mx-4 border border-border-primary">
                  <h3 className="text-lg font-semibold text-text-primary mb-4">Edit Product: {editingProduct.name}</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">Stock Status</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="availability"
                          checked={editForm.availability}
                          onChange={(e) => setEditForm({...editForm, availability: e.target.checked})}
                          className="rounded"
                        />
                        <label htmlFor="availability" className="text-sm text-text-primary">
                          {editForm.availability ? 'In Stock' : 'Out of Stock'}
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">Stock Quantity</label>
                      <input
                        type="number"
                        value={editForm.stockQuantity}
                        onChange={(e) => setEditForm({...editForm, stockQuantity: parseInt(e.target.value) || 0})}
                        className="input w-full"
                        placeholder="Enter stock quantity"
                        min="0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">Minimum Order Quantity</label>
                      <input
                        type="number"
                        value={editForm.minOrderQuantity}
                        onChange={(e) => setEditForm({...editForm, minOrderQuantity: parseInt(e.target.value) || 1})}
                        className="input w-full"
                        placeholder="Minimum order quantity"
                        min="1"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={updateProduct}
                      disabled={loading}
                      className="flex-1 btn-primary px-4 py-2"
                    >
                      {loading ? 'Updating...' : 'Update Product'}
                    </button>
                    <button
                      onClick={() => setEditingProduct(null)}
                      className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Add Product Form */}
            <div className="mt-6 pt-6 border-t border-border-primary">
              <h4 className="font-medium text-text-primary mb-4">Add New Product</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">Product Name</label>
                  <input
                    type="text"
                    className="input w-full"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="Product name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">Price (ETH)</label>
                  <input
                    type="number"
                    step="0.001"
                    className="input w-full"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    placeholder="0.000"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                  <textarea
                    className="input w-full"
                    rows={2}
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    placeholder="Describe your product..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">Unit</label>
                  <select
                    className="input w-full"
                    value={productForm.unit}
                    onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                  >
                    <option value="pcs">Pieces</option>
                    <option value="kg">Kilograms</option>
                    <option value="meters">Meters</option>
                    <option value="hours">Hours</option>
                    <option value="days">Days</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">Category</label>
                  <select
                    className="input w-full"
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  >
                    <option value="">Select category</option>
                    <option value="electronics">Electronics</option>
                    <option value="software">Software</option>
                    <option value="consulting">Consulting</option>
                    <option value="manufacturing">Manufacturing</option>
                    <option value="retail">Retail</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1">Min Order</label>
                  <input
                    type="number"
                    className="input w-full"
                    value={productForm.minOrder}
                    onChange={(e) => setProductForm({ ...productForm, minOrder: parseInt(e.target.value) })}
                    placeholder="1"
                  />
                </div>
                
                <div>
                  <label className="flex items-center gap-2 mt-6">
                    <input
                      type="checkbox"
                      checked={productForm.inStock}
                      onChange={(e) => setProductForm({ ...productForm, inStock: e.target.checked })}
                      className="rounded"
                    />
                    <span className="text-sm text-text-secondary">In Stock</span>
                  </label>
                </div>
              </div>
              
              <div className="mt-4">
                <button
                  onClick={addProduct}
                  disabled={loading}
                  className="btn-primary px-6 py-2"
                >
                  {loading ? 'Adding...' : 'Add Product'}
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  )
}

export default BusinessProfile
