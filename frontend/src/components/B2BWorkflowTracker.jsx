import React, { useState, useEffect } from 'react'
import b2bWorkflow from '../services/b2bWorkflow.js'
import escrowService from '../services/escrowService.js'
import api from '../utils/api'
import { useWallet } from '../context/WalletContext.jsx'

export default function B2BWorkflowTracker({ conversationId, partnerAddress }) {
  const { account, provider } = useWallet()
  const [workflow, setWorkflow] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentStep, setCurrentStep] = useState(0)
  const [documents, setDocuments] = useState([])

  const steps = [
    { id: 'demande', name: 'Demande', icon: '📋', description: 'Price Request' },
    { id: 'devis', name: 'Devis', icon: '💰', description: 'Quote' },
    { id: 'commande', name: 'Commande', icon: '📦', description: 'Order' },
    { id: 'livraison', name: 'Livraison', icon: '🚚', description: 'Delivery' },
    { id: 'facture', name: 'Facture', icon: '📄', description: 'Invoice' },
    { id: 'paiement', name: 'Paiement', icon: '💳', description: 'Payment' }
  ]

  useEffect(() => {
    if (conversationId && partnerAddress) {
      loadWorkflow()
    }
  }, [conversationId, partnerAddress, account])

  // Reload workflow when documents change
  useEffect(() => {
    if (documents.length > 0) {
      updateWorkflowStatus()
    }
  }, [documents])

  const loadWorkflow = async () => {
    try {
      setLoading(true)
      
      // Fetch documents for this conversation from backend
      const response = await api.get(`/b2b/workflow/${conversationId}`)
      
      if (response.data.success) {
        setDocuments(response.data.documents || [])
        updateWorkflowStatus(response.data.documents || [])
      } else {
        // No workflow started yet
        setWorkflow({
          demande: { status: 'pending', docId: null },
          devis: { status: 'pending', docId: null },
          commande: { status: 'pending', docId: null },
          livraison: { status: 'pending', docId: null },
          facture: { status: 'pending', docId: null },
          paiement: { status: 'pending', docId: null }
        })
        setCurrentStep(0)
      }
      
    } catch (error) {
      console.error('Error loading workflow:', error)
      
      // Initialize empty workflow
      setWorkflow({
        demande: { status: 'pending', docId: null },
        devis: { status: 'pending', docId: null },
        commande: { status: 'pending', docId: null },
        livraison: { status: 'pending', docId: null },
        facture: { status: 'pending', docId: null },
        paiement: { status: 'pending', docId: null }
      })
      setCurrentStep(0)
    } finally {
      setLoading(false)
    }
  }

  const updateWorkflowStatus = async (docs = documents) => {
    const workflowStatus = {}
    
    for (const step of steps) {
      // Find the latest document of this type
      const stepDocs = docs.filter(d => d.type.toLowerCase() === step.id || d.type === step.id.toUpperCase())
      
      if (stepDocs.length > 0) {
        const latestDoc = stepDocs[stepDocs.length - 1]
        
        // Check if document is accepted/confirmed
        workflowStatus[step.id] = {
          status: latestDoc.status || 'completed',
          docId: latestDoc.id,
          blockchainId: latestDoc.blockchainId, // Include blockchain ID
          timestamp: latestDoc.timestamp,
          txHash: latestDoc.txHash,
          sender: latestDoc.sender,
          data: latestDoc.data
        }
      } else {
        workflowStatus[step.id] = {
          status: 'pending',
          docId: null,
          blockchainId: null
        }
      }
    }
    
    setWorkflow(workflowStatus)
    
    // Find current step (first pending step)
    const stepIndex = steps.findIndex(step => 
      workflowStatus[step.id]?.status === 'pending' || !workflowStatus[step.id]?.docId
    )
    setCurrentStep(stepIndex >= 0 ? stepIndex : steps.length)
  }

  const getStepStatus = (stepId) => {
    if (!workflow) return 'pending'
    return workflow[stepId]?.status || 'pending'
  }

  const getStepColor = (status, index) => {
    if (status === 'completed') return 'bg-green-500'
    if (status === 'pending' && index === currentStep) return 'bg-brand-blue animate-pulse'
    if (status === 'rejected') return 'bg-red-500'
    return 'bg-gray-600'
  }

  const getConnectorColor = (status) => {
    if (status === 'completed') return 'bg-green-500'
    return 'bg-gray-700'
  }

  if (loading) {
    return (
      <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-4">
        <div className="flex items-center justify-center h-20">
          <div className="w-6 h-6 border-2 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-4">
      <h3 className="text-sm font-semibold text-text-primary mb-4">B2B Workflow Status</h3>
      
      {/* Progress Bar */}
      <div className="relative mb-6">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              {/* Step Circle */}
              <div className="flex flex-col items-center relative z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg
                  ${getStepColor(getStepStatus(step.id), index)} transition-all duration-300`}
                >
                  {getStepStatus(step.id) === 'completed' ? '✓' : step.icon}
                </div>
                <span className="text-xs text-text-muted mt-2 text-center">{step.name}</span>
              </div>
              
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className={`flex-1 h-1 mx-2 ${getConnectorColor(getStepStatus(step.id))} transition-all duration-300`}></div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Current Step Info */}
      <div className="bg-bg-tertiary rounded-lg p-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{steps[currentStep]?.icon}</span>
          <div>
            <p className="text-sm font-medium text-text-primary">
              {steps[currentStep]?.name} - {steps[currentStep]?.description}
            </p>
            <p className="text-xs text-text-muted mt-1">
              {getStepStatus(steps[currentStep]?.id) === 'completed' 
                ? '✓ Completed' 
                : 'Waiting for action...'}
            </p>
          </div>
        </div>
      </div>

      {/* Secure Payment Info */}
      {currentStep === 5 && (
        <div className="mt-4 bg-green-500/10 border border-green-500/30 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <span className="text-xl">🔒</span>
            <div>
              <p className="text-sm font-medium text-green-400">Secure Escrow Payment</p>
              <p className="text-xs text-text-muted mt-1">
                Payment is held in escrow until delivery is confirmed. Both parties must verify the transaction.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Escrow Status */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-text-muted">Escrow Status:</span>
          <span className={`px-2 py-0.5 rounded-full ${
            currentStep >= 5 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
          }`}>
            {currentStep >= 5 ? 'Active' : 'Pending'}
          </span>
        </div>
        
        {workflow?.paiement?.status === 'completed' && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-text-muted">Payment Released:</span>
            <span className="text-green-400">✓ Confirmed</span>
          </div>
        )}
      </div>
    </div>
  )
}
