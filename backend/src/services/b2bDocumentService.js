const fs = require('fs')
const path = require('path')

const DOCUMENTS_FILE = path.join(__dirname, '../../data/documents.json')

class DocumentService {
  constructor() {
    // In-memory storage for documents
    this.documents = new Map()
    this.documentCounter = 1
    
    // Load documents from file on startup
    this.loadFromFile()
  }
  
  // Load documents from file
  loadFromFile() {
    try {
      if (fs.existsSync(DOCUMENTS_FILE)) {
        const data = JSON.parse(fs.readFileSync(DOCUMENTS_FILE, 'utf8'))
        if (data.documents) {
          Object.entries(data.documents).forEach(([id, doc]) => {
            this.documents.set(id, doc)
          })
        }
        this.documentCounter = data.counter || 1
        console.log(`[DocService] Loaded ${this.documents.size} documents from file`)
      }
    } catch (error) {
      console.error('[DocService] Error loading documents from file:', error)
    }
  }
  
  // Save documents to file
  saveToFile() {
    try {
      const dataDir = path.dirname(DOCUMENTS_FILE)
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true })
      }
      
      const data = {
        counter: this.documentCounter,
        documents: Object.fromEntries(this.documents)
      }
      
      fs.writeFileSync(DOCUMENTS_FILE, JSON.stringify(data, null, 2))
      console.log(`[DocService] Saved ${this.documents.size} documents to file`)
    } catch (error) {
      console.error('[DocService] Error saving documents to file:', error)
    }
  }

  // Generate unique document ID
  generateDocumentId() {
    return `DOC_${this.documentCounter++}_${Date.now()}`
  }

  // Simple document creation for testing (without IPFS)
  async createDemandePrix(supplierAddress, demandeData, privateKey) {
    try {
      const documentId = this.generateDocumentId()
      const mockIpfsHash = `Qm${Math.random().toString(16).substr(2, 44)}`
      
      const document = {
        id: documentId,
        type: 'DEMANDE_PRIX',
        sender: demandeData.senderAddress,
        receiver: supplierAddress,
        data: demandeData,
        ipfsHash: mockIpfsHash,
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${mockIpfsHash}`,
        transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        status: 'ENVOYE',
        timestamp: new Date(),
        relatedDocId: null
      }
      
      this.documents.set(documentId, document)
      
      return {
        success: true,
        documentId,
        ipfsHash: mockIpfsHash,
        ipfsUrl: document.ipfsUrl,
        transactionHash: document.transactionHash
      }
    } catch (error) {
      console.error('Error creating demande:', error)
      throw error
    }
  }

  async createDevis(demandeId, devisData, privateKey) {
    try {
      const documentId = this.generateDocumentId()
      const mockIpfsHash = `Qm${Math.random().toString(16).substr(2, 44)}`
      
      // Get the original demande
      const demande = this.documents.get(demandeId)
      
      const document = {
        id: documentId,
        type: 'DEVIS',
        sender: devisData.senderAddress,
        receiver: demande?.sender || devisData.receiverAddress,
        data: devisData,
        ipfsHash: mockIpfsHash,
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${mockIpfsHash}`,
        transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        status: 'ENVOYE',
        timestamp: new Date(),
        relatedDocId: demandeId
      }
      
      this.documents.set(documentId, document)
      
      return {
        success: true,
        documentId,
        ipfsHash: mockIpfsHash,
        ipfsUrl: document.ipfsUrl,
        transactionHash: document.transactionHash
      }
    } catch (error) {
      console.error('Error creating devis:', error)
      throw error
    }
  }

  async createCommande(devisId, commandeData, privateKey) {
    try {
      const documentId = this.generateDocumentId()
      const mockIpfsHash = `Qm${Math.random().toString(16).substr(2, 44)}`
      
      // Get the original devis
      const devis = this.documents.get(devisId)
      
      const document = {
        id: documentId,
        type: 'COMMANDE',
        sender: commandeData.senderAddress,
        receiver: devis?.sender || commandeData.receiverAddress,
        data: commandeData,
        ipfsHash: mockIpfsHash,
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${mockIpfsHash}`,
        transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        status: 'ENVOYE',
        timestamp: new Date(),
        relatedDocId: devisId
      }
      
      this.documents.set(documentId, document)
      
      return {
        success: true,
        documentId,
        ipfsHash: mockIpfsHash,
        ipfsUrl: document.ipfsUrl,
        transactionHash: document.transactionHash
      }
    } catch (error) {
      console.error('Error creating commande:', error)
      throw error
    }
  }

  async createLivraison(commandeId, livraisonData, privateKey) {
    try {
      const documentId = this.generateDocumentId()
      const mockIpfsHash = `Qm${Math.random().toString(16).substr(2, 44)}`
      
      // Get the original commande
      const commande = this.documents.get(commandeId)
      
      const document = {
        id: documentId,
        type: 'LIVRAISON',
        sender: livraisonData.senderAddress,
        receiver: commande?.sender || livraisonData.receiverAddress,
        data: livraisonData,
        ipfsHash: mockIpfsHash,
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${mockIpfsHash}`,
        transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        status: 'ENVOYE',
        timestamp: new Date(),
        relatedDocId: commandeId
      }
      
      this.documents.set(documentId, document)
      
      return {
        success: true,
        documentId,
        ipfsHash: mockIpfsHash,
        ipfsUrl: document.ipfsUrl,
        transactionHash: document.transactionHash
      }
    } catch (error) {
      console.error('Error creating livraison:', error)
      throw error
    }
  }

  async createFacture(livraisonId, factureData, privateKey) {
    try {
      const documentId = this.generateDocumentId()
      const mockIpfsHash = `Qm${Math.random().toString(16).substr(2, 44)}`
      
      // Get the original livraison
      const livraison = this.documents.get(livraisonId)
      
      const document = {
        id: documentId,
        type: 'FACTURE',
        sender: factureData.senderAddress,
        receiver: livraison?.sender || factureData.receiverAddress,
        data: factureData,
        ipfsHash: mockIpfsHash,
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${mockIpfsHash}`,
        transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
        status: 'ENVOYE',
        timestamp: new Date(),
        relatedDocId: livraisonId
      }
      
      this.documents.set(documentId, document)
      
      return {
        success: true,
        documentId,
        ipfsHash: mockIpfsHash,
        ipfsUrl: document.ipfsUrl,
        transactionHash: document.transactionHash
      }
    } catch (error) {
      console.error('Error creating facture:', error)
      throw error
    }
  }

  async confirmPaiement(factureId, paiementData, privateKey) {
    try {
      const documentId = this.generateDocumentId()
      const mockIpfsHash = `Qm${Math.random().toString(16).substr(2, 44)}`
      
      // Get the original facture
      const facture = this.documents.get(factureId)
      
      const document = {
        id: documentId,
        type: 'PAIEMENT',
        sender: paiementData.senderAddress,
        receiver: facture?.sender || paiementData.receiverAddress,
        data: paiementData,
        ipfsHash: mockIpfsHash,
        ipfsUrl: `https://gateway.pinata.cloud/ipfs/${mockIpfsHash}`,
        transactionHash: paiementData.transactionHash || `0x${Math.random().toString(16).substr(2, 64)}`,
        status: 'COMPLETE',
        timestamp: new Date(),
        relatedDocId: factureId
      }
      
      this.documents.set(documentId, document)
      
      // Update facture status to PAID
      if (facture) {
        facture.status = 'PAYEE'
      }
      
      return {
        success: true,
        documentId,
        ipfsHash: mockIpfsHash,
        ipfsUrl: document.ipfsUrl,
        transactionHash: document.transactionHash
      }
    } catch (error) {
      console.error('Error confirming paiement:', error)
      throw error
    }
  }

  async getDocument(documentId) {
    const document = this.documents.get(documentId)
    if (!document) {
      throw new Error('Document not found')
    }
    return document
  }

  async getUserDocuments(userAddress) {
    // Return all documents where user is sender or receiver
    const userDocs = Array.from(this.documents.values()).filter(
      doc => doc.sender?.toLowerCase() === userAddress.toLowerCase() || 
             doc.receiver?.toLowerCase() === userAddress.toLowerCase()
    )
    
    // Sort by timestamp (newest first)
    return userDocs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  }

  async getConversationDocuments(address1, address2) {
    console.log('[DocService] Getting documents between:', address1, 'and', address2)
    console.log('[DocService] Total documents in memory:', this.documents.size)
    
    // Return all documents between these two addresses
    const conversationDocs = Array.from(this.documents.values()).filter(
      doc => (doc.sender?.toLowerCase() === address1.toLowerCase() && 
              doc.receiver?.toLowerCase() === address2.toLowerCase()) ||
             (doc.sender?.toLowerCase() === address2.toLowerCase() && 
              doc.receiver?.toLowerCase() === address1.toLowerCase())
    )
    
    console.log('[DocService] Found conversation documents:', conversationDocs.length)
    console.log('[DocService] Document types:', conversationDocs.map(d => ({ type: d.type, blockchainId: d.blockchainId })))
    
    // Sort by timestamp (oldest first for workflow order)
    return conversationDocs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
  }

  async saveDocument(document) {
    try {
      console.log('[DocService] Saving document:', {
        id: document.id,
        type: document.type,
        sender: document.sender,
        receiver: document.receiver,
        blockchainId: document.blockchainId
      })
      
      // Store document in memory
      this.documents.set(document.id, document)
      
      // Save to file for persistence
      this.saveToFile()
      
      console.log('[DocService] Document saved. Total documents:', this.documents.size)
      
      return {
        success: true,
        documentId: document.id
      }
    } catch (error) {
      console.error('Error saving document:', error)
      throw error
    }
  }

  async updateDocumentStatus(documentId, newStatus, privateKey) {
    const document = this.documents.get(documentId)
    if (!document) {
      throw new Error('Document not found')
    }
    
    document.status = newStatus
    document.timestamp = new Date() // Update timestamp
    
    return {
      success: true,
      transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`
    }
  }
}

module.exports = new DocumentService()
