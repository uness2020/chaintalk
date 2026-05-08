import React from 'react'
import { useLang } from '../context/LangContext.jsx'
import StatusPill from './StatusPill.jsx'
import { formatAmount, shortHash } from '../utils/format.js'

export default function TransactionCard({ tx, onClick }) {
  const { lang } = useLang()
  const title = lang === 'fr' ? tx.title_fr : (tx.title_en || tx.title || 'Transaction')
  const statusLabels = {
    en: { confirmed: 'confirmed', escrow: 'escrow', pending: 'pending', failed: 'failed' },
    fr: { confirmed: 'confirmé', escrow: 'entiercement', pending: 'en attente', failed: 'échoué' },
  }

  return (
    <div
      onClick={onClick}
      className="px-4 py-3 border-b border-[#2d3039] cursor-pointer hover:bg-bg-secondary transition-colors"
    >
      <div className="flex justify-between items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-text-primary truncate">{title}</div>
          <div className="text-[11px] text-text-muted mt-0.5">
            {tx.company} · {tx.network} · {tx.date}
          </div>
          <div className="text-[10px] text-text-faint font-mono mt-0.5 truncate">
            {shortHash(tx.hash || tx.tx_hash)}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="text-sm font-medium text-brand-green">
            {formatAmount(tx.amount)} {tx.currency}
          </div>
          <StatusPill
            status={tx.status}
            label={statusLabels[lang]?.[tx.status] || tx.status}
          />
        </div>
      </div>
    </div>
  )
}
