import React, { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useWallet } from '../context/WalletContext.jsx'
import b2bWorkflow from '../services/b2bWorkflow.js'

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const { account, formatAddress } = useWallet()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState([])

  const navigation = [
    { name: 'Dashboard', icon: '📊', path: '/dashboard' },
    { name: 'Conversations', icon: '💬', path: '/chat' },
    { name: 'Products', icon: '📦', path: '/products' },
    { name: 'Company', icon: '🏢', path: '/company' },
  ]

  useEffect(() => {
    const initializeAndFetchNotifications = async () => {
      if (account) {
        const provider = window.ethereum
        await b2bWorkflow.initialize(provider)
        fetchNotifications()
      }
    }
    initializeAndFetchNotifications()
  }, [account])

  const fetchNotifications = async () => {
    try {
      const counter = await b2bWorkflow.contract.documentCounter()
      const totalDocs = parseInt(counter.toString())
      
      const notifs = []
      
      for (let i = 1; i <= totalDocs; i++) {
        try {
          const doc = await b2bWorkflow.getDocument(i)
          
          // Only show notifications where user is receiver (incoming documents)
          if (doc.receiver.toLowerCase() === account?.toLowerCase()) {
            const timeDiff = Date.now() - (parseInt(doc.timestamp) * 1000)
            const minutesAgo = Math.floor(timeDiff / 60000)
            const hoursAgo = Math.floor(timeDiff / 3600000)
            const daysAgo = Math.floor(timeDiff / 86400000)
            
            let timeString = ''
            if (minutesAgo < 60) timeString = `${minutesAgo} min ago`
            else if (hoursAgo < 24) timeString = `${hoursAgo} hour ago`
            else timeString = `${daysAgo} day ago`
            
            notifs.push({
              id: doc.id,
              type: doc.docType === 0 ? 'demande' : 
                    doc.docType === 1 ? 'devis' :
                    doc.docType === 2 ? 'commande' :
                    doc.docType === 3 ? 'livraison' :
                    doc.docType === 4 ? 'facture' : 'paiement',
              message: `New ${doc.docType === 0 ? 'price request' : 
                        doc.docType === 1 ? 'quote' :
                        doc.docType === 2 ? 'order' :
                        doc.docType === 3 ? 'delivery' :
                        doc.docType === 4 ? 'invoice' : 'payment'} from ${doc.sender.slice(0, 6)}...${doc.sender.slice(-4)}`,
              time: timeString,
              read: doc.status !== 0, // Consider pending as unread
              docId: doc.id
            })
          }
        } catch (error) {
          console.error(`Error fetching notification for document ${i}:`, error)
        }
      }
      
      // Sort by most recent and take last 10
      setNotifications(notifs.slice(-10).reverse())
    } catch (error) {
      console.error('Error fetching notifications:', error)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-bg-primary flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-bg-secondary border-r border-[#2d3039] flex flex-col transition-all duration-300`}>
        {/* Logo */}
        <div className="p-4 border-b border-[#2d3039]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-brand-blue to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">CT</span>
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="text-lg font-bold text-text-primary">ChainTalk</h1>
                <p className="text-xs text-text-muted">B2B Platform</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navigation.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-brand-blue/10 text-brand-blue border border-brand-blue/20'
                    : 'text-text-muted hover:text-text-primary hover:bg-bg-tertiary'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                {sidebarOpen && <span className="font-medium">{item.name}</span>}
              </button>
            )
          })}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-[#2d3039]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {account ? account.slice(2, 4) : 'U'}
              </span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">
                  {formatAddress(account)}
                </p>
                <p className="text-xs text-text-muted">Verified Business</p>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="p-2 text-text-muted hover:text-text-primary hover:bg-bg-tertiary rounded-lg transition-colors"
              title="Logout"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-bg-secondary border-b border-[#2d3039] px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 text-text-muted hover:text-text-primary hover:bg-bg-tertiary rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h2 className="text-xl font-semibold text-text-primary">
                {navigation.find(item => item.path === location.pathname)?.name || 'Dashboard'}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="p-2 text-text-muted hover:text-text-primary hover:bg-bg-tertiary rounded-lg transition-colors relative"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {notifications.some(n => !n.read) && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-bg-secondary border border-[#2d3039] rounded-lg shadow-xl z-50">
                    <div className="p-4 border-b border-[#2d3039]">
                      <h3 className="font-semibold text-text-primary">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-4 border-b border-[#2d3039] hover:bg-bg-tertiary cursor-pointer ${
                            !notification.read ? 'bg-brand-blue/5' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="text-xl">{notification.type === 'demande' ? '📋' : notification.type === 'devis' ? '💰' : '✅'}</span>
                            <div className="flex-1">
                              <p className="text-sm text-text-primary">{notification.message}</p>
                              <p className="text-xs text-text-muted mt-1">{notification.time}</p>
                            </div>
                            {!notification.read && (
                              <span className="w-2 h-2 bg-brand-blue rounded-full"></span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 border-t border-[#2d3039]">
                      <button className="w-full text-sm text-brand-blue hover:text-blue-400 font-medium">
                        Mark all as read
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* User Menu */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">
                    {account ? account.slice(2, 4) : 'U'}
                  </span>
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-text-primary">{formatAddress(account)}</p>
                  <p className="text-xs text-text-muted">Verified Business</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
