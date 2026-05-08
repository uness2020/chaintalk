import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useWallet } from '../context/WalletContext.jsx'
import { useLang } from '../context/LangContext.jsx'
import authService from '../utils/authService.js'

export default function LoginPage() {
  const { loginWithWallet } = useAuth()
  const { connect, signMessage, account, formatAddress } = useWallet()
  const { t, lang, setLang } = useLang()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [authStatus, setAuthStatus] = useState('checking')
  const [walletStatus, setWalletStatus] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    if (account) {
      const status = authService.getWalletStatus(account)
      setWalletStatus(status)
      setAuthStatus('checked')
    }
  }, [account])

  const handleWalletLogin = async () => {
    setLoading(true)
    setError('')
    setAuthStatus('checking')
    
    try {
      console.log('🔐 ChainTalk B2B - Initiating wallet authentication...')
      
      // Step 1: Connect wallet
      const result = await connect()
      if (!result) {
        throw new Error('Failed to connect wallet. Please ensure MetaMask is installed and unlocked.')
      }
      console.log('✅ Wallet connected:', result.account)
      
      // Step 2: Check authorization against Auth.txt
      const isAuthorized = authService.isWalletAuthorized(result.account)
      if (!isAuthorized) {
        throw new Error('Wallet not authorized. This address is not in the authorized list (Auth.txt).')
      }
      console.log('✅ Wallet authorization verified')
      
      // Step 3: Create authentication message
      const timestamp = new Date().toISOString()
      const message = `ChainTalk B2B Authentication\nWallet: ${result.account}\nTimestamp: ${timestamp}\nPurpose: Secure login to B2B platform`
      console.log('📝 Authentication message created')
      
      // Step 4: Request signature
      const signature = await signMessage(message)
      console.log('✅ Signature obtained')
      
      // Step 5: Verify authentication with service
      const authResult = await authService.verifyWalletAuth(result.account, signature, message)
      if (!authResult.authorized) {
        throw new Error('Authentication verification failed')
      }
      console.log('✅ Authentication verified:', authResult.message)
      
      // Step 6: Complete login
      await loginWithWallet(result.account, signature, message)
      console.log('🎉 Login successful - Redirecting to dashboard')
      
      navigate('/chat')
    } catch (err) {
      console.error('❌ Wallet authentication error:', err)
      let errorMessage = 'Authentication failed'
      
      if (err.message.includes('not authorized')) {
        errorMessage = '🚫 Wallet Not Authorized: This wallet address is not in the authorized list. Please contact your administrator.'
      } else if (err.message.includes('MetaMask RPC is experiencing issues')) {
        errorMessage = '🔄 MetaMask RPC Issues: MetaMask is experiencing temporary network issues. Please wait a few minutes and try again, or switch to a different network in MetaMask settings.'
      } else if (err.message.includes('MetaMask')) {
        errorMessage = '🦊 MetaMask Error: ' + err.message
      } else if (err.message.includes('signature')) {
        errorMessage = '✍️ Signature Error: ' + err.message
      } else if (err.message.includes('User rejected')) {
        errorMessage = '❌ Transaction Rejected: You cancelled the connection request. Please try again.'
      } else {
        errorMessage = '❌ ' + err.message
      }
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-5">
      <div className="w-full max-w-md">
        {/* Lang toggle */}
        <div className="flex justify-end gap-2 mb-6">
          {['en','fr'].map(l => (
            <button key={l} onClick={() => setLang(l)}
              className={`px-3 py-1 rounded-full text-xs border transition-colors ${lang === l ? 'border-brand-blue bg-blue-500/10 text-blue-300' : 'border-[#2d3039] text-text-muted hover:text-text-secondary'}`}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-brand-blue to-blue-600 rounded-xl mb-4 shadow-lg">
            <span className="text-white font-bold text-2xl">CT</span>
          </div>
          <h1 className="text-2xl font-bold text-text-primary">ChainTalk B2B</h1>
          <p className="text-sm text-text-muted mt-2">Secure Wallet Authentication</p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-xs text-green-400">Enterprise Grade Security</span>
          </div>
        </div>

        {/* Authentication Status Card */}
        <div className="bg-bg-secondary border border-[#2d3039] rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-text-primary">Authentication Status</span>
            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
              authStatus === 'checking' ? 'bg-yellow-500/20 text-yellow-400' :
              walletStatus === 'authorized' ? 'bg-green-500/20 text-green-400' :
              walletStatus === 'unauthorized' ? 'bg-red-500/20 text-red-400' :
              'bg-gray-500/20 text-gray-400'
            }`}>
              {authStatus === 'checking' ? 'Checking...' :
               walletStatus === 'authorized' ? '✅ Authorized' :
               walletStatus === 'unauthorized' ? '🚫 Not Authorized' :
               '❓ Unknown'}
            </div>
          </div>

          {account && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">Wallet Address:</span>
                <span className="text-xs font-mono text-text-primary">{formatAddress(account)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">Network:</span>
                <span className="text-xs text-text-primary">Ethereum Mainnet</span>
              </div>
            </div>
          )}
        </div>

        {/* Main Authentication Button */}
        <div className="space-y-3">
          <button 
            onClick={handleWalletLogin} 
            disabled={loading} 
            className={`w-full py-3 px-4 rounded-xl font-medium text-sm transition-all transform hover:scale-[1.02] ${
              loading 
                ? 'bg-gray-600 text-gray-300 cursor-not-allowed' 
                : 'bg-gradient-to-r from-brand-blue to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl'
            }`}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Authenticating...</span>
              </div>
            ) : account ? (
              <div className="flex items-center justify-center gap-2">
                <span>🔐</span>
                <span>Sign In with {formatAddress(account)}</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <span>🦊</span>
                <span>Connect MetaMask Wallet</span>
              </div>
            )}
          </button>

          {account && (
            <div className="flex gap-2">
              <button
                onClick={() => window.ethereum.request({ method: 'wallet_requestPermissions', params: [{ eth_accounts: {} }] })}
                className="flex-1 py-2 px-3 text-xs border border-[#2d3039] text-text-muted hover:text-text-secondary hover:bg-bg-tertiary rounded-lg transition-colors"
              >
                Switch Account
              </button>
              <button
                onClick={() => {
                  setAuthStatus('checking')
                  setWalletStatus('')
                }}
                className="flex-1 py-2 px-3 text-xs border border-[#2d3039] text-text-muted hover:text-text-secondary hover:bg-bg-tertiary rounded-lg transition-colors"
              >
                Recheck Status
              </button>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
              <p className="text-red-400 text-xs leading-relaxed">{error}</p>
              {error.includes('RPC') && (
                <button
                  onClick={() => {
                    setError('')
                    setRetryCount(prev => prev + 1)
                    setTimeout(() => handleWalletLogin(), 2000)
                  }}
                  className="mt-2 w-full py-2 px-3 bg-red-500/20 border border-red-500/30 text-red-300 rounded-lg text-xs hover:bg-red-500/30 transition-colors"
                >
                  Retry Connection ({retryCount}/3)
                </button>
              )}
            </div>
          )}
        </div>

        {/* Security Information */}
        <div className="mt-6 space-y-3">
          <div className="bg-bg-tertiary border border-[#2d3039] rounded-lg p-3">
            <h3 className="text-xs font-medium text-text-primary mb-2">🔒 Security Information</h3>
            <ul className="space-y-1 text-xs text-text-muted">
              <li>• Only authorized wallets can access the dashboard</li>
              <li>• Your wallet signature proves ownership</li>
              <li>• Credentials are verified against Auth.txt</li>
              <li>• No private keys are stored or transmitted</li>
            </ul>
          </div>

          <div className="text-center">
            <p className="text-text-muted text-[11px]">
              Need access? Contact your system administrator
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
