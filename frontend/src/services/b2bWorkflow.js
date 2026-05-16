import { ethers } from 'ethers'
import api from '../utils/api'
import B2BWorkflowABI from '../contracts/B2BWorkflow.json'

// B2B Workflow contract configuration
const B2B_WORKFLOW_ADDRESS = B2BWorkflowABI.address

class B2BWorkflowService {
  constructor() {
    this.contract = null
    this.signer = null
  }

  // Initialize contract with signer
  async initialize(provider) {
    try {
      console.log('[B2BWorkflow] 🔄 Initializing contract...')
      console.log('[B2BWorkflow] Provider:', provider)
      console.log('[B2BWorkflow] Contract address:', B2B_WORKFLOW_ADDRESS)

      this.signer = await provider.getSigner()
      console.log('[B2BWorkflow] ✅ Got signer:', this.signer.address)

      this.contract = new ethers.Contract(B2B_WORKFLOW_ADDRESS, B2BWorkflowABI.abi, this.signer)
      console.log('[B2BWorkflow] ✅ Contract initialized:', this.contract.address)

      return true
    } catch (error) {
      console.error('[B2BWorkflow] ❌ Failed to initialize contract:', error)
      return false
    }
  }

  // Upload document data to IPFS
  async uploadToIPFS(data, name) {
    try {
      const response = await api.post('/ipfs/upload-json', {
        data,
        name
      })
      return response.data.ipfsHash
    } catch (error) {
      console.error('[B2BWorkflow] Failed to upload to IPFS:', error)
      throw error
    }
  }

  // Create DEMANDE (Price Request)
  async createDemande(supplierAddress, documentData) {
    try {
      console.log('[B2BWorkflow] Creating DEMANDE for supplier:', supplierAddress)
      
      // Upload document data to IPFS
      const ipfsHash = await this.uploadToIPFS(documentData, `demande_${Date.now()}`)
      console.log('[B2BWorkflow] IPFS hash:', ipfsHash)

      // Get current document counter before transaction
      const counterBefore = await this.contract.documentCounter()
      console.log('[B2BWorkflow] Document counter before:', counterBefore.toString())

      // Call smart contract
      const tx = await this.contract.createDemandePrix(supplierAddress, ipfsHash)
      const receipt = await tx.wait()
      console.log('[B2BWorkflow] Transaction confirmed, hash:', tx.hash)

      // Get document counter after transaction
      const counterAfter = await this.contract.documentCounter()
      console.log('[B2BWorkflow] Document counter after:', counterAfter.toString())

      // The new document ID is the counter after the transaction
      const docId = counterAfter.toString()
      console.log('[B2BWorkflow] New document ID:', docId)

      return {
        docId: docId,
        ipfsHash,
        txHash: tx.hash
      }
    } catch (error) {
      console.error('[B2BWorkflow] Failed to create demande:', error)
      throw error
    }
  }

  // Create DEVIS (Quote)
  async createDevis(demandeId, documentData) {
    try {
      console.log('[B2BWorkflow] Creating DEVIS for demandeId:', demandeId)
      
      const ipfsHash = await this.uploadToIPFS(documentData, `devis_${Date.now()}`)
      console.log('[B2BWorkflow] IPFS hash:', ipfsHash)
      
      // Get current document counter before transaction
      const counterBefore = await this.contract.documentCounter()
      console.log('[B2BWorkflow] Document counter before:', counterBefore.toString())
      
      const tx = await this.contract.createDevis(demandeId, ipfsHash)
      const receipt = await tx.wait()
      console.log('[B2BWorkflow] Transaction confirmed, hash:', tx.hash)
      
      // Get document counter after transaction
      const counterAfter = await this.contract.documentCounter()
      console.log('[B2BWorkflow] Document counter after:', counterAfter.toString())
      
      // The new document ID is the counter after the transaction
      const docId = counterAfter.toString()
      console.log('[B2BWorkflow] New document ID:', docId)

      return {
        docId: docId,
        ipfsHash,
        txHash: tx.hash
      }
    } catch (error) {
      console.error('[B2BWorkflow] Failed to create devis:', error)
      throw error
    }
  }

  // Create COMMANDE (Purchase Order)
  async createCommande(devisId, documentData) {
    try {
      console.log('[B2BWorkflow] Creating COMMANDE for devisId:', devisId)
      
      const ipfsHash = await this.uploadToIPFS(documentData, `commande_${Date.now()}`)
      const counterBefore = await this.contract.documentCounter()
      
      const tx = await this.contract.createCommande(devisId, ipfsHash)
      await tx.wait()
      
      const counterAfter = await this.contract.documentCounter()
      const docId = counterAfter.toString()
      console.log('[B2BWorkflow] New COMMANDE ID:', docId)

      return {
        docId: docId,
        ipfsHash,
        txHash: tx.hash
      }
    } catch (error) {
      console.error('[B2BWorkflow] Failed to create commande:', error)
      throw error
    }
  }

  // Create LIVRAISON (Delivery Note)
  async createLivraison(commandeId, documentData) {
    try {
      console.log('[B2BWorkflow] Creating LIVRAISON for commandeId:', commandeId)
      
      const ipfsHash = await this.uploadToIPFS(documentData, `livraison_${Date.now()}`)
      const counterBefore = await this.contract.documentCounter()
      
      const tx = await this.contract.createLivraison(commandeId, ipfsHash)
      await tx.wait()
      
      const counterAfter = await this.contract.documentCounter()
      const docId = counterAfter.toString()
      console.log('[B2BWorkflow] New LIVRAISON ID:', docId)

      return {
        docId: docId,
        ipfsHash,
        txHash: tx.hash
      }
    } catch (error) {
      console.error('[B2BWorkflow] Failed to create livraison:', error)
      throw error
    }
  }

  // Create FACTURE (Invoice)
  async createFacture(livraisonId, documentData) {
    try {
      console.log('[B2BWorkflow] Creating FACTURE for livraisonId:', livraisonId)
      
      const ipfsHash = await this.uploadToIPFS(documentData, `facture_${Date.now()}`)
      const counterBefore = await this.contract.documentCounter()
      
      const tx = await this.contract.createFacture(livraisonId, ipfsHash)
      await tx.wait()
      
      const counterAfter = await this.contract.documentCounter()
      const docId = counterAfter.toString()
      console.log('[B2BWorkflow] New FACTURE ID:', docId)

      return {
        docId: docId,
        ipfsHash,
        txHash: tx.hash
      }
    } catch (error) {
      console.error('[B2BWorkflow] Failed to create facture:', error)
      throw error
    }
  }

  // Create PAIEMENT (Payment Confirmation)
  async createPaiement(factureId, documentData) {
    try {
      console.log('[B2BWorkflow] Creating PAIEMENT for factureId:', factureId)
      
      const ipfsHash = await this.uploadToIPFS(documentData, `paiement_${Date.now()}`)
      const counterBefore = await this.contract.documentCounter()
      
      const tx = await this.contract.confirmPaiement(factureId, ipfsHash)
      await tx.wait()
      
      const counterAfter = await this.contract.documentCounter()
      const docId = counterAfter.toString()
      console.log('[B2BWorkflow] New PAIEMENT ID:', docId)

      return {
        docId: docId,
        ipfsHash,
        txHash: tx.hash
      }
    } catch (error) {
      console.error('[B2BWorkflow] Failed to create paiement:', error)
      throw error
    }
  }

  // Get document data from smart contract
  async getDocument(docId) {
    try {
      const doc = await this.contract.documents(docId)
      return {
        id: doc.id.toString(),
        sender: doc.sender,
        receiver: doc.receiver,
        docType: doc.docType,
        ipfsHash: doc.ipfsHash,
        status: doc.status,
        timestamp: doc.timestamp.toString(),
        relatedDocId: doc.relatedDocId.toString()
      }
    } catch (error) {
      console.error('[B2BWorkflow] Failed to get document:', error)
      throw error
    }
  }

  // Get IPFS data
  async getIPFSData(ipfsHash) {
    try {
      const response = await fetch(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`)
      const data = await response.json()
      return data
    } catch (error) {
      console.error('[B2BWorkflow] Failed to get IPFS data:', error)
      throw error
    }
  }

  // Get full document data (smart contract + IPFS)
  async getFullDocumentData(docId) {
    try {
      const document = await this.getDocument(docId)
      const ipfsData = await this.getIPFSData(document.ipfsHash)
      return {
        ...document,
        data: ipfsData
      }
    } catch (error) {
      console.error('[B2BWorkflow] Failed to get full document data:', error)
      throw error
    }
  }

  // Get transaction details
  async getTransaction(transactionId) {
    try {
      const tx = await this.contract.transactions(transactionId)
      return {
        id: tx.id.toString(),
        client: tx.client,
        supplier: tx.supplier,
        demandeId: tx.demandeId.toString(),
        devisId: tx.devisId.toString(),
        commandeId: tx.commandeId.toString(),
        livraisonId: tx.livraisonId.toString(),
        factureId: tx.factureId.toString(),
        paiementId: tx.paiementId.toString(),
        overallStatus: tx.overallStatus,
        createdAt: tx.createdAt.toString()
      }
    } catch (error) {
      console.error('[B2BWorkflow] Failed to get transaction:', error)
      throw error
    }
  }
}

export default new B2BWorkflowService()
