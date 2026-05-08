import React from 'react'
import { useLang } from '../context/LangContext.jsx'
import StatusPill from './StatusPill.jsx'
import { formatAmount, shortHash } from '../utils/format.js'

export default function ContractCard({ contract, onClick }) {
  const { lang } = useLang()
  const title = lang === 'fr'
    ? (contract.title_fr || contract.title)
    : (contract.title_en || contract.title)

  const statusLabels = {
    en: { confirmed: 'confirmed', escrow: 'escrow', pending: 'pending' },
    fr: { confirmed: 'confirmé', escrow: 'entiercement', pending: 'en attente' },
  }

  return (
    <div
      onClick={onClick}
      className="bg-bg-tertiary border border-[#2d3039] rounded-xl p-3.5 cursor-pointer hover:border-brand-blue transition-colors"
    >
      <div className="flex justify-between items-start gap-2 mb-1.5">
        <div className="min-w-0">
          <div className="text-sm font-medium text-text-primary truncate">{title}</div>
          <div className="text-[11px] text-text-muted mt-0.5">{contract.id} · {contract.date}</div>
        </div>
        <StatusPill
          status={contract.status}
          label={statusLabels[lang]?.[contract.status] || contract.status}
        />
      </div>
      <div className="text-[11px] text-text-secondary mt-1">{contract.parties}</div>
      {contract.value > 0 && (
        <div className="text-xs text-brand-green mt-1">
          {formatAmount(contract.value)} {contract.currency}
        </div>
      )}
      <div className="text-[10px] text-text-faint font-mono mt-1.5 truncate">
        {shortHash(contract.hash)}
      </div>
    </div>
  )
}
