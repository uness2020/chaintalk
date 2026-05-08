import React, { useState } from 'react'
import { useLang } from '../context/LangContext.jsx'
import Modal from '../components/Modal.jsx'
import StatusPill from '../components/StatusPill.jsx'

const AUDIT_DATA = [
  { id:'TX-001', title_en:'ARMv9 Processors x200', title_fr:'Processeurs ARMv9 x200', company:'TechSolutions Inc.', amount:30000, currency:'BUSD', hash:'0x8a3f19c2e4d56b87a01fc14b', status:'pending', date:'Apr 1, 2026', network:'Ethereum' },
  { id:'TX-002', title_en:'Server Rack Components x10', title_fr:'Composants de baie serveur x10', company:'DataCore Systems', amount:12500, currency:'USDC', hash:'0xd4e8f1a2b3c9d5e6f7a8b9c', status:'confirmed', date:'Mar 28, 2026', network:'Polygon' },
  { id:'TX-003', title_en:'SSD Storage Units x50', title_fr:'Unités SSD x50', company:'StoragePro Ltd.', amount:8750, currency:'USDT', hash:'0x1b2c3d4e5f6a7b8c9d0e1f2', status:'escrow', date:'Mar 25, 2026', network:'Ethereum' },
  { id:'TX-004', title_en:'Network Switches x5', title_fr:'Commutateurs réseau x5', company:'NetGear Enterprise', amount:4200, currency:'BUSD', hash:'0xa9b8c7d6e5f4a3b2c1d0e9f', status:'confirmed', date:'Mar 20, 2026', network:'Base' },
  { id:'TX-005', title_en:'GPU Cluster x3', title_fr:'Cluster GPU x3', company:'HPC Solutions', amount:95000, currency:'USDC', hash:'0x5f6e7d8c9b0a1f2e3d4c5b6', status:'confirmed', date:'Mar 15, 2026', network:'Ethereum' },
  { id:'TX-006', title_en:'Cooling Units x12', title_fr:'Unités de refroidissement x12', company:'ThermalTech', amount:3600, currency:'BUSD', hash:'0x9a8b7c6d5e4f3a2b1c0d9e8', status:'pending', date:'Apr 1, 2026', network:'Polygon' },
]

const STATUS_LABELS = { en: { confirmed:'confirmed', escrow:'escrow', pending:'pending' }, fr: { confirmed:'confirmé', escrow:'entiercement', pending:'en attente' } }

export default function AuditScreen() {
  const { t, lang } = useLang()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  const filtered = AUDIT_DATA.filter(r => {
    const title = lang === 'fr' ? r.title_fr : r.title_en
    const matchFilter = filter === 'all' || r.status === filter
    const matchQ = !query || title.toLowerCase().includes(query.toLowerCase()) ||
      r.company.toLowerCase().includes(query.toLowerCase()) ||
      r.hash.includes(query) || r.amount.toString().includes(query)
    return matchFilter && matchQ
  })

  const FILTERS = ['all', 'confirmed', 'escrow', 'pending']

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="bg-bg-secondary px-4 py-3 flex items-center border-b border-[#2d3039] flex-shrink-0">
        <span className="text-sm font-medium text-text-primary flex-1">{t('audit_title')}</span>
        <button className="text-text-muted hover:text-text-secondary text-sm transition-colors">↓</button>
      </div>

      {/* Search */}
      <div className="px-4 py-2.5 border-b border-[#2d3039] flex-shrink-0">
        <div className="flex items-center gap-2 bg-bg-elevated border border-[#2d3039] rounded-lg px-3 py-2 focus-within:border-brand-blue transition-colors">
          <span className="text-text-muted text-sm">⌕</span>
          <input
            className="flex-1 bg-transparent outline-none text-sm text-text-primary placeholder:text-text-faint"
            placeholder={t('audit_search_placeholder')}
            value={query} onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Filter chips */}
      <div className="px-4 py-2 flex gap-2 overflow-x-auto border-b border-[#2d3039] flex-shrink-0" style={{ scrollbarWidth: 'none' }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`chip whitespace-nowrap ${filter === f ? 'chip-success' : ''}`}>
            {t('filter_' + f)}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0
          ? <div className="text-center text-text-muted text-sm py-8">{t('no_results')}</div>
          : filtered.map(r => {
            const title = lang === 'fr' ? r.title_fr : r.title_en
            const statusLabel = STATUS_LABELS[lang]?.[r.status] || r.status
            return (
              <div key={r.id} onClick={() => setSelected(r)}
                className="px-4 py-3 border-b border-[#2d3039] cursor-pointer hover:bg-bg-secondary transition-colors">
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-text-primary truncate">{title}</div>
                    <div className="text-[11px] text-text-muted mt-0.5">{r.company} · {r.network} · {r.date}</div>
                    <div className="text-[10px] text-text-faint font-mono mt-0.5 truncate">{r.hash}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-medium text-brand-green">{r.amount.toLocaleString()} {r.currency}</div>
                    <StatusPill status={r.status} label={statusLabel} />
                  </div>
                </div>
              </div>
            )
          })
        }
      </div>

      {/* Detail modal */}
      {selected && (
        <Modal title={lang === 'fr' ? selected.title_fr : selected.title_en} onClose={() => setSelected(null)} wide>
          <div className="bg-bg-elevated rounded-lg p-3 text-xs mb-4">
            <div className="flex justify-between mb-3">
              <div className="text-brand-blue font-medium text-sm">{selected.id}</div>
              <div className="text-text-muted">{selected.date}</div>
            </div>
            <table className="w-full text-xs" style={{ tableLayout: 'fixed' }}>
              <tbody>
                {[
                  [lang === 'fr' ? 'Société' : 'Company', selected.company],
                  [lang === 'fr' ? 'Montant' : 'Amount', `${selected.amount.toLocaleString()} ${selected.currency}`],
                  [lang === 'fr' ? 'Réseau' : 'Network', selected.network],
                  ['Status', STATUS_LABELS[lang]?.[selected.status] || selected.status],
                ].map(([k, v]) => (
                  <tr key={k} className="border-b border-[#2d3039]">
                    <td className="py-2 text-text-muted">{k}</td>
                    <td className="py-2 text-text-primary text-right">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 p-2 bg-green-500/8 rounded font-mono text-[10px] text-green-400 break-all leading-relaxed">
              Hash: {selected.hash}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSelected(null)} className="btn-primary flex-1 py-2 text-sm">{t('btn_export')}</button>
            <button onClick={() => setSelected(null)} className="btn-ghost flex-1 py-2 text-sm">{t('btn_close')}</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
