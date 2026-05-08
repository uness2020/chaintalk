import React, { useState, useRef, useEffect } from 'react'
import { useLang } from '../context/LangContext.jsx'
import { useWallet } from '../context/WalletContext.jsx'
import Avatar from '../components/Avatar.jsx'
import QuoteCard from '../components/QuoteCard.jsx'
import { QuoteModal, InvoiceModal, PaymentModal, ContractsModal, ShippingModal } from '../components/Modals.jsx'
import { getNow } from '../utils/format.js'

const INITIAL_MESSAGES = [
  { id: 1, sender: 'SJ', name: 'Sarah Jenkins (TechSolutions)', text: 'msg1', time: '10:15 AM', own: false },
  { id: 2, sender: 'AC', name: 'Alex Chen', text: 'msg2', time: '10:16 AM', own: true },
  { id: 3, sender: 'SJ', name: 'Sarah Jenkins', text: 'msg3', time: '10:18 AM', own: false },
  {
    id: 4, sender: 'SJ', type: 'quote', time: '10:18 AM', own: false,
    quote: { ref: 'Quote #QT-2024-1102', detail: '200× ARMv9 Processors @ $150.00 ea.', total: 30000, currency: 'BUSD' }
  },
]

export default function ChatScreen() {
  const { t } = useLang()
  const { account, connect, formatAddress } = useWallet()
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [modal, setModal] = useState(null)
  const [walletBal, setWalletBal] = useState(48200)
  const msgsEndRef = useRef(null)

  useEffect(() => {
    msgsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const addMessage = (msg) => setMessages(prev => [...prev, { id: Date.now(), ...msg }])

  const sendText = () => {
    if (!input.trim()) return
    addMessage({ sender: 'AC', own: true, text: input.trim(), time: getNow() })
    setInput('')
  }

  const handlePaymentComplete = ({ hash, escrow, amount }) => {
    setWalletBal(b => b - amount)
    if (!escrow) {
      setTimeout(() => {
        addMessage({ sender: 'SJ', name: 'Sarah Jenkins', own: false, time: getNow(), type: 'payment_received' })
      }, 2500)
    }
  }

  const handleSendQuote = (data) => {
    addMessage({
      sender: 'SJ', name: 'Sarah Jenkins', own: false, time: getNow(), type: 'quote',
      quote: {
        ref: `Quote #QT-${Date.now().toString().slice(-6)}`,
        detail: `${data.qty}× ${data.desc} @ $${data.price.toFixed(2)} ea.`,
        total: data.total, currency: 'BUSD',
      }
    })
  }

  const handleInvoiceGenerate = () => {
    addMessage({ sender: 'SJ', name: 'Sarah Jenkins', own: false, time: getNow(), type: 'doc_chips',
      chips: ['Invoice #INV-2024-NEW', 'Receipt #REC-2024-NEW'] })
  }

  const handlePaymentInitiate = () => {
    addMessage({ sender: 'AC', own: true, time: getNow(), text: t('notif_payment_init') })
  }

  const handleContractCreate = (data) => {
    addMessage({ sender: 'SJ', name: 'Sarah Jenkins', own: false, time: getNow(), type: 'contract_chip',
      contractTitle: data.template, counterparty: data.counterparty })
  }

  const handleShippingLink = (data) => {
    addMessage({ sender: 'SJ', name: 'Sarah Jenkins', own: false, time: getNow(), type: 'shipping_chip',
      tracking: data.tracking, carrier: data.carrier })
  }

  const ACTION_BTNS = ['quote', 'invoice', 'payment', 'contracts', 'shipping']

  return (
    <>
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <div className="bg-bg-secondary px-4 py-3 flex items-center gap-2.5 border-b border-[#2d3039] flex-shrink-0">
          <span className="text-text-muted text-lg cursor-pointer">‹</span>
          <Avatar initials="SJ" size="md" online />
          <div className="flex-1">
            <div className="text-sm font-medium text-text-primary">Sarah Jenkins · TechSolutions</div>
            <div className="text-[11px] text-brand-green">{t('online_status')}</div>
          </div>
          <span className="text-text-muted text-sm cursor-pointer hover:text-text-secondary">⌕</span>
          <span className="text-text-muted text-sm cursor-pointer hover:text-text-secondary">⚙</span>
          <Avatar initials="AC" size="sm" />
        </div>

        {/* Wallet strip */}
        <div className="bg-bg-tertiary border-b border-[#2d3039] px-4 py-1.5 flex items-center justify-between flex-shrink-0">
          <span className="text-[11px] text-text-muted">{t('wallet_label')}</span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-text-muted bg-bg-overlay border border-[#2d3039] rounded-full px-2 py-0.5">ETH Mainnet</span>
            <span className={`text-xs font-medium ${walletBal < 48200 ? 'text-brand-amber' : 'text-brand-green'}`}>
              {walletBal.toLocaleString()}.00 BUSD
            </span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-3.5 flex flex-col gap-3">
          {messages.map(msg => (
            <MessageRow key={msg.id} msg={msg} t={t} onPaymentComplete={handlePaymentComplete} />
          ))}
          <div ref={msgsEndRef} />
        </div>

        {/* Action bar */}
        <div className="bg-bg-secondary border-t border-[#2d3039] px-3 py-2 flex gap-2 overflow-x-auto flex-shrink-0" style={{ scrollbarWidth: 'none' }}>
          {ACTION_BTNS.map(btn => (
            <button key={btn} onClick={() => setModal(btn)}
              className="bg-bg-elevated border border-[#2d3039] rounded-full px-3 py-1.5 text-xs text-text-secondary whitespace-nowrap hover:text-text-primary hover:border-brand-blue transition-colors">
              {t('ab_' + btn)}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="bg-bg-secondary px-3 pb-3 pt-1.5 flex items-center gap-2 flex-shrink-0">
          <button onClick={() => setModal('quote')} className="w-8 h-8 rounded-full bg-bg-elevated border border-[#2d3039] flex items-center justify-center text-text-muted hover:text-text-primary hover:border-brand-blue text-lg transition-colors">+</button>
          <input
            className="flex-1 bg-bg-elevated border border-[#2d3039] rounded-full px-4 py-2 text-sm text-text-primary outline-none focus:border-brand-blue transition-colors placeholder:text-text-faint"
            placeholder={t('msg_placeholder')}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') sendText() }}
          />
          <div className="flex gap-2.5 text-text-muted text-sm">
            <span className="cursor-pointer hover:text-text-secondary transition-colors" onClick={() => setModal('payment')}>⛓</span>
            <span className="cursor-pointer hover:text-text-secondary transition-colors">🎤</span>
          </div>
        </div>
      </div>

      {/* Modals */}
      {modal === 'quote'     && <QuoteModal     onClose={() => setModal(null)} onSend={handleSendQuote} />}
      {modal === 'invoice'   && <InvoiceModal   onClose={() => setModal(null)} onGenerate={handleInvoiceGenerate} />}
      {modal === 'payment'   && <PaymentModal   onClose={() => setModal(null)} onInitiate={handlePaymentInitiate} />}
      {modal === 'contracts' && <ContractsModal onClose={() => setModal(null)} onCreate={handleContractCreate} />}
      {modal === 'shipping'  && <ShippingModal  onClose={() => setModal(null)} onLink={handleShippingLink} />}
    </>
  )
}

function MessageRow({ msg, t, onPaymentComplete }) {
  const isOwn = msg.own

  if (msg.type === 'quote') {
    return (
      <div className="flex gap-2 items-start">
        <Avatar initials="SJ" size="sm" />
        <div className="max-w-[88%]">
          {msg.name && <div className="text-[11px] text-text-secondary mb-1 font-medium">{msg.name}</div>}
          <QuoteCard quote={msg.quote} onPaymentComplete={onPaymentComplete} />
          <div className="text-[10px] text-text-faint mt-1 text-right">{msg.time}</div>
        </div>
      </div>
    )
  }

  if (msg.type === 'payment_received') {
    return (
      <div className="flex gap-2 items-start">
        <Avatar initials="SJ" size="sm" />
        <div className="bg-bg-tertiary rounded-xl px-3 py-2.5 max-w-[82%]">
          <div className="text-[11px] text-text-secondary mb-1 font-medium">Sarah Jenkins</div>
          <div className="text-xs text-text-primary mb-2">{t('payment_received_msg')}</div>
          <div className="flex flex-wrap gap-1.5">
            <span className="chip chip-success">{t('chip_invoice')}</span>
            <span className="chip chip-success">{t('chip_receipt')}</span>
            <span className="chip">{t('chip_packing')}</span>
          </div>
          <div className="text-[10px] text-text-faint mt-2 text-right">{msg.time}</div>
        </div>
      </div>
    )
  }

  if (msg.type === 'doc_chips' || msg.type === 'contract_chip' || msg.type === 'shipping_chip') {
    return (
      <div className="flex gap-2 items-start">
        <Avatar initials="SJ" size="sm" />
        <div className="bg-bg-tertiary rounded-xl px-3 py-2.5 max-w-[82%]">
          {msg.name && <div className="text-[11px] text-text-secondary mb-1 font-medium">{msg.name}</div>}
          {msg.type === 'doc_chips' && (
            <div className="flex flex-wrap gap-1.5">
              {msg.chips?.map(c => <span key={c} className="chip chip-success">{c}</span>)}
            </div>
          )}
          {msg.type === 'contract_chip' && (
            <div className="text-xs text-text-primary">
              Contract <span className="text-blue-300">{msg.contractTitle}</span> created{msg.counterparty ? ` with ${msg.counterparty}` : ''} — awaiting signatures ⛓
            </div>
          )}
          {msg.type === 'shipping_chip' && (
            <div className="text-xs text-text-primary">
              Tracking <span className="text-blue-300">{msg.tracking}</span> via {msg.carrier} linked to transaction ✓
            </div>
          )}
          <div className="text-[10px] text-text-faint mt-2 text-right">{msg.time}</div>
        </div>
      </div>
    )
  }

  // Plain text message
  const text = msg.text?.startsWith('msg') ? t(msg.text) : msg.text
  return (
    <div className={`flex gap-2 items-start ${isOwn ? 'flex-row-reverse' : ''}`}>
      <Avatar initials={msg.sender} size="sm" />
      <div className={`rounded-xl px-3 py-2.5 max-w-[82%] ${isOwn ? 'bg-bg-elevated' : 'bg-bg-tertiary'}`}>
        {!isOwn && msg.name && <div className="text-[11px] text-text-secondary mb-1 font-medium">{msg.name}</div>}
        <div className="text-xs text-text-primary leading-relaxed">{text}</div>
        <div className="text-[10px] text-text-faint mt-1 text-right">{msg.time}</div>
      </div>
    </div>
  )
}
