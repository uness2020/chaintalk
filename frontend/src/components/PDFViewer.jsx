import React from 'react'
import Modal from './Modal.jsx'
import { useLang } from '../context/LangContext.jsx'

const DOC_TYPES = {
  quote:   { ref: 'QT-2024-1102' },
  invoice: { ref: 'INV-2024-1102' },
  receipt: { ref: 'REC-2024-1102' },
  packing: { ref: 'PS-2024-1102' },
  escrow:  { ref: 'ESC-2024-1102' },
}

export default function PDFViewer({ type, paid, txHash, onClose }) {
  const { t } = useLang()
  const doc = DOC_TYPES[type] || DOC_TYPES.quote
  const txLine = paid && txHash ? (
    <div className="mt-3 p-2 bg-green-500/8 rounded text-green-400 font-mono text-[10px] leading-relaxed break-all">
      Tx: {txHash}<br />Block: 19,824,441 · ETH Mainnet · Confirmed
    </div>
  ) : (
    <div className="mt-2 text-amber-400 text-[11px]">{t('awaiting_payment')}</div>
  )

  const title = {
    quote: `${t('btn_view_devis')} — #${doc.ref}`,
    invoice: `Invoice — #${doc.ref}`,
    receipt: `Receipt — #${doc.ref}`,
    packing: `Packing Slip — #${doc.ref}`,
    escrow: `Escrow Contract — #${doc.ref}`,
  }[type]

  const handleDownload = () => {
    const content = document.getElementById('pdf-content').innerText
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    a.download = `${doc.ref}.txt`; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Modal title={title} onClose={onClose} wide>
      <div id="pdf-content" className="bg-bg-elevated rounded-lg p-4 text-xs text-text-primary mb-4">
        {/* Header */}
        <div className="flex justify-between mb-3">
          <div>
            <div className="text-brand-blue font-medium text-sm">TechSolutions Inc.</div>
            <div className="text-text-primary font-medium mt-1 uppercase tracking-wide">
              {{ quote:'Devis / Quote', invoice:'Invoice / Facture', receipt:'Receipt / Reçu', packing:'Packing Slip', escrow:'Escrow Agreement' }[type]}
            </div>
            <div className="text-text-muted">#{doc.ref}</div>
          </div>
          <div className="text-right text-text-secondary leading-relaxed">
            Date: Apr 1, 2026<br />
            {type !== 'escrow' && <>Due: Apr 15, 2026<br />{t('net_days')}</>}
          </div>
        </div>

        {/* Parties */}
        {type !== 'escrow' && (
          <div className="flex justify-between mb-3 text-[11px]">
            <div>
              <div className="text-text-muted">{t('from')}</div>
              <div className="text-text-primary mt-1">TechSolutions Inc.<br />sarah@techsolutions.io</div>
            </div>
            <div className="text-right">
              <div className="text-text-muted">{t('to')}</div>
              <div className="text-text-primary mt-1">AlexCorp Ltd.<br />alex@alexcorp.io</div>
            </div>
          </div>
        )}

        {/* Table */}
        {type !== 'escrow' && (
          <table className="w-full mb-3 text-[11px]" style={{ tableLayout: 'fixed' }}>
            <thead>
              <tr className="border-b border-[#2d3039]">
                <th className="text-left text-text-muted py-1">{t('item')}</th>
                <th className="text-right text-text-muted py-1">{t('qty')}</th>
                <th className="text-right text-text-muted py-1">{t('unit')}</th>
                <th className="text-right text-text-muted py-1">{t('total')}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#2d3039]/50">
                <td className="py-1.5">ARMv9 Processor</td>
                <td className="text-right">200</td>
                <td className="text-right">$150.00</td>
                <td className="text-right">$30,000</td>
              </tr>
            </tbody>
          </table>
        )}

        {/* Total */}
        {type !== 'escrow' && (
          <div className="flex justify-between font-medium border-t border-[#2d3039] pt-2">
            <span>{t('grand_total')}</span>
            <span className="text-brand-blue">30,000.00</span>
          </div>
        )}

        {/* Escrow details */}
        {type === 'escrow' && (
          <div className="text-text-secondary leading-relaxed mb-3">
            This agreement holds 30,000 BUSD in escrow pending delivery confirmation of 200× ARMv9 Processors from TechSolutions Inc. to AlexCorp Ltd. Funds release upon buyer confirmation or 14-day auto-release if no dispute.
            <div className="mt-2 font-mono text-[10px] text-text-muted">Contract: 0xesc3d4e5f6a7b8c9d0e1f2a3b · Ethereum Mainnet</div>
          </div>
        )}

        {txLine}

        {/* Signatures */}
        <div className="flex justify-between text-text-muted text-[11px] mt-3 pt-2 border-t border-[#2d3039]">
          <span>{t('seller')}: Sarah Jenkins</span>
          <span>{t('buyer')}: Alex Chen</span>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={handleDownload} className="btn-primary flex-1 text-sm py-2">{t('btn_export')}</button>
        <button onClick={onClose} className="btn-ghost flex-1 text-sm py-2">{t('btn_close')}</button>
      </div>
    </Modal>
  )
}
