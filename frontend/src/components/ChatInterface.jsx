import React, { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import api from '../utils/api'
import b2bWorkflowService from '../services/b2bWorkflow'
import escrowService from '../services/escrowService'
import { useAuth } from '../context/AuthContext.jsx'
import { useWallet } from '../context/WalletContext.jsx'
import { useSocket } from '../context/SocketContext.jsx'
import B2BActionForm from './B2BActionForm'
import B2BWorkflowTracker from './B2BWorkflowTracker'

const ChatInterface = () => {
  const { user } = useAuth()
  const { account, formatAddress, provider } = useWallet()
  const { socket, connected, emit, on } = useSocket()
  const [activeTab, setActiveTab] = useState('chat')
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [onlineUsers, setOnlineUsers] = useState([])
  const [showB2BActions, setShowB2BActions] = useState(false)
  const [b2bStep, setB2bStep] = useState('')
  const [showAddUser, setShowAddUser] = useState(false)
  const [newUserAddress, setNewUserAddress] = useState('')
  const [conversations, setConversations] = useState([])
  const [partnerProducts, setPartnerProducts] = useState([])
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [workflowDocuments, setWorkflowDocuments] = useState([])
  const [previousDocument, setPreviousDocument] = useState(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (!socket || !user) return

    // Listen for new messages
    const unsubscribeNewMessage = on('message:new', (message) => {
      console.log('[Chat] Received message:', message)
      const expectedConversationId = getConversationId(selectedUser?.address)
      console.log('[Chat] Expected conversation ID:', expectedConversationId)
      console.log('[Chat] Message conversation ID:', message.conversationId)
      console.log('[Chat] Message sender:', message.senderAddress)
      console.log('[Chat] My address:', account)
      
      // Only add message if it's from another user (to prevent duplicates)
      const isFromOtherUser = message.senderAddress?.toLowerCase() !== account?.toLowerCase()
      
      if (selectedUser && message.conversationId === expectedConversationId && isFromOtherUser) {
        console.log('[Chat] Message matches conversation and from other user - adding to chat')
        setMessages(prev => [...prev, message])
      } else if (selectedUser && message.conversationId === expectedConversationId && !isFromOtherUser) {
        console.log('[Chat] Message is from self - not adding to prevent duplicate')
      } else {
        console.log('[Chat] Message does not match current conversation')
      }
    })

    // Listen for online users list
    const unsubscribeOnlineUsers = on('users:online', (users) => {
      setOnlineUsers(users)
    })

    // Listen for user coming online
    const unsubscribeUserOnline = on('user:online', (onlineUser) => {
      setOnlineUsers(prev => {
        const filtered = prev.filter(u => u.address !== onlineUser.address)
        return [...filtered, onlineUser]
      })
    })

    // Listen for user going offline
    const unsubscribeUserOffline = on('user:offline', (offlineUser) => {
      setOnlineUsers(prev => 
        prev.map(u => 
          u.address === offlineUser.address 
            ? { ...u, status: 'offline', lastSeen: new Date() }
            : u
        )
      )
    })

    // Listen for user added to contacts
    const unsubscribeUserAdded = on('user:added', (addedUser) => {
      setOnlineUsers(prev => {
        if (!prev.some(u => u.address === addedUser.address)) {
          return [...prev, addedUser]
        }
        return prev
      })
    })

    // Load initial online users
    emit('users:get')

    return () => {
      unsubscribeNewMessage()
      unsubscribeOnlineUsers()
      unsubscribeUserOnline()
      unsubscribeUserOffline()
      unsubscribeUserAdded()
    }
  }, [socket, user, selectedUser, on, emit])

  useEffect(() => {
    // Initialize B2B workflow service when wallet is connected
    if (provider) {
      b2bWorkflowService.initialize(provider)
        .then(success => {
          if (success) {
            console.log('[Chat] B2B workflow service initialized')
          }
        })
        .catch(err => console.error('[Chat] Failed to initialize B2B workflow:', err))
    }
  }, [provider])

  useEffect(() => {
    // Load chat history and join conversation room when user is selected
    if (selectedUser && socket) {
      console.log('[Chat] Selected user changed, loading data for:', selectedUser.address)
      loadChatHistory()
      loadWorkflowDocuments()
      const conversationId = getConversationId(selectedUser.address)
      emit('join:conversation', conversationId)
      console.log(`[Chat] Joined conversation room: ${conversationId}`)
    }
  }, [selectedUser, socket, emit])
  
  const loadWorkflowDocuments = async () => {
    if (!selectedUser) {
      console.log('[Chat] loadWorkflowDocuments: No selectedUser, skipping')
      return
    }
    try {
      const conversationId = getConversationId(selectedUser.address)
      console.log('[Chat] loadWorkflowDocuments: Fetching for conversation:', conversationId)
      console.log('[Chat] loadWorkflowDocuments: API URL will be:', `/b2b/workflow/${conversationId}`)
      
      const response = await api.get(`/b2b/workflow/${conversationId}`)
      
      console.log('[Chat] Workflow API response:', response.data)
      console.log('[Chat] Documents found:', response.data.documents?.length || 0)
      console.log('[Chat] Documents:', response.data.documents)
      
      if (response.data.success && response.data.documents) {
        setWorkflowDocuments(response.data.documents)
        console.log('[Chat] Workflow documents set successfully')
      } else {
        console.log('[Chat] No documents in response or failed')
        setWorkflowDocuments([])
      }
    } catch (error) {
      console.error('[Chat] Error loading workflow documents:', error)
      console.error('[Chat] Error details:', error.response?.data)
      setWorkflowDocuments([])
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleStartNewPurchase = () => {
    setWorkflowDocuments([])
    setB2bStep('demande')
    setShowB2BActions(true)
    setRefreshTrigger(prev => prev + 1)
    if (selectedUser?.address) {
      loadPartnerProducts(selectedUser.address)
    }
  }

  const getConversationId = (userAddress) => {
    // Create a consistent conversation ID from two addresses
    const addresses = [account.toLowerCase(), userAddress.toLowerCase()].sort()
    return `conv_${addresses[0]}_${addresses[1]}`
  }

  const loadChatHistory = async () => {
    if (!selectedUser || !socket) return
    try {
      const conversationId = getConversationId(selectedUser.address)
      console.log(`[Chat] Loading history for conversation: ${conversationId}`)
      
      // Request conversation history from IPFS
      emit('conversation:history', conversationId)
      
      // Listen for history response
      const unsubscribeHistory = on('conversation:history', (data) => {
        if (data.conversationId === conversationId) {
          if (data.error) {
            console.error('[Chat] Error loading history:', data.error)
            setMessages([])
          } else {
            console.log(`[Chat] Loaded ${data.messages.length} messages from IPFS`)
            setMessages(data.messages || [])
          }
          unsubscribeHistory()
        }
      })
      
    } catch (error) {
      console.error('Error loading chat history:', error)
      setMessages([])
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUser || !socket) return

    // Prevent self-messaging
    if (selectedUser.address.toLowerCase() === account.toLowerCase()) {
      console.warn('[Chat] Cannot send message to yourself')
      return
    }

    const conversationId = getConversationId(selectedUser.address)
    
    // Ensure we're in the conversation room first
    emit('join:conversation', conversationId)
    
    const messageData = {
      conversationId,
      type: 'text',
      content: newMessage,
      metadata: {
        sender: account,
        receiver: selectedUser.address
      }
    }

    // Add message locally for immediate feedback
    const localMessage = {
      id: Date.now().toString(),
      conversationId,
      senderId: account,
      senderAddress: account,
      type: 'text',
      content: newMessage,
      metadata: messageData.metadata,
      timestamp: new Date(),
      isLocal: true
    }
    
    setMessages(prev => [...prev, localMessage])
    setNewMessage('')

    try {
      // Send via Socket.io - will be received by other users
      emit('message:send', messageData)
      
      console.log(`[Chat] Message sent to ${conversationId}:`, newMessage)
      console.log(`[Chat] From: ${account} To: ${selectedUser.address}`)
    } catch (error) {
      console.error('Error sending message:', error)
      // Remove the local message if sending failed
      setMessages(prev => prev.filter(msg => msg.id !== localMessage.id))
    }
  }

  const initiateB2BWorkflow = async (step) => {
    console.log('[Chat] Initiating B2B workflow:', step)
    console.log('[Chat] Selected user:', selectedUser)
    console.log('[Chat] Selected user address:', selectedUser?.address)
    
    setB2bStep(step)
    setShowB2BActions(true)
    
    // Load previous document for auto-fill (for steps after demande)
    if (step !== 'demande') {
      await loadPreviousDocument(step)
    }
    
    // Load partner products if this is a demande
    if (step === 'demande' && selectedUser?.address) {
      console.log('[Chat] Loading partner products for:', selectedUser.address)
      loadPartnerProducts(selectedUser.address)
    } else {
      console.log('[Chat] Skipping product load - step:', step, 'has address:', !!selectedUser?.address)
    }
    
    // Add system message to chat
    const systemMessage = {
      id: Date.now().toString(),
      sender: 'system',
      text: `Starting ${step.toUpperCase()} workflow...`,
      timestamp: new Date(),
      type: 'system'
    }
    setMessages([...messages, systemMessage])
  }

  const loadPreviousDocument = async (currentStep) => {
    try {
      // Get the previous step in the workflow
      const steps = ['demande', 'devis', 'commande', 'livraison', 'facture', 'paiement']
      const currentIndex = steps.indexOf(currentStep)
      
      if (currentIndex > 0) {
        const previousStep = steps[currentIndex - 1]
        
        // Find the most recent document of the previous type
        const previousDocs = workflowDocuments.filter(doc => 
          doc.type === previousStep && 
          (doc.sender.toLowerCase() === account?.toLowerCase() || 
           doc.receiver.toLowerCase() === account?.toLowerCase()) &&
          (doc.sender.toLowerCase() === selectedUser?.address?.toLowerCase() ||
           doc.receiver.toLowerCase() === selectedUser?.address?.toLowerCase())
        )
        
        if (previousDocs.length > 0) {
          // Get full document data from blockchain/IPFS
          const latestDoc = previousDocs[previousDocs.length - 1]
          const fullDoc = await b2bWorkflowService.getFullDocumentData(latestDoc.id)
          setPreviousDocument(fullDoc)
        }
      }
    } catch (error) {
      console.error('[Chat] Error loading previous document:', error)
    }
  }

  const addNewUser = () => {
    if (!newUserAddress.trim()) {
      alert('Please enter a wallet address')
      return
    }

    // Validate Ethereum address format
    if (!newUserAddress.startsWith('0x') || newUserAddress.length !== 42) {
      alert('Please enter a valid Ethereum address (0x...)')
      return
    }

    // Check if user already exists
    if (onlineUsers.some(user => user.address.toLowerCase() === newUserAddress.toLowerCase())) {
      alert('This user is already in your business list')
      return
    }

    // Don't add yourself
    if (newUserAddress.toLowerCase() === account?.toLowerCase()) {
      alert('You cannot add yourself')
      return
    }

    const newUser = {
      id: Date.now().toString(),
      address: newUserAddress,
      name: `Business ${formatAddress(newUserAddress)}`,
      status: 'offline',
      lastSeen: new Date()
    }

    // Add to local list
    setOnlineUsers(prev => [...prev, newUser])
    setSelectedUser(newUser)
    setNewUserAddress('')
    setShowAddUser(false)

    // Notify Socket.io about new user addition
    if (socket) {
      emit('user:add', newUser)
    }
  }

  const sendB2BDocument = async () => {
    if (!b2bStep || !selectedUser) return

    const documentData = {
      id: Date.now().toString(),
      conversationId: getConversationId(selectedUser.address),
      sender: account,
      receiver: selectedUser.address,
      type: 'b2b_document',
      step: b2bStep,
      timestamp: new Date(),
      status: 'pending',
      data: b2bStep === 'demande' && selectedProduct ? {
        productId: selectedProduct,
        product: partnerProducts.find(p => p.id === selectedProduct)
      } : {}
    }

    try {
      let result

      // Call appropriate blockchain function based on document type
      switch (b2bStep) {
        case 'demande':
          result = await b2bWorkflowService.createDemande(selectedUser.address, documentData)
          break
        case 'devis':
          // For now, skip blockchain for non-demande documents until we have the related doc ID
          result = null
          break
        case 'commande':
          result = null
          break
        case 'livraison':
          result = null
          break
        case 'facture':
          result = null
          break
        case 'paiement':
          result = null
          break
        default:
          result = null
      }

      // Broadcast the B2B document via socket to both sender and receiver
      emit('message:send', {
        conversationId: getConversationId(selectedUser.address),
        type: 'b2b_document',
        content: JSON.stringify({
          ...documentData,
          docId: result?.docId,
          ipfsHash: result?.ipfsHash,
          txHash: result?.txHash,
          blockchainVerified: !!result
        }),
        metadata: {
          documentType: b2bStep,
          sender: account,
          receiver: selectedUser.address,
          blockchainVerified: !!result
        }
      })

      setMessages([...messages, {
        ...documentData,
        docId: result?.docId,
        ipfsHash: result?.ipfsHash,
        txHash: result?.txHash,
        blockchainVerified: !!result
      }])
      setShowB2BActions(false)
      setB2bStep('')
      setPartnerProducts([])
      setSelectedProduct(null)

      console.log('B2B document sent:', documentData)
      if (result) {
        console.log('Blockchain transaction:', result)
      }
    } catch (error) {
      console.error('Error sending B2B document:', error)
      alert('Failed to send B2B document: ' + error.message)
    }
  }

  const loadPartnerProducts = async (partnerAddress) => {
    if (!partnerAddress) return

    setLoadingProducts(true)
    try {
      console.log('[Chat] Loading products for partner:', partnerAddress)
      const response = await fetch(`/api/products/company/${partnerAddress}`)
      const data = await response.json()
      
      console.log('[Chat] Partner products response:', data)

      if (data.success) {
        setPartnerProducts(data.products)
      } else {
        console.error('Error loading partner products:', data.error)
        setPartnerProducts([])
      }
    } catch (error) {
      console.error('Error loading partner products:', error)
      setPartnerProducts([])
    } finally {
      setLoadingProducts(false)
    }
  }

  const handleB2BSubmit = async (documentData) => {
    try {
      console.log('[Chat] Submitting B2B document:', documentData)
      
      // Create document on blockchain FIRST (to get blockchain ID)
      let result
      switch (b2bStep) {
        case 'demande':
          console.log('[Chat] Creating DEMANDE for supplier:', selectedUser.address)
          result = await b2bWorkflowService.createDemande(selectedUser.address, documentData)
          console.log('[Chat] DEMANDE created - blockchain docId:', result?.docId)
          break
        case 'devis':
          // Get the demandeId from previous document
          console.log('[Chat] Looking for DEMANDE in workflowDocuments:', workflowDocuments)
          console.log('[Chat] All document types:', workflowDocuments.map(d => ({ type: d.type, blockchainId: d.blockchainId })))
          
          const demandeDocs = workflowDocuments.filter(d => 
            d.type?.toLowerCase() === 'demande' || 
            d.type === 'DEMANDE' || 
            d.type === 'DEMANDE_PRIX'
          )
          const demandeDoc = demandeDocs[demandeDocs.length - 1]
          
          console.log('[Chat] Found demandeDoc:', demandeDoc)
          
          if (!demandeDoc) {
            throw new Error('No DEMANDE found in current conversation. Please create a DEMANDE first.')
          }
          
          console.log('[Chat] Creating DEVIS with demandeId:', demandeDoc.blockchainId)
          result = await b2bWorkflowService.createDevis(demandeDoc.blockchainId, documentData)
          break
        case 'commande':
          const devisDocs = workflowDocuments.filter(d => d.type === 'devis')
          const devisDoc = devisDocs[devisDocs.length - 1]
          if (!devisDoc?.blockchainId) {
            throw new Error('No DEVIS found. Please create a DEVIS first.')
          }
          result = await b2bWorkflowService.createCommande(devisDoc.blockchainId, documentData)
          break
        case 'livraison':
          const commandeDocs = workflowDocuments.filter(d => d.type === 'commande')
          const commandeDoc = commandeDocs[commandeDocs.length - 1]
          if (!commandeDoc?.blockchainId) {
            throw new Error('No COMMANDE found. Please create a COMMANDE first.')
          }
          result = await b2bWorkflowService.createLivraison(commandeDoc.blockchainId, documentData)
          break
        case 'facture':
          const livraisonDocs = workflowDocuments.filter(d => d.type === 'livraison')
          const livraisonDoc = livraisonDocs[livraisonDocs.length - 1]
          if (!livraisonDoc?.blockchainId) {
            throw new Error('No LIVRAISON found. Please create a LIVRAISON first.')
          }
          result = await b2bWorkflowService.createFacture(livraisonDoc.blockchainId, documentData)
          break
        case 'paiement':
          // For payment, use escrow service
          if (documentData.useEscrow) {
            result = await escrowService.createEscrow(
              documentData.quoteRef || `quote_${Date.now()}`,
              selectedUser.address,
              documentData.tokenAddress || '0x0000000000000000000000000000000000000000', // ETH
              documentData.amount
            )
          } else {
            const factureDocs = workflowDocuments.filter(d => d.type === 'facture')
            const factureDoc = factureDocs[factureDocs.length - 1]
            if (!factureDoc?.blockchainId) {
              throw new Error('No FACTURE found. Please create a FACTURE first.')
            }
            result = await b2bWorkflowService.createPaiement(factureDoc.blockchainId, documentData)
          }
          break
      }
      
      // Save document to backend (with blockchain ID)
      console.log('[Chat] Blockchain result:', result)
      console.log('[Chat] Blockchain docId:', result?.docId)
      
      const saveResponse = await api.post('/b2b/document', {
        type: b2bStep,
        sender: account,
        receiver: selectedUser.address,
        data: documentData,
        conversationId: getConversationId(selectedUser.address),
        blockchainId: result?.docId,
        txHash: result?.txHash
      })
      
      const docId = saveResponse.data?.documentId || Date.now().toString()

      // Send message via socket
      const messageData = {
        id: docId,
        conversationId: getConversationId(selectedUser.address),
        senderAddress: account,
        receiverAddress: selectedUser.address,
        content: JSON.stringify({
          type: b2bStep,
          data: documentData,
          txHash: result?.txHash,
          blockchainVerified: !!result
        }),
        metadata: {
          documentType: b2bStep,
          sender: account,
          receiver: selectedUser.address,
          blockchainVerified: !!result
        },
        timestamp: new Date().toISOString(),
        type: 'b2b_document'
      }

      emit('message:send', messageData)

      // Add to local messages
      setMessages(prev => [...prev, {
        ...messageData,
        sender: account,
        txHash: result?.txHash,
        blockchainVerified: !!result
      }])

      // Update workflow documents
      setWorkflowDocuments(prev => [...prev, {
        id: docId,
        type: b2bStep,
        sender: account,
        receiver: selectedUser.address,
        timestamp: new Date(),
        txHash: result?.txHash,
        status: 'completed',
        data: documentData,
        blockchainId: result?.docId // Store the blockchain document ID
      }])
      
      // Reload workflow documents from backend to ensure consistency
      setTimeout(() => {
        loadWorkflowDocuments()
        setRefreshTrigger(prev => prev + 1)
      }, 500)

      setShowB2BActions(false)
      setB2bStep('')
      setPreviousDocument(null)

      // Add success message
      const successMessage = {
        id: Date.now().toString(),
        sender: 'system',
        text: `✓ ${b2bStep.toUpperCase()} created successfully on blockchain!`,
        timestamp: new Date(),
        type: 'system'
      }
      setMessages(prev => [...prev, successMessage])

    } catch (error) {
      console.error('[Chat] Error submitting B2B document:', error)
      
      // Add error message
      const errorMessage = {
        id: Date.now().toString(),
        sender: 'system',
        text: `✗ Failed to create ${b2bStep.toUpperCase()}: ${error.message}`,
        timestamp: new Date(),
        type: 'system'
      }
      setMessages(prev => [...prev, errorMessage])
    }
  }

  const renderB2BActions = () => {
    if (!showB2BActions) return null

    return (
      <div className="mb-4">
        <B2BActionForm
          actionType={b2bStep}
          onSubmit={handleB2BSubmit}
          onCancel={() => {
            setShowB2BActions(false)
            setB2bStep('')
            setPreviousDocument(null)
          }}
          previousData={previousDocument}
          partnerAddress={selectedUser?.address}
        />
      </div>
    )
  }

  const renderMessage = (message) => {
    const isOwn = message.sender === account || message.senderAddress === account
    const isSystem = message.sender === 'system'

    if (isSystem) {
      return (
        <div key={message.id} className="text-center py-2">
          <span className="text-xs text-text-muted bg-bg-secondary px-3 py-1 rounded-full">
            {message.text}
          </span>
        </div>
      )
    }

    if (message.type === 'b2b_document') {
      return (
        <div key={message.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
          <div className={`max-w-xs lg:max-w-md ${isOwn ? 'order-2' : 'order-1'}`}>
            <div className={`rounded-lg p-4 ${
              isOwn 
                ? 'bg-brand-blue text-white' 
                : 'bg-bg-secondary text-text-primary'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium">
                  {message.step ? message.step.toUpperCase() : 'DOCUMENT'}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded ${
                  message.status === 'pending' 
                    ? 'bg-yellow-500/20 text-yellow-300' 
                    : 'bg-green-500/20 text-green-300'
                }`}>
                  {message.status}
                </span>
              </div>
              <p className="text-sm">
                {message.step ? message.step : 'Document'} document sent
              </p>
              <div className="text-xs opacity-75 mt-2">
                {new Date(message.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div key={message.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
        <div className={`max-w-xs lg:max-w-md ${isOwn ? 'order-2' : 'order-1'}`}>
          <div className={`rounded-lg p-3 ${
            isOwn 
              ? 'bg-brand-blue text-white' 
              : 'bg-bg-secondary text-text-primary'
          }`}>
            <p className="text-sm">{message.text || message.content}</p>
            <div className={`text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-text-muted'}`}>
              {new Date(message.timestamp).toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full">
      {/* Users List */}
      <div className="w-96 border-r border-border-primary bg-bg-secondary flex flex-col">
        <div className="p-4 border-b border-border-primary">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-text-primary">Businesses</h3>
            <button
              onClick={() => setShowAddUser(true)}
              className="text-brand-blue hover:text-blue-400 text-sm font-medium transition-colors"
            >
              + Add User
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {onlineUsers.length === 0 ? (
            <div className="p-4 text-center">
              <div className="text-text-muted text-sm mb-2">No businesses online</div>
              <div className="text-text-muted text-xs mb-3">Click "+ Add User" to start a chat with any business</div>
              <div className="text-text-muted text-xs">Other businesses will appear here when they connect</div>
            </div>
          ) : (
            onlineUsers.map((user) => (
              <div
                key={user.id}
                onClick={() => setSelectedUser(user)}
                className={`p-4 border-b border-border-primary cursor-pointer transition-colors ${
                  selectedUser?.id === user.id
                    ? 'bg-bg-primary'
                    : 'hover:bg-bg-primary'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-brand-blue flex items-center justify-center text-white font-medium">
                      {user.name.charAt(0)}
                    </div>
                    <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-bg-secondary ${
                      user.status === 'online' ? 'bg-green-500' : 'bg-yellow-500'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-text-primary">{user.name}</div>
                    <div className="text-sm text-text-secondary">
                      {formatAddress(user.address)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border-primary bg-bg-secondary">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-blue flex items-center justify-center text-white text-sm font-medium">
                    {selectedUser.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium text-text-primary">{selectedUser.name}</div>
                    <div className="text-sm text-text-secondary">
                      {selectedUser.status === 'online' ? 'Active now' : `Last seen ${new Date(selectedUser.lastSeen).toLocaleTimeString()}`}
                    </div>
                  </div>
                </div>
                
                {/* B2B Actions */}
                <div className="flex gap-2">
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        initiateB2BWorkflow(e.target.value)
                        e.target.value = ''
                      }
                    }}
                    className="text-sm bg-bg-primary border border-border-primary rounded px-3 py-1 text-text-secondary"
                  >
                    <option value="">B2B Actions</option>
                    <option value="demande">Create Demande</option>
                    <option value="devis">Create Devis</option>
                    <option value="commande">Create Commande</option>
                    <option value="livraison">Create Livraison</option>
                    <option value="facture">Create Facture</option>
                    <option value="paiement">Confirm Paiement</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Workflow Tracker */}
            <div className="px-4 py-2 border-b border-border-primary">
              <B2BWorkflowTracker 
                conversationId={getConversationId(selectedUser.address)}
                partnerAddress={selectedUser.address}
                onStartNewPurchase={handleStartNewPurchase}
                refreshTrigger={refreshTrigger}
              />
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4">
              {renderB2BActions()}
              {messages.length === 0 ? (
                <div className="text-center py-8 text-text-muted">
                  <div className="text-sm mb-2">No messages yet</div>
                  <div className="text-xs">Start the conversation by sending a message below</div>
                </div>
              ) : (
                <>
                  {messages.map(renderMessage)}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-border-primary bg-bg-secondary">
              <div className="flex gap-2">
                <input
                  type="text"
                  className="input flex-1"
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button
                  onClick={sendMessage}
                  className="btn-primary px-4 py-2"
                >
                  Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-text-muted">
            <div className="text-center">
              <div className="text-lg mb-2">Welcome to ChainTalk B2B</div>
              <div className="text-sm">Select a business to start chatting</div>
              <div className="text-xs mt-2">Or wait for other businesses to come online</div>
            </div>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-bg-secondary rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Start Chat with User</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">
                  Wallet Address
                </label>
                <input
                  type="text"
                  className="input w-full"
                  placeholder="0x..."
                  value={newUserAddress}
                  onChange={(e) => setNewUserAddress(e.target.value)}
                />
                <div className="text-xs text-text-muted mt-1">
                  Enter the Ethereum address of the business you want to chat with
                </div>
              </div>
            </div>
            
            <div className="flex gap-2 mt-6">
              <button
                onClick={addNewUser}
                className="btn-primary flex-1 px-4 py-2"
              >
                Start Chat
              </button>
              <button
                onClick={() => {
                  setShowAddUser(false)
                  setNewUserAddress('')
                }}
                className="px-4 py-2 text-text-secondary hover:text-text-primary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ChatInterface
