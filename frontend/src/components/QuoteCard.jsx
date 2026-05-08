import React, { useState, useEffect } from 'react'
import { useLang } from '../context/LangContext.jsx'
import { useWallet } from '../context/WalletContext.jsx'
import PDFViewer from './PDFViewer.jsx'
import { randomTxHash } from '../utils/format.js'

const ESCROW_STEPS = ['ep_funded', 'ep_shipped', 'ep_received', 'ep_released']

export default function QuoteCard({ quote, onPaymentComplete }) {
  const { t } = useLang()
  const { connect, account, sendTransaction, getGasPrice } = useWallet()
  const [status, setStatus] = useState('idle') // idle | signing | broadcasting | confirming | paid | escrow_funded
  const [escrowMode, setEscrowMode] = useState(false)
  const [escrowStep, setEscrowStep] = useState(0)
  const [gasFee, setGasFee] = useState(null)
  const [txHash, setTxHash] = useState(null)
  const [pdfType, setPdfType] = useState(null)

  useEffect(() => {
    getGasPrice().then(setGasFee)
  }, [getGasPrice])

  const isPaid = status === 'paid' || status === 'escrow_funded'

  const handlePay = async () => {
    if (status !== 'idle') return
    let walletResult = null
    if (!account) {
      walletResult = await connect()
      if (!walletResult) return
    }
    setStatus('signing')
    await delay(900)
    setStatus('broadcasting')
    await delay(1100)
    setStatus('confirming')
    await delay(1300)
    const hash = randomTxHash()
    setTxHash(hash)
    setStatus(escrowMode ? 'escrow_funded' : 'paid')
    if (escrowMode) setEscrowStep(1)
    onPaymentComplete?.({ hash, escrow: escrowMode, amount: quote.total, currency: quote.currency })
  }

  const advanceEscrow = async () => {
    if (escrowStep >= 4) return
    setEscrowStep(s => s + 1)
  }

  const btnLabel = {
    idle: escrowMode ? `FUND ESCROW via Blockchain` : t('btn_pay'),
    signing: t('lang') === 'fr' ? 'Signature…' : 'Signing transaction…',
    broadcasting: 'Broadcasting…',
    confirming: 'Confirming on-chain…',
    paid: `✓ Payment Sent`,
    escrow_funded: `✓ Escrow Funded`,
  }[status]

  const btnStyle = isPaid
    ? 'bg-brand-green text-green-950 cursor-default'
    : status !== 'idle'
    ? 'bg-zinc-600 cursor-wait'
    : escrowMode
    ? 'bg-purple-600 hover:bg-purple-700 text-white'
    : 'bg-brand-blue hover:bg-brand-blue2 text-white'

  return (
    <>
      <div className="bg-bg-primary border border-brand-blue rounded-lg p-3 mt-2 flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <div className="text-xs font-medium text-blue-300">{quote.ref}</div>
          <span className="text-text-muted text-xs cursor-pointer hover:text-brand-blue" title="On-chain reference">⛓</span>
        </div>
        <div className="text-xs text-text-secondary">{quote.detail}</div>
        <div className="text-sm font-medium text-text-primary">Total: {quote.total.toLocaleString()}.00 {quote.currency}</div>

        {/* Escrow toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${escrowMode ? 'bg-purple-500/15 border-purple-500/50 text-purple-300' : 'bg-purple-500/8 border-purple-500/25 text-purple-400'}`}>
            {escrowMode ? t('escrow_contract') || 'Escrow contract' : t('standard_payment')}
          </span>
          {!isPaid && (
            <label className="flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer">
              <input type="checkbox" checked={escrowMode} onChange={e => setEscrowMode(e.target.checked)} className="accent-purple-500" />
              {t('use_escrow')}
            </label>
          )}
        </div>

        {/* Escrow progress */}
        {escrowMode && escrowStep > 0 && (
          <div className="bg-bg-primary border border-purple-500/30 rounded-lg p-2.5">
            <div className="text-[11px] font-medium text-purple-300 mb-2">Escrow · #ESC-2024-1102</div>
            <div className="flex items-center">
              {ESCROW_STEPS.map((step, i) => (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center flex-1">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] border ${
                      i < escrowStep ? 'bg-indigo-600 border-indigo-600 text-white'
                      : i === escrowStep ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                      : 'bg-bg-elevated border-[#2d3039] text-text-muted'
                    }`}>
                      {i < escrowStep ? '✓' : i + 1}
                    </div>
                    <span className={`text-[9px] mt-1 ${i < escrowStep ? 'text-text-secondary' : 'text-text-muted'}`}>{t(step)}</span>
                  </div>
                  {i < 3 && <div className={`flex-1 h-px mb-3 ${i < escrowStep - 1 ? 'bg-indigo-600' : 'bg-[#2d3039]'}`} />}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col gap-1.5 mt-1">
          <button onClick={() => setPdfType('quote')} className="btn-outline text-xs py-2">{t('btn_view_devis')}</button>
          <button
            onClick={() => isPaid ? setPdfType('receipt') : null}
            className={`text-xs py-2 rounded-lg border transition-colors ${isPaid ? 'border-brand-green text-green-400 hover:bg-green-500/8' : 'border-[#2d3039] text-text-secondary cursor-default'}`}
          >
            {isPaid ? `Download Receipt ✓` : t('btn_gen_receipt')}
          </button>
          <button
            onClick={handlePay}
            disabled={isPaid || status !== 'idle'}
            className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors ${btnStyle}`}
          >
            {btnLabel}
          </button>
          <div className="text-[10px] text-center text-text-secondary">
            {isPaid
              ? <span className="text-brand-green">✓ Confirmed · Block 19,824,441 · <a href="https://etherscan.io" target="_blank" rel="noreferrer" className="text-brand-blue">Etherscan ↗</a></span>
              : <>{t('amount_label')} {quote.total.toLocaleString()} {quote.currency} · {t('network_label')} Ethereum · {t('fee_label')} {gasFee ? gasFee.slice(0, 7) + ' ETH' : t('fetching')}</>
            }
          </div>
        </div>

        {/* Post-payment actions */}
        {status === 'paid' && (
          <div className="border-t border-[#2d3039] pt-2 mt-1">
            <div className="text-[10px] text-text-muted font-mono mb-2 break-all">{txHash}</div>
            <div className="flex flex-wrap gap-1.5">
              <button onClick={() => setPdfType('invoice')} className="chip">{t('gen_invoice')}</button>
              <button onClick={() => setPdfType('packing')} className="chip">{t('gen_packing')}</button>
              <button className="chip">{t('gen_track')}</button>
            </div>
          </div>
        )}

        {/* Escrow action */}
        {status === 'escrow_funded' && escrowStep < 4 && (
          <div className="border-t border-[#2d3039] pt-2 mt-1">
            <button onClick={advanceEscrow} className="chip w-full justify-center py-2">{t('confirm_delivery')}</button>
            <button onClick={() => setPdfType('escrow')} className="chip w-full justify-center py-1.5 mt-1">{t('view_escrow_contract')}</button>
          </div>
        )}
      </div>

      {pdfType && (
        <PDFViewer type={pdfType} paid={isPaid} txHash={txHash} onClose={() => setPdfType(null)} />
      )}
    </>
  )
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)) }
