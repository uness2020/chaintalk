import React, { useState, useRef, useEffect } from 'react'
import b2bWorkflow from '../services/b2bWorkflow.js'
import api from '../utils/api'

export default function B2BActionForm({ actionType, onSubmit, onCancel, previousData, partnerAddress }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [file, setFile] = useState(null)
  const [partnerProducts, setPartnerProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const fileInputRef = useRef(null)

  // Fetch partner products when component mounts or partnerAddress changes
  useEffect(() => {
    if (actionType === 'demande' && partnerAddress) {
      loadPartnerProducts()
    }
  }, [actionType, partnerAddress])

  const loadPartnerProducts = async () => {
    try {
      setLoadingProducts(true)
      const response = await api.get(`/products/company/${partnerAddress}`)
      
      if (response.data.success) {
        setPartnerProducts(response.data.products || [])
      }
    } catch (error) {
      console.error('Error loading partner products:', error)
      setPartnerProducts([])
    } finally {
      setLoadingProducts(false)
    }
  }

  // Form states for each action type
  const [formData, setFormData] = useState({
    // DEMANDE
    demande: {
      productName: '',
      productId: '',
      quantity: '',
      description: '',
      deliveryDate: '',
      budget: '',
      currency: 'ETH'
    },
    // DEVIS
    devis: {
      unitPrice: '',
      totalPrice: '',
      currency: 'ETH',
      validUntil: '',
      deliveryTime: '',
      terms: '',
      notes: ''
    },
    // COMMANDE
    commande: {
      orderNumber: '',
      quantity: '',
      deliveryAddress: '',
      deliveryDate: '',
      notes: ''
    },
    // LIVRAISON
    livraison: {
      trackingNumber: '',
      carrier: '',
      estimatedDelivery: '',
      notes: ''
    },
    // FACTURE
    facture: {
      invoiceNumber: '',
      amount: '',
      currency: 'ETH',
      dueDate: '',
      paymentTerms: '',
      notes: ''
    },
    // PAIEMENT
    paiement: {
      transactionHash: '',
      amount: '',
      currency: 'ETH',
      paymentDate: '',
      notes: ''
    }
  })

  const handleProductSelect = (e) => {
    const productId = e.target.value
    const product = partnerProducts.find(p => p.id === productId)
    
    if (product) {
      setSelectedProduct(product)
      setFormData(prev => ({
        ...prev,
        demande: {
          ...prev.demande,
          productName: product.name,
          productId: product.id,
          budget: product.price,
          currency: product.currency
        }
      }))
    } else {
      setSelectedProduct(null)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [actionType]: {
        ...prev[actionType],
        [name]: value
      }
    }))
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv'
      ]
      
      if (!allowedTypes.includes(selectedFile.type)) {
        setError('Invalid file type. Please upload PDF, Excel, or CSV files only.')
        return
      }
      
      // Validate file size (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB.')
        return
      }
      
      setFile(selectedFile)
      setError('')
    }
  }

  const uploadFileToIPFS = async (file) => {
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await fetch('/api/ipfs/upload-file', {
        method: 'POST',
        body: formData
      })
      
      const data = await response.json()
      
      if (data.success) {
        return data.ipfsHash
      } else {
        throw new Error(data.error || 'Failed to upload file')
      }
    } catch (error) {
      console.error('Error uploading file to IPFS:', error)
      throw error
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      let documentData = {
        ...formData[actionType],
        actionType,
        createdAt: new Date().toISOString(),
        partner: partnerAddress
      }

      // If there's a file, upload it to IPFS
      if (file) {
        const fileHash = await uploadFileToIPFS(file)
        documentData.fileHash = fileHash
        documentData.fileName = file.name
        documentData.fileType = file.type
      }

      // Add previous document reference
      if (previousData) {
        documentData.relatedDocId = previousData.id
        documentData.relatedDocType = previousData.type
      }

      // Submit to blockchain via the parent component
      await onSubmit(documentData)
      
    } catch (error) {
      console.error('Error submitting B2B action:', error)
      setError(error.message || 'Failed to submit. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const renderDemandeForm = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Select Product *</label>
        {loadingProducts ? (
          <div className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-muted">
            Loading products...
          </div>
        ) : partnerProducts.length > 0 ? (
          <div className="space-y-2">
            <select
              name="productId"
              value={formData.demande.productId || ''}
              onChange={handleProductSelect}
              className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              required
            >
              <option value="">Select a product...</option>
              {partnerProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} - {product.price} {product.currency} ({product.stock} in stock)
                </option>
              ))}
            </select>
            
            {selectedProduct && (
              <div className="p-3 bg-bg-primary border border-[#2d3039] rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-brand-blue/20 rounded-lg flex items-center justify-center text-xl">
                    📦
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-text-primary">{selectedProduct.name}</h4>
                    <p className="text-xs text-text-muted mt-1">{selectedProduct.category}</p>
                    {selectedProduct.description && (
                      <p className="text-xs text-text-muted mt-1">{selectedProduct.description}</p>
                    )}
                    <div className="flex gap-4 mt-2">
                      <span className="text-sm font-bold text-brand-blue">
                        {selectedProduct.price} {selectedProduct.currency}
                      </span>
                      <span className="text-xs text-text-muted">
                        Stock: {selectedProduct.stock}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <input
              type="text"
              name="productName"
              value={formData.demande.productName}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              placeholder="Enter product name manually"
              required
            />
            <p className="text-xs text-text-muted">This business has no products listed. Enter the product name manually.</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Quantity *</label>
          <input
            type="number"
            name="quantity"
            value={formData.demande.quantity}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            placeholder="100"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Budget</label>
          <div className="flex gap-2">
            <input
              type="number"
              name="budget"
              value={formData.demande.budget}
              onChange={handleChange}
              className="flex-1 px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              placeholder="5.0"
            />
            <select
              name="currency"
              value={formData.demande.currency}
              onChange={handleChange}
              className="px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            >
              <option value="ETH">ETH</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Description</label>
        <textarea
          name="description"
          value={formData.demande.description}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          placeholder="Additional details about your request..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Expected Delivery Date</label>
        <input
          type="date"
          name="deliveryDate"
          value={formData.demande.deliveryDate}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
        />
      </div>
    </div>
  )

  const renderDevisForm = () => (
    <div className="space-y-4">
      {/* Previous data from Demande */}
      {previousData && (
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-4">
          <p className="text-sm text-blue-400 font-medium mb-2">📋 Reference: Demande #{previousData.id}</p>
          <p className="text-xs text-text-muted">Product: {previousData.productName} | Qty: {previousData.quantity}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Unit Price *</label>
          <input
            type="number"
            step="0.001"
            name="unitPrice"
            value={formData.devis.unitPrice}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            placeholder="1.5"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Total Price *</label>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.001"
              name="totalPrice"
              value={formData.devis.totalPrice}
              onChange={handleChange}
              className="flex-1 px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              placeholder="150.0"
              required
            />
            <select
              name="currency"
              value={formData.devis.currency}
              onChange={handleChange}
              className="px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            >
              <option value="ETH">ETH</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Valid Until *</label>
          <input
            type="date"
            name="validUntil"
            value={formData.devis.validUntil}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Delivery Time</label>
          <input
            type="text"
            name="deliveryTime"
            value={formData.devis.deliveryTime}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            placeholder="e.g., 5-7 business days"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Terms & Conditions</label>
        <textarea
          name="terms"
          value={formData.devis.terms}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          placeholder="Payment terms, warranty, etc."
        />
      </div>

      {/* File Upload for PDF/Excel */}
      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Upload Quote Document (PDF/Excel)</label>
        <div className="border-2 border-dashed border-[#2d3039] rounded-lg p-4 text-center hover:border-brand-blue transition-colors cursor-pointer"
             onClick={() => fileInputRef.current?.click()}>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.xlsx,.xls,.csv"
            className="hidden"
          />
          {file ? (
            <div className="flex items-center justify-center gap-2">
              <span className="text-green-400">✓</span>
              <span className="text-sm text-text-primary">{file.name}</span>
            </div>
          ) : (
            <div>
              <span className="text-3xl">📄</span>
              <p className="text-sm text-text-muted mt-2">Click to upload PDF or Excel file</p>
              <p className="text-xs text-text-muted">Max 10MB</p>
            </div>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Additional Notes</label>
        <textarea
          name="notes"
          value={formData.devis.notes}
          onChange={handleChange}
          rows={2}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          placeholder="Any additional information..."
        />
      </div>
    </div>
  )

  const renderCommandeForm = () => (
    <div className="space-y-4">
      {/* Previous data from Devis */}
      {previousData && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-4">
          <p className="text-sm text-green-400 font-medium mb-2">💰 Reference: Devis #{previousData.id}</p>
          <p className="text-xs text-text-muted">Total: {previousData.totalPrice} {previousData.currency}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Order Number *</label>
          <input
            type="text"
            name="orderNumber"
            value={formData.commande.orderNumber}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            placeholder="ORD-2024-001"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Quantity *</label>
          <input
            type="number"
            name="quantity"
            value={formData.commande.quantity}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            placeholder="100"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Delivery Address *</label>
        <textarea
          name="deliveryAddress"
          value={formData.commande.deliveryAddress}
          onChange={handleChange}
          rows={2}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          placeholder="Full delivery address"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Expected Delivery Date</label>
        <input
          type="date"
          name="deliveryDate"
          value={formData.commande.deliveryDate}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Notes</label>
        <textarea
          name="notes"
          value={formData.commande.notes}
          onChange={handleChange}
          rows={2}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          placeholder="Special instructions..."
        />
      </div>
    </div>
  )

  const renderLivraisonForm = () => (
    <div className="space-y-4">
      {/* Previous data from Commande */}
      {previousData && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-4">
          <p className="text-sm text-yellow-400 font-medium mb-2">📦 Reference: Commande #{previousData.id}</p>
          <p className="text-xs text-text-muted">Order: {previousData.orderNumber} | Qty: {previousData.quantity}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Tracking Number *</label>
          <input
            type="text"
            name="trackingNumber"
            value={formData.livraison.trackingNumber}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            placeholder="TRK123456789"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Carrier *</label>
          <input
            type="text"
            name="carrier"
            value={formData.livraison.carrier}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            placeholder="DHL, FedEx, UPS..."
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Estimated Delivery Date *</label>
        <input
          type="date"
          name="estimatedDelivery"
          value={formData.livraison.estimatedDelivery}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Notes</label>
        <textarea
          name="notes"
          value={formData.livraison.notes}
          onChange={handleChange}
          rows={2}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          placeholder="Delivery instructions..."
        />
      </div>
    </div>
  )

  const renderFactureForm = () => (
    <div className="space-y-4">
      {/* Previous data from Livraison */}
      {previousData && (
        <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4 mb-4">
          <p className="text-sm text-purple-400 font-medium mb-2">🚚 Reference: Livraison #{previousData.id}</p>
          <p className="text-xs text-text-muted">Tracking: {previousData.trackingNumber}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Invoice Number *</label>
          <input
            type="text"
            name="invoiceNumber"
            value={formData.facture.invoiceNumber}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            placeholder="INV-2024-001"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Amount *</label>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.001"
              name="amount"
              value={formData.facture.amount}
              onChange={handleChange}
              className="flex-1 px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              placeholder="150.0"
              required
            />
            <select
              name="currency"
              value={formData.facture.currency}
              onChange={handleChange}
              className="px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            >
              <option value="ETH">ETH</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Due Date *</label>
        <input
          type="date"
          name="dueDate"
          value={formData.facture.dueDate}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Payment Terms</label>
        <input
          type="text"
          name="paymentTerms"
          value={formData.facture.paymentTerms}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          placeholder="Net 30, Due on receipt..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Notes</label>
        <textarea
          name="notes"
          value={formData.facture.notes}
          onChange={handleChange}
          rows={2}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          placeholder="Additional invoice details..."
        />
      </div>
    </div>
  )

  const renderPaiementForm = () => (
    <div className="space-y-4">
      {/* Previous data from Facture */}
      {previousData && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-4">
          <p className="text-sm text-green-400 font-medium mb-2">📄 Reference: Facture #{previousData.id}</p>
          <p className="text-xs text-text-muted">Invoice: {previousData.invoiceNumber} | Amount: {previousData.amount} {previousData.currency}</p>
        </div>
      )}

      <div className="bg-brand-blue/10 border border-brand-blue/30 rounded-lg p-4 mb-4">
        <p className="text-sm text-brand-blue font-medium mb-2">🔒 Secure Payment via Escrow</p>
        <p className="text-xs text-text-muted">Payment will be held in escrow until delivery is confirmed</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Amount *</label>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.001"
              name="amount"
              value={formData.paiement.amount}
              onChange={handleChange}
              className="flex-1 px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
              placeholder="150.0"
              required
            />
            <select
              name="currency"
              value={formData.paiement.currency}
              onChange={handleChange}
              className="px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            >
              <option value="ETH">ETH</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">Payment Date *</label>
          <input
            type="date"
            name="paymentDate"
            value={formData.paiement.paymentDate}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Transaction Hash</label>
        <input
          type="text"
          name="transactionHash"
          value={formData.paiement.transactionHash}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none font-mono text-sm"
          placeholder="0x..."
        />
        <p className="text-xs text-text-muted mt-1">Auto-filled after blockchain transaction</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-primary mb-1">Notes</label>
        <textarea
          name="notes"
          value={formData.paiement.notes}
          onChange={handleChange}
          rows={2}
          className="w-full px-3 py-2 bg-bg-tertiary border border-[#2d3039] rounded-lg text-text-primary focus:border-brand-blue focus:outline-none"
          placeholder="Payment reference or notes..."
        />
      </div>
    </div>
  )

  const renderForm = () => {
    switch (actionType) {
      case 'demande':
        return renderDemandeForm()
      case 'devis':
        return renderDevisForm()
      case 'commande':
        return renderCommandeForm()
      case 'livraison':
        return renderLivraisonForm()
      case 'facture':
        return renderFactureForm()
      case 'paiement':
        return renderPaiementForm()
      default:
        return null
    }
  }

  const getActionTitle = () => {
    const titles = {
      demande: '📋 Create Price Request (Demande)',
      devis: '💰 Send Quote (Devis)',
      commande: '📦 Create Order (Commande)',
      livraison: '🚚 Create Delivery Note (Livraison)',
      facture: '📄 Generate Invoice (Facture)',
      paiement: '💳 Confirm Payment (Paiement)'
    }
    return titles[actionType] || 'B2B Action'
  }

  const getActionColor = () => {
    const colors = {
      demande: 'bg-blue-500 hover:bg-blue-600',
      devis: 'bg-green-500 hover:bg-green-600',
      commande: 'bg-yellow-500 hover:bg-yellow-600',
      livraison: 'bg-orange-500 hover:bg-orange-600',
      facture: 'bg-purple-500 hover:bg-purple-600',
      paiement: 'bg-green-500 hover:bg-green-600'
    }
    return colors[actionType] || 'bg-brand-blue hover:bg-blue-600'
  }

  return (
    <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
      <h3 className="text-lg font-semibold text-text-primary mb-4">{getActionTitle()}</h3>
      
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {renderForm()}

        <div className="flex gap-3 mt-6">
          <button
            type="submit"
            disabled={loading}
            className={`flex-1 px-4 py-2 ${getActionColor()} text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Processing...
              </span>
            ) : (
              `Submit ${actionType.charAt(0).toUpperCase() + actionType.slice(1)}`
            )}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-bg-tertiary text-text-primary rounded-lg hover:bg-[#2d3039] transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
