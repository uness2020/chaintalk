import React, { useState, useEffect } from 'react'
import { useWallet } from '../context/WalletContext.jsx'
import b2bWorkflow from '../services/b2bWorkflow.js'

export default function Dashboard() {
  const { account, provider: walletProvider } = useWallet()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalDemands: 0,
    pendingDevis: 0,
    activeOrders: 0,
    pendingPayments: 0,
    totalRevenue: '0.00',
    monthlyRevenue: '0.00'
  })

  const [recentActivities, setRecentActivities] = useState([])

  const [pipeline, setPipeline] = useState({
    demande: 0,
    devis: 0,
    commande: 0,
    livraison: 0,
    facture: 0,
    paiement: 0
  })

  useEffect(() => {
    const initializeAndFetch = async () => {
      if (account) {
        console.log('🔄 Initializing B2B Workflow contract...')
        if (!walletProvider) {
          console.error('Wallet provider not available')
          setLoading(false)
          return
        }
        const initialized = await b2bWorkflow.initialize(walletProvider)
        console.log('✅ Contract initialization result:', initialized)
        if (initialized) {
          console.log('📊 Fetching dashboard data...')
          fetchDashboardData()
        } else {
          console.error('❌ Contract initialization failed')
          setLoading(false)
        }
      }
    }
    initializeAndFetch()
  }, [account])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Check if contract is initialized
      if (!b2bWorkflow.contract) {
        console.error('B2B Workflow contract not initialized')
        setLoading(false)
        return
      }
      
      // Add timeout to prevent hanging
      const timeout = setTimeout(() => {
        console.error('Dashboard data fetch timeout')
        setLoading(false)
      }, 10000) // 10 second timeout
      
      // Get document counter from smart contract
      const counter = await b2bWorkflow.contract.documentCounter()
      clearTimeout(timeout)
      const totalDocs = parseInt(counter.toString())
      
      let demands = 0
      let devis = 0
      let commandes = 0
      let livraisons = 0
      let factures = 0
      let paiements = 0
      const activities = []
      
      // Query documents from smart contract
      for (let i = 1; i <= totalDocs; i++) {
        try {
          const doc = await b2bWorkflow.getDocument(i)
          
          // Only count documents where user is sender or receiver
          if (doc.sender.toLowerCase() === account?.toLowerCase() || 
              doc.receiver.toLowerCase() === account?.toLowerCase()) {
            
            // Count by document type
            if (doc.docType === 0) demands++ // DEMANDE_PRIX
            else if (doc.docType === 1) devis++ // DEVIS
            else if (doc.docType === 2) commandes++ // COMMANDE
            else if (doc.docType === 3) livraisons++ // LIVRAISON
            else if (doc.docType === 4) factures++ // FACTURE
            else if (doc.docType === 5) paiements++ // PAIEMENT
            
            // Add to recent activities (last 10)
            if (activities.length < 10) {
              activities.push({
                id: doc.id,
                type: doc.docType === 0 ? 'demande' : 
                      doc.docType === 1 ? 'devis' :
                      doc.docType === 2 ? 'commande' :
                      doc.docType === 3 ? 'livraison' :
                      doc.docType === 4 ? 'facture' : 'paiement',
                status: doc.status === 0 ? 'pending' : 
                        doc.status === 1 ? 'sent' :
                        doc.status === 2 ? 'accepted' :
                        doc.status === 3 ? 'rejected' : 'completed',
                partner: doc.sender.toLowerCase() === account?.toLowerCase() ? doc.receiver : doc.sender,
                date: new Date(parseInt(doc.timestamp) * 1000).toISOString().split('T')[0],
                amount: '0.00' // TODO: Fetch from IPFS data
              })
            }
          }
        } catch (error) {
          console.error(`Error fetching document ${i}:`, error)
        }
      }
      
      setStats({
        totalDemands: demands,
        pendingDevis: devis,
        activeOrders: commandes,
        pendingPayments: factures,
        totalRevenue: '0.00', // TODO: Calculate from transaction data
        monthlyRevenue: '0.00' // TODO: Calculate from transaction data
      })
      
      setPipeline({
        demande: demands,
        devis: devis,
        commande: commandes,
        livraison: livraisons,
        facture: factures,
        paiement: paiements
      })
      
      setRecentActivities(activities)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      // Set default values on error
      setStats({
        totalDemands: 0,
        pendingDevis: 0,
        activeOrders: 0,
        pendingPayments: 0,
        totalRevenue: '0.00',
        monthlyRevenue: '0.00'
      })
      setPipeline({
        demande: 0,
        devis: 0,
        commande: 0,
        livraison: 0,
        facture: 0,
        paiement: 0
      })
      setRecentActivities([])
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400'
      case 'accepted': return 'bg-green-500/20 text-green-400'
      case 'in_progress': return 'bg-blue-500/20 text-blue-400'
      case 'completed': return 'bg-green-500/20 text-green-400'
      default: return 'bg-gray-500/20 text-gray-400'
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'demande': return '📋'
      case 'devis': return '💰'
      case 'commande': return '📦'
      case 'livraison': return '🚚'
      case 'facture': return '📄'
      case 'paiement': return '💳'
      default: return '📄'
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Error message if blockchain data couldn't be loaded */}
      {!loading && stats.totalDemands === 0 && recentActivities.length === 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
          <p className="text-yellow-400 text-sm">
            ⚠️ Could not load blockchain data. Please ensure you're connected to the Hardhat network and the contract is deployed.
          </p>
        </div>
      )}
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-muted">Total Demands</p>
              <p className="text-2xl font-bold text-text-primary mt-1">{stats.totalDemands}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <span className="text-2xl">📋</span>
            </div>
          </div>
        </div>

        <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-muted">Pending Quotes</p>
              <p className="text-2xl font-bold text-text-primary mt-1">{stats.pendingDevis}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <span className="text-2xl">💰</span>
            </div>
          </div>
        </div>

        <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-muted">Active Orders</p>
              <p className="text-2xl font-bold text-text-primary mt-1">{stats.activeOrders}</p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <span className="text-2xl">📦</span>
            </div>
          </div>
        </div>

        <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-muted">Pending Payments</p>
              <p className="text-2xl font-bold text-text-primary mt-1">{stats.pendingPayments}</p>
            </div>
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
              <span className="text-2xl">💳</span>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-r from-brand-blue to-blue-600 rounded-xl p-6 text-white">
          <p className="text-sm opacity-80">Total Revenue</p>
          <p className="text-3xl font-bold mt-1">${stats.totalRevenue}</p>
          <p className="text-sm opacity-80 mt-2">All time revenue</p>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 text-white">
          <p className="text-sm opacity-80">Monthly Revenue</p>
          <p className="text-3xl font-bold mt-1">${stats.monthlyRevenue}</p>
          <p className="text-sm opacity-80 mt-2">This month</p>
        </div>
      </div>

      {/* Pipeline View */}
      <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Deal Pipeline</h3>
        <div className="grid grid-cols-6 gap-4">
          {Object.entries(pipeline).map(([stage, count]) => (
            <div key={stage} className="text-center">
              <div className="bg-brand-blue/20 rounded-lg p-4">
                <p className="text-2xl font-bold text-brand-blue">{count}</p>
                <p className="text-xs text-text-muted mt-1 capitalize">{stage}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-text-primary">Recent Activities</h3>
          <button className="text-sm text-brand-blue hover:text-blue-400 font-medium">
            View All
          </button>
        </div>

        <div className="space-y-3">
          {recentActivities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between p-4 bg-bg-tertiary rounded-lg hover:bg-[#2d3039] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl">{getTypeIcon(activity.type)}</span>
                <div>
                  <p className="text-sm font-medium text-text-primary capitalize">
                    {activity.type}
                  </p>
                  <p className="text-xs text-text-muted">{activity.partner}</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm font-medium text-text-primary">${activity.amount}</p>
                <p className="text-xs text-text-muted">{activity.date}</p>
              </div>

              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                {activity.status.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center gap-2 p-4 bg-brand-blue/10 border border-brand-blue/20 rounded-lg hover:bg-brand-blue/20 transition-colors">
            <span className="text-3xl">📋</span>
            <span className="text-sm font-medium text-brand-blue">New Demand</span>
          </button>

          <button className="flex flex-col items-center gap-2 p-4 bg-green-500/10 border border-green-500/20 rounded-lg hover:bg-green-500/20 transition-colors">
            <span className="text-3xl">💰</span>
            <span className="text-sm font-medium text-green-400">Create Quote</span>
          </button>

          <button className="flex flex-col items-center gap-2 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg hover:bg-yellow-500/20 transition-colors">
            <span className="text-3xl">📦</span>
            <span className="text-sm font-medium text-yellow-400">New Order</span>
          </button>

          <button className="flex flex-col items-center gap-2 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg hover:bg-purple-500/20 transition-colors">
            <span className="text-3xl">📄</span>
            <span className="text-sm font-medium text-purple-400">Generate Invoice</span>
          </button>
        </div>
      </div>
    </div>
  )
}
