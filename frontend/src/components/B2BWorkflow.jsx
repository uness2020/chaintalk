import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useWallet } from '../context/WalletContext.jsx'
import api from '../utils/api.js'

const B2BWorkflow = () => {
  const { user } = useAuth()
  const { account } = useWallet()
  const [activeTab, setActiveTab] = useState('documents')
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState(null)

  // Form states
  const [formData, setFormData] = useState({
    supplierAddress: '',
    title: '',
    description: '',
    products: [{ name: '', quantity: 1, unit: 'pcs' }],
    price: '',
    validityDays: 30,
    deliveryAddress: '',
    expectedDeliveryDate: '',
    trackingNumber: '',
    notes: '',
    amount: '',
    dueDate: '',
    paymentTerms: 'NET 30',
    transactionHash: '',
    currency: 'ETH'
  })

  useEffect(() => {
    if (user?.address) {
      loadDocuments()
    }
  }, [user])

  const loadDocuments = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/b2b/documents?address=${user.address}`)
      setDocuments(response.data.documents || [])
    } catch (error) {
      console.error('Error loading documents:', error)
    } finally {
      setLoading(false)
    }
  }

  const createDocument = async (type) => {
    try {
      setLoading(true)
      
      // Get private key from MetaMask (for demo - in production, this should be handled more securely)
      const privateKey = prompt('Enter your private key (for demo purposes):')
      if (!privateKey) return

      let endpoint = `/b2b/${type}`
      let payload = { 
        ...formData, 
        privateKey,
        senderAddress: user?.address || account 
      }

      if (type === 'demande') {
        payload.products = formData.products.filter(p => p.name)
      } else if (type === 'devis') {
        payload.demandeId = selectedDocument?.id
      } else if (type === 'commande') {
        payload.devisId = selectedDocument?.id
      } else if (type === 'livraison') {
        payload.commandeId = selectedDocument?.id
      } else if (type === 'facture') {
        payload.livraisonId = selectedDocument?.id
      } else if (type === 'paiement') {
        payload.factureId = selectedDocument?.id
      }

      const response = await api.post(endpoint, payload)
      
      if (response.data.success) {
        setShowCreateModal(false)
        loadDocuments()
        alert(`${type.toUpperCase()} created successfully!`)
      }
    } catch (error) {
      console.error('Error creating document:', error)
      alert('Error creating document. Check console for details.')
    } finally {
      setLoading(false)
    }
  }

  const updateDocumentStatus = async (docId, newStatus) => {
    try {
      const privateKey = prompt('Enter your private key (for demo purposes):')
      if (!privateKey) return

      await api.put(`/b2b/document/${docId}/status`, { status: newStatus, privateKey })
      loadDocuments()
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const addProduct = () => {
    setFormData({
      ...formData,
      products: [...formData.products, { name: '', quantity: 1, unit: 'pcs' }]
    })
  }

  const updateProduct = (index, field, value) => {
    const newProducts = [...formData.products]
    newProducts[index][field] = value
    setFormData({ ...formData, products: newProducts })
  }

  const getDocumentTypeLabel = (type) => {
    const labels = {
      DEMANDE_PRIX: 'Demande de Prix',
      DEVIS: 'Devis',
      COMMANDE: 'Commande',
      LIVRAISON: 'Livraison',
      FACTURE: 'Facture',
      PAIEMENT: 'Paiement'
    }
    return labels[type] || type
  }

  const getStatusColor = (status) => {
    const colors = {
      EN_ATTENTE: 'text-yellow-400',
      ENVOYE: 'text-blue-400',
      RECU: 'text-green-400',
      ACCEPTE: 'text-green-500',
      REFUSE: 'text-red-400',
      COMPLETE: 'text-green-600'
    }
    return colors[status] || 'text-gray-400'
  }

  const renderCreateModal = () => {
    if (!showCreateModal) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-bg-secondary rounded-xl p-8 max-w-6xl w-full max-h-[95vh] overflow-y-auto">
          <h3 className="text-xl font-semibold text-text-primary mb-4">
            Create {showCreateModal.charAt(0).toUpperCase() + showCreateModal.slice(1)}
          </h3>
          
          {showCreateModal === 'demande' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Supplier Address</label>
                <input
                  type="text"
                  className="input w-full"
                  value={formData.supplierAddress}
                  onChange={(e) => setFormData({ ...formData, supplierAddress: e.target.value })}
                  placeholder="0x..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Title</label>
                <input
                  type="text"
                  className="input w-full"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Price request for..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                <textarea
                  className="input w-full"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what you need..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Products</label>
                {formData.products.map((product, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      className="input flex-1"
                      placeholder="Product name"
                      value={product.name}
                      onChange={(e) => updateProduct(index, 'name', e.target.value)}
                    />
                    <input
                      type="number"
                      className="input w-20"
                      placeholder="Qty"
                      value={product.quantity}
                      onChange={(e) => updateProduct(index, 'quantity', parseInt(e.target.value))}
                    />
                    <input
                      type="text"
                      className="input w-16"
                      placeholder="Unit"
                      value={product.unit}
                      onChange={(e) => updateProduct(index, 'unit', e.target.value)}
                    />
                  </div>
                ))}
                <button type="button" onClick={addProduct} className="text-sm text-blue-400 hover:text-blue-300">
                  + Add Product
                </button>
              </div>
            </div>
          )}

          {showCreateModal === 'devis' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Title</label>
                <input
                  type="text"
                  className="input w-full"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Quote for..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                <textarea
                  className="input w-full"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Price (ETH)</label>
                <input
                  type="number"
                  step="0.001"
                  className="input w-full"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Validity Days</label>
                <input
                  type="number"
                  className="input w-full"
                  value={formData.validityDays}
                  onChange={(e) => setFormData({ ...formData, validityDays: parseInt(e.target.value) })}
                />
              </div>
            </div>
          )}

          {showCreateModal === 'commande' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Title</label>
                <input
                  type="text"
                  className="input w-full"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Purchase Order..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Delivery Address</label>
                <input
                  type="text"
                  className="input w-full"
                  value={formData.deliveryAddress}
                  onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                  placeholder="Full delivery address"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Expected Delivery Date</label>
                <input
                  type="date"
                  className="input w-full"
                  value={formData.expectedDeliveryDate}
                  onChange={(e) => setFormData({ ...formData, expectedDeliveryDate: e.target.value })}
                />
              </div>
            </div>
          )}

          {showCreateModal === 'livraison' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Title</label>
                <input
                  type="text"
                  className="input w-full"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Delivery Note..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Delivery Date</label>
                <input
                  type="date"
                  className="input w-full"
                  value={formData.deliveryDate}
                  onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Tracking Number</label>
                <input
                  type="text"
                  className="input w-full"
                  value={formData.trackingNumber}
                  onChange={(e) => setFormData({ ...formData, trackingNumber: e.target.value })}
                  placeholder="Optional tracking number"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Notes</label>
                <textarea
                  className="input w-full"
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Delivery notes..."
                />
              </div>
            </div>
          )}

          {showCreateModal === 'facture' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Title</label>
                <input
                  type="text"
                  className="input w-full"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Invoice..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Amount (ETH)</label>
                <input
                  type="number"
                  step="0.001"
                  className="input w-full"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Due Date</label>
                <input
                  type="date"
                  className="input w-full"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Payment Terms</label>
                <input
                  type="text"
                  className="input w-full"
                  value={formData.paymentTerms}
                  onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                  placeholder="NET 30, NET 15, etc."
                />
              </div>
            </div>
          )}

          {showCreateModal === 'paiement' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Transaction Hash</label>
                <input
                  type="text"
                  className="input w-full"
                  value={formData.transactionHash}
                  onChange={(e) => setFormData({ ...formData, transactionHash: e.target.value })}
                  placeholder="0x..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Amount (ETH)</label>
                <input
                  type="number"
                  step="0.001"
                  className="input w-full"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Currency</label>
                <select
                  className="input w-full"
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                >
                  <option value="ETH">ETH</option>
                  <option value="USDC">USDC</option>
                  <option value="USDT">USDT</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">Payment Date</label>
                <input
                  type="date"
                  className="input w-full"
                  value={formData.paymentDate}
                  onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setShowCreateModal(false)}
              className="px-4 py-2 text-text-secondary hover:text-text-primary"
            >
              Cancel
            </button>
            <button
              onClick={() => createDocument(showCreateModal)}
              disabled={loading}
              className="btn-primary px-4 py-2"
            >
              {loading ? 'Creating...' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-bg-primary">
      {/* Header */}
      <div className="border-b border-border-primary bg-bg-secondary px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-text-primary">B2B Workflow</h1>
          <div className="flex gap-2">
            {['demande', 'devis', 'commande', 'livraison', 'facture', 'paiement'].map((type) => (
              <button
                key={type}
                onClick={() => setShowCreateModal(type)}
                className="btn-primary px-3 py-1 text-sm"
              >
                + {getDocumentTypeLabel(type.toUpperCase().replace('_', ' '))}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border-primary bg-bg-secondary">
        {['documents', 'transactions'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-brand-blue text-blue-400'
                : 'border-transparent text-text-muted hover:text-text-secondary'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {activeTab === 'documents' && (
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8 text-text-muted">Loading documents...</div>
            ) : documents.length === 0 ? (
              <div className="text-center py-8 text-text-muted">
                No documents found. Create your first document above.
              </div>
            ) : (
              documents.map((doc) => (
                <div key={doc.id} className="bg-bg-secondary rounded-lg p-4 border border-border-primary">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-sm font-medium text-text-primary">
                          {getDocumentTypeLabel(doc.type)}
                        </span>
                        <span className={`text-sm ${getStatusColor(doc.status)}`}>
                          {doc.status}
                        </span>
                        <span className="text-xs text-text-muted">
                          {new Date(doc.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <h3 className="font-medium text-text-primary mb-1">{doc.data?.title}</h3>
                      <p className="text-sm text-text-secondary mb-2">{doc.data?.description}</p>
                      
                      <div className="flex items-center gap-4 text-xs text-text-muted">
                        <span>From: {doc.sender?.slice(0, 6)}...{doc.sender?.slice(-4)}</span>
                        <span>To: {doc.receiver?.slice(0, 6)}...{doc.receiver?.slice(-4)}</span>
                        <a 
                          href={doc.ipfsUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300"
                        >
                          View on IPFS
                        </a>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <select
                        onChange={(e) => updateDocumentStatus(doc.id, e.target.value)}
                        className="text-xs bg-bg-primary border border-border-primary rounded px-2 py-1 text-text-secondary"
                        defaultValue=""
                      >
                        <option value="" disabled>Status</option>
                        <option value="EN_ATTENTE">En Attente</option>
                        <option value="ENVOYE">Envoyé</option>
                        <option value="RECU">Reçu</option>
                        <option value="ACCEPTE">Accepté</option>
                        <option value="REFUSE">Refusé</option>
                        <option value="COMPLETE">Complet</option>
                      </select>
                      
                      {doc.type === 'DEVIS' && (
                        <button
                          onClick={() => {
                            setSelectedDocument(doc)
                            setShowCreateModal('commande')
                          }}
                          className="text-xs btn-primary px-2 py-1"
                        >
                          Create Commande
                        </button>
                      )}
                      
                      {doc.type === 'COMMANDE' && (
                        <button
                          onClick={() => {
                            setSelectedDocument(doc)
                            setShowCreateModal('livraison')
                          }}
                          className="text-xs btn-primary px-2 py-1"
                        >
                          Create Livraison
                        </button>
                      )}
                      
                      {doc.type === 'LIVRAISON' && (
                        <button
                          onClick={() => {
                            setSelectedDocument(doc)
                            setShowCreateModal('facture')
                          }}
                          className="text-xs btn-primary px-2 py-1"
                        >
                          Create Facture
                        </button>
                      )}
                      
                      {doc.type === 'FACTURE' && (
                        <button
                          onClick={() => {
                            setSelectedDocument(doc)
                            setShowCreateModal('paiement')
                          }}
                          className="text-xs btn-primary px-2 py-1"
                        >
                          Confirm Payment
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {renderCreateModal()}
    </div>
  )
}

export default B2BWorkflow
