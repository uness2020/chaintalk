import React, { useState } from 'react'
import { useLang } from '../context/LangContext.jsx'
import Modal from '../components/Modal.jsx'
import StatusPill from '../components/StatusPill.jsx'
import { ContractsModal } from '../components/Modals.jsx'
import { randomTxHash } from '../utils/format.js'

const CONTRACTS_DATA = [
  { id:'SA-001', title_en:'Standard Supply Agreement', title_fr:'Accord de Fourniture Standard', parties:'TechSolutions Inc. ↔ AlexCorp', value:30000, currency:'BUSD', status:'confirmed', hash:'0xcon1a2b3c4d5e6f', date:'Apr 1, 2026' },
  { id:'NDA-001', title_en:'Non-Disclosure Agreement', title_fr:'Accord de Non-Divulgation (NDA)', parties:'DataCore Systems ↔ AlexCorp', value:0, currency:'', status:'confirmed', hash:'0xnda9f8e7d6c5b4', date:'Mar 28, 2026' },
  { id:'ESC-001', title_en:'Escrow Agreement — SSD Units', title_fr:"Contrat d'Entiercement — Unités SSD", parties:'StoragePro Ltd. ↔ AlexCorp', value:8750, currency:'USDT', status:'escrow', hash:'0xesc3d4e5f6a7b8c', date:'Mar 25, 2026' },
  { id:'SA-002', title_en:'Service Agreement', title_fr:'Accord de Service', parties:'HPC Solutions ↔ AlexCorp', value:95000, currency:'USDC', status:'confirmed', hash:'0xsvc2c3d4e5f6a7b', date:'Mar 15, 2026' },
]

export default function ContractsScreen() {
  const { t, lang } = useLang()
  const [contracts, setContracts] = useState(CONTRACTS_DATA)
  const [selected, setSelected] = useState(null)
  const [showNew, setShowNew] = useState(false)

  const handleCreate = (data) => {
    const newC = {
      id: `SA-${Date.now().toString().slice(-3)}`,
      title_en: data.template,
      title_fr: data.template,
      parties: `${data.counterparty || 'Counterparty'} ↔ AlexCorp`,
      value: parseFloat(data.value) || 0,
      currency: 'BUSD',
      status: 'pending',
      hash: randomTxHash(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    }
    setContracts(prev => [newC, ...prev])
  }

  const statusLabels = { en: { confirmed:'confirmed', escrow:'escrow', pending:'pending' }, fr: { confirmed:'confirmé', escrow:'entiercement', pending:'en attente' } }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="bg-bg-secondary px-4 py-3 flex items-center border-b border-[#2d3039] flex-shrink-0">
        <span className="text-sm font-medium text-text-primary flex-1">{t('contracts_title')}</span>
        <button onClick={() => setShowNew(true)} className="text-text-muted hover:text-brand-blue text-xl transition-colors leading-none">+</button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 flex flex-col gap-2.5">
        {contracts.map(c => {
          const title = lang === 'fr' ? c.title_fr : c.title_en
          const statusLabel = statusLabels[lang]?.[c.status] || c.status
          return (
            <div key={c.id} onClick={() => setSelected(c)}
              className="bg-bg-tertiary border border-[#2d3039] rounded-xl p-3.5 cursor-pointer hover:border-brand-blue transition-colors">
              <div className="flex justify-between items-start gap-2 mb-1.5">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-text-primary truncate">{title}</div>
                  <div className="text-[11px] text-text-muted mt-0.5">{c.id} · {c.date}</div>
                </div>
                <StatusPill status={c.status} label={statusLabel} />
              </div>
              <div className="text-[11px] text-text-secondary mt-1">{c.parties}</div>
              {c.value > 0 && <div className="text-xs text-brand-green mt-1">{c.value.toLocaleString()} {c.currency}</div>}
              <div className="text-[10px] text-text-faint font-mono mt-1.5 truncate">{c.hash}</div>
            </div>
          )
        })}
      </div>

      {/* Detail modal */}
      {selected && (
        <Modal title={lang === 'fr' ? selected.title_fr : selected.title_en} onClose={() => setSelected(null)} wide>
          <div className="bg-bg-elevated rounded-lg p-3 text-xs mb-4">
            <div className="flex justify-between mb-2">
              <div className="text-brand-blue font-medium">{selected.id}</div>
              <div className="text-text-muted">{selected.date}</div>
            </div>
            <p className="text-text-secondary leading-relaxed mb-3">
              {t('contract_detail').replace('{parties}', selected.parties)}
            </p>
            {selected.value > 0 && (
              <div className="flex justify-between font-medium border-t border-[#2d3039] pt-2 mb-2">
                <span className="text-text-muted">{t('contract_value_lbl')}</span>
                <span className="text-brand-blue">{selected.value.toLocaleString()} {selected.currency}</span>
              </div>
            )}
            <div className="p-2 bg-green-500/8 rounded font-mono text-[10px] text-green-400 break-all leading-relaxed">
              Hash: {selected.hash}<br />Network: Ethereum Mainnet
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSelected(null)} className="btn-primary flex-1 py-2 text-sm">{t('btn_dl')}</button>
            <button onClick={() => setSelected(null)} className="btn-ghost flex-1 py-2 text-sm">{t('btn_close')}</button>
          </div>
        </Modal>
      )}

      {showNew && <ContractsModal onClose={() => setShowNew(false)} onCreate={handleCreate} />}
    </div>
  )
}
