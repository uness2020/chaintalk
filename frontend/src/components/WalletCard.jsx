import React from 'react'
import { useLang } from '../context/LangContext.jsx'

export default function WalletCard({ chain, token, balance, address, stats = [], children }) {
  const { t } = useLang()

  return (
    <div className="bg-bg-tertiary border border-[#2d3039] rounded-xl p-4">
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="text-[11px] text-text-muted mb-1">{chain} · {token}</div>
          <div className="text-2xl font-medium text-text-primary">{balance}</div>
          <div className="text-xs text-text-muted mt-1">~${balance} USD</div>
        </div>
        <span className="text-[11px] text-text-muted bg-bg-overlay border border-[#2d3039] rounded-full px-2 py-0.5">
          {chain}
        </span>
      </div>

      {address && (
        <div className="text-[10px] text-text-faint font-mono mt-1 break-all">{address}</div>
      )}

      {stats.length > 0 && (
        <div className="grid grid-cols-2 gap-2 mt-3">
          {stats.map(({ label, value }) => (
            <div key={label} className="bg-bg-overlay rounded-lg p-2.5">
              <div className="text-[10px] text-text-muted mb-1">{label}</div>
              <div className="text-sm font-medium text-text-primary">{value}</div>
            </div>
          ))}
        </div>
      )}

      {children}
    </div>
  )
}
