import React, { useState } from 'react'
import { useLang } from '../context/LangContext.jsx'
import { useWallet } from '../context/WalletContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { ToastProvider } from '../components/Toast.jsx'
import WalletScreen from './WalletScreen.jsx'
import BusinessProfile from '../components/BusinessProfile.jsx'
import ChatInterface from '../components/ChatInterface.jsx'

const TABS = ['chat', 'profile', 'wallet']

export default function ChatApp() {
  const { t, lang, setLang } = useLang()
  const { account, disconnect } = useWallet()
  const { logout } = useAuth()
  const [activeTab, setActiveTab] = useState('chat')

  const handleDisconnect = () => {
    disconnect()
    logout()
    window.location.reload()
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#0a0c11] flex items-center justify-center p-0">
        <div className="w-full h-screen bg-bg-primary overflow-hidden flex flex-col">

          {/* Language bar */}
          <div className="bg-bg-secondary flex justify-between items-center px-4 py-1.5 border-b border-[#2d3039]">
            <div className="flex items-center gap-2">
              {account && (
                <>
                  <span className="text-[11px] text-text-muted">Connected:</span>
                  <span className="text-[11px] text-brand-blue font-mono">
                    {account.slice(0, 6)}...{account.slice(-4)}
                  </span>
                </>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-text-muted">Lang:</span>
              {['en','fr'].map(l => (
                <button key={l} onClick={() => setLang(l)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] border transition-colors ${lang === l ? 'border-brand-blue bg-blue-500/10 text-blue-300' : 'border-[#2d3039] text-text-muted hover:text-text-secondary'}`}>
                  {l.toUpperCase()}
                </button>
              ))}
              
              {account && (
                <button
                  onClick={handleDisconnect}
                  className="px-2.5 py-0.5 rounded-full text-[11px] border border-red-500/50 text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  Disconnect
                </button>
              )}
            </div>
          </div>

          {/* Nav */}
          <div className="bg-bg-secondary flex border-b border-[#2d3039]">
            {TABS.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 text-[11px] font-medium border-b-2 transition-all ${
                  activeTab === tab
                    ? 'border-brand-blue text-brand-blue'
                    : 'border-transparent text-text-muted hover:text-text-secondary'
                }`}>
                {t('tab_' + tab)}
              </button>
            ))}
          </div>

          {/* Screens */}
          <div className="flex flex-col flex-1 overflow-hidden">
            {activeTab === 'chat'      && <ChatInterface />}
            {activeTab === 'profile'   && <BusinessProfile />}
            {activeTab === 'wallet'    && <WalletScreen />}
          </div>
        </div>
      </div>
    </ToastProvider>
  )
}
