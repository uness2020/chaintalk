const express = require('express')
const { body } = require('express-validator')
const validate = require('../middleware/validate')
const documentService = require('../services/b2bDocumentService')
const auth = require('../middleware/auth')
const router = express.Router()

// Public routes (no auth required for viewing)
router.get('/workflow/:conversationId', async (req, res, next) => {
  try {
    const { conversationId } = req.params
    console.log('[B2B] Loading workflow for conversation:', conversationId)
    
    // Conversation ID format: conv_address1_address2 (sorted)
    // Remove 'conv_' prefix and split
    const idWithoutPrefix = conversationId.replace('conv_', '')
    const [address1, address2] = idWithoutPrefix.split('_')
    
    console.log('[B2B] Parsed addresses:', { address1, address2 })
    
    if (!address1 || !address2) {
      return res.status(400).json({ error: 'Invalid conversation ID' })
    }
    
    const documents = await documentService.getConversationDocuments(address1, address2)
    
    console.log('[B2B] Found documents:', documents?.length || 0)
    
    res.json({
      success: true,
      documents: documents || []
    })
  } catch (error) {
    console.error('[B2B] Error fetching workflow:', error)
    res.json({
      success: true,
      documents: []
    })
  }
})

// Protected routes (auth required)
router.use(auth)

// POST /api/b2b/document - Save a new document
router.post('/document', async (req, res, next) => {
  try {
    const { type, sender, receiver, data, conversationId, blockchainId, txHash } = req.body
    
    console.log('[B2B] Saving document:', { type, sender, receiver, blockchainId, txHash })
    
    if (!type || !sender || !receiver) {
      return res.status(400).json({ error: 'Missing required fields' })
    }
    
    // Normalize the type to lowercase for consistency
    const normalizedType = type.toLowerCase()
    
    const document = {
      id: `DOC_${Date.now()}_${Math.random().toString(16).substr(2, 8)}`,
      type: normalizedType,
      sender,
      receiver,
      data,
      conversationId,
      status: 'completed',
      timestamp: new Date(),
      txHash: txHash || null,
      blockchainId: blockchainId || null // Store the blockchain document ID
    }
    
    const result = await documentService.saveDocument(document)
    
    console.log('[B2B] Document saved:', document.id, 'type:', document.type, 'blockchainId:', document.blockchainId)
    
    res.json({
      success: true,
      documentId: document.id,
      blockchainId: document.blockchainId
    })
  } catch (error) {
    console.error('[B2B] Error saving document:', error)
    next(error)
  }
})
// GET /api/b2b/documents - Get user documents
router.get('/documents', async (req, res, next) => {
  try {
    const { address } = req.query
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' })
    }
    
    const documents = await documentService.getUserDocuments(address)
    
    res.json({
      success: true,
      documents
    })
  } catch (error) {
    next(error)
  }
})

// POST /api/b2b/demande - Create price request
router.post('/demande',
  body('supplierAddress').notEmpty().isEthereumAddress(),
  body('title').notEmpty(),
  body('description').notEmpty(),
  body('products').isArray(),
  validate,
  async (req, res, next) => {
    try {
      const { supplierAddress, title, description, products } = req.body
      const userAddress = req.user?.address || req.body.senderAddress
      
      if (!userAddress) {
        return res.status(401).json({ error: 'User address required' })
      }

      const demandeData = {
        senderAddress: userAddress,
        supplierAddress,
        title,
        description,
        products,
        createdAt: new Date().toISOString(),
        status: 'ENVOYE'
      }

      const result = await documentService.createDemandePrix(supplierAddress, demandeData, req.body.privateKey)
      res.json({
        success: true,
        ...result
      })
    } catch (error) {
      next(error)
    }
  }
)

// GET /api/b2b/document/:id - Get specific document
router.get('/document/:id', async (req, res, next) => {
  try {
    const { id } = req.params
    
    const document = await documentService.getDocument(id)
    
    res.json({
      success: true,
      document
    })
  } catch (error) {
    next(error)
  }
})

// POST /api/b2b/devis - Create quote
router.post('/devis',
  body('demandeId').isNumeric(),
  body('title').notEmpty(),
  body('description').notEmpty(),
  body('price').isNumeric(),
  body('validityDays').isNumeric(),
  body('privateKey').notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const { demandeId, title, description, price, validityDays } = req.body
      const userAddress = req.user?.address || req.body.senderAddress
      
      if (!userAddress) {
        return res.status(401).json({ error: 'User address required' })
      }
      
      const devisData = {
        senderAddress: userAddress,
        type: 'DEVIS',
        title,
        description,
        price: parseFloat(price),
        validityDays: parseInt(validityDays),
        validUntil: new Date(Date.now() + (validityDays * 24 * 60 * 60 * 1000)).toISOString(),
        createdAt: new Date().toISOString(),
        status: 'ENVOYE'
      }
      
      const result = await documentService.createDevis(demandeId, devisData, req.body.privateKey)
      
      res.json({
        success: true,
        ...result
      })
    } catch (error) {
      next(error)
    }
  }
)

// POST /api/b2b/commande - Create purchase order
router.post('/commande',
  body('devisId').isNumeric(),
  body('title').notEmpty(),
  body('deliveryAddress').notEmpty(),
  body('expectedDeliveryDate').isISO8601(),
  body('privateKey').notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const { devisId, title, deliveryAddress, expectedDeliveryDate, privateKey } = req.body
      
      const commandeData = {
        type: 'COMMANDE',
        title,
        deliveryAddress,
        expectedDeliveryDate,
        createdAt: new Date().toISOString(),
        status: 'ENVOYE'
      }
      
      const result = await documentService.createCommande(devisId, commandeData, privateKey)
      
      res.json({
        success: true,
        ...result
      })
    } catch (error) {
      next(error)
    }
  }
)

// POST /api/b2b/livraison - Create delivery note
router.post('/livraison',
  body('commandeId').isNumeric(),
  body('title').notEmpty(),
  body('deliveryDate').isISO8601(),
  body('trackingNumber').optional(),
  body('notes').optional(),
  body('privateKey').notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const { commandeId, title, deliveryDate, trackingNumber, notes, privateKey } = req.body
      
      const livraisonData = {
        type: 'LIVRAISON',
        title,
        deliveryDate,
        trackingNumber,
        notes,
        createdAt: new Date().toISOString(),
        status: 'ENVOYE'
      }
      
      const result = await documentService.createLivraison(commandeId, livraisonData, privateKey)
      
      res.json({
        success: true,
        ...result
      })
    } catch (error) {
      next(error)
    }
  }
)

// POST /api/b2b/facture - Create invoice
router.post('/facture',
  body('livraisonId').isNumeric(),
  body('title').notEmpty(),
  body('amount').isNumeric(),
  body('dueDate').isISO8601(),
  body('paymentTerms').notEmpty(),
  body('privateKey').notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const { livraisonId, title, amount, dueDate, paymentTerms, privateKey } = req.body
      
      const factureData = {
        type: 'FACTURE',
        title,
        amount: parseFloat(amount),
        dueDate,
        paymentTerms,
        createdAt: new Date().toISOString(),
        status: 'ENVOYE'
      }
      
      const result = await documentService.createFacture(livraisonId, factureData, privateKey)
      
      res.json({
        success: true,
        ...result
      })
    } catch (error) {
      next(error)
    }
  }
)

// POST /api/b2b/paiement - Confirm payment
router.post('/paiement',
  body('factureId').isNumeric(),
  body('transactionHash').notEmpty(),
  body('amount').isNumeric(),
  body('currency').notEmpty(),
  body('paymentDate').isISO8601(),
  body('privateKey').notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const { factureId, transactionHash, amount, currency, paymentDate, privateKey } = req.body
      
      const paiementData = {
        type: 'PAIEMENT',
        transactionHash,
        amount: parseFloat(amount),
        currency,
        paymentDate,
        createdAt: new Date().toISOString(),
        status: 'COMPLETE'
      }
      
      const result = await documentService.confirmPaiement(factureId, paiementData, privateKey)
      
      res.json({
        success: true,
        ...result
      })
    } catch (error) {
      next(error)
    }
  }
)

// PUT /api/b2b/document/:id/status - Update document status
router.put('/document/:id/status',
  body('status').isIn(['EN_ATTENTE', 'ENVOYE', 'RECU', 'ACCEPTE', 'REFUSE', 'COMPLETE']),
  body('privateKey').notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const { id } = req.params
      const { status, privateKey } = req.body
      
      const result = await documentService.updateDocumentStatus(id, status, privateKey)
      
      res.json({
        success: true,
        ...result
      })
    } catch (error) {
      next(error)
    }
  }
)

module.exports = router
