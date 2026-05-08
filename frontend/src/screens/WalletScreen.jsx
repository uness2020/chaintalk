import React from 'react'
import { useLang } from '../context/LangContext.jsx'
import { useWallet } from '../context/WalletContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { PaymentModal } from '../components/Modals.jsx'
import { useState } from 'react'

export default function WalletScreen() {
  const { t, lang } = useLang()
  const { account, balance, connect, connecting, formatAddress, disconnect } = useWallet()
  const { logout } = useAuth()
  const [showSend, setShowSend] = useState(false)

  // Real transaction history would come from blockchain/API
  const transactionHistory = [] // Empty until real transactions occur

  const handleDisconnect = () => {
    disconnect()
    logout()
    window.location.reload()
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="bg-bg-secondary px-4 py-3 border-b border-[#2d3039] flex-shrink-0">
        <span className="text-sm font-medium text-text-primary">{t('wallet_title')}</span>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 flex flex-col gap-3">
        {/* Main balance card */}
        <div className="bg-bg-tertiary border border-[#2d3039] rounded-xl p-4">
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-[11px] text-text-muted mb-1">ETH Mainnet · BUSD</div>
              <div className="text-2xl font-medium text-text-primary">48,200.00</div>
              <div className="text-xs text-text-muted mt-1">~$48,200.00 USD</div>
            </div>
            <span className="text-[11px] text-text-muted bg-bg-overlay border border-[#2d3039] rounded-full px-2 py-0.5">Ethereum</span>
          </div>

          {account
            ? <div className="text-[10px] text-text-faint font-mono mt-2 break-all">{account}</div>
            : <div className="text-[10px] text-text-muted font-mono mt-2">0x71C7656EC7ab88b098defB751B7401B5f6d8976F</div>
          }

          {/* Stats */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            <div className="bg-bg-overlay rounded-lg p-2.5">
              <div className="text-[10px] text-text-muted mb-1">Total Sent</div>
              <div className="text-sm font-medium text-text-primary">0 ETH</div>
            </div>
            <div className="bg-bg-overlay rounded-lg p-2.5">
              <div className="text-[10px] text-text-muted mb-1">Total Received</div>
              <div className="text-sm font-medium text-text-primary">0 ETH</div>
            </div>
            <div className="bg-bg-overlay rounded-lg p-2.5">
              <div className="text-[10px] text-text-muted mb-1">Transactions</div>
              <div className="text-sm font-medium text-text-primary">0</div>
            </div>
            <div className="bg-bg-overlay rounded-lg p-2.5">
              <div className="text-[10px] text-text-muted mb-1">Escrow Locked</div>
              <div className="text-sm font-medium text-text-primary">0 ETH</div>
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-2 mt-3">
            <button onClick={() => setShowSend(true)} className="btn-primary flex-1 py-2 text-sm">{t('btn_send')}</button>
            <button
              onClick={() => !account && connect()}
              className="btn-outline flex-1 py-2 text-sm"
            >
              {account ? t('btn_receive') : connecting ? '…' : (lang === 'fr' ? 'Connecter Wallet' : 'Connect Wallet')}
            </button>
            {account && (
              <button
                onClick={handleDisconnect}
                className="px-3 py-2 text-sm border border-red-500/50 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                Disconnect
              </button>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-bg-tertiary border border-[#2d3039] rounded-xl p-4">
          <div className="text-sm font-medium text-text-primary mb-3">{t('recent_tx')}</div>
          <div className="flex flex-col divide-y divide-[#2d3039]">
            {transactionHistory.length === 0 ? (
              <div className="text-center py-8 text-text-muted text-sm">
                No transactions yet. Start chatting and creating B2B documents to see your transaction history.
              </div>
            ) : (
              transactionHistory.map((tx, i) => (
                <div key={i} className="flex justify-between items-start py-2.5">
                  <div>
                    <div className="text-xs text-text-primary">{tx.label}</div>
                    <div className="text-[10px] text-text-muted mt-0.5 font-mono">{tx.sub}</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-xs font-medium ${tx.amtColor}`}>
                      {tx.amtText}
                    </div>
                    <div className="text-[10px] text-text-muted mt-0.5">{tx.date}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showSend && <PaymentModal onClose={() => setShowSend(false)} />}
    </div>
  )
}
