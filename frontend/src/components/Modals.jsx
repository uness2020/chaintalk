import React, { useState } from 'react'
import Modal from './Modal.jsx'
import { useLang } from '../context/LangContext.jsx'

// ── Quote Modal ──────────────────────────────────────────────────────────────
export function QuoteModal({ onClose, onSend }) {
  const { t } = useLang()
  const [form, setForm] = useState({ desc: '', price: '', qty: '', coin: 'BUSD / ETH', network: 'Ethereum Mainnet' })
  const total = (parseFloat(form.price) || 0) * (parseFloat(form.qty) || 0)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSend = () => {
    if (!form.desc || !form.price || !form.qty) return
    onSend({ desc: form.desc, price: parseFloat(form.price), qty: parseFloat(form.qty), total, coin: form.coin, network: form.network })
    onClose()
  }

  return (
    <Modal title={t('m_quote')} onClose={onClose}>
      <label className="label">{t('item_desc')}</label>
      <input className="input mb-3" placeholder="e.g. ARMv9 Processors" value={form.desc} onChange={set('desc')} />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">{t('price_unit')}</label>
          <input className="input mb-3" type="number" placeholder="150.00" value={form.price} onChange={set('price')} />
        </div>
        <div>
          <label className="label">{t('quantity')}</label>
          <input className="input mb-3" type="number" placeholder="200" value={form.qty} onChange={set('qty')} />
        </div>
      </div>
      <label className="label">{t('stablecoin')}</label>
      <select className="input mb-3" value={form.coin} onChange={set('coin')}>
        <option>BUSD / ETH</option><option>USDC / ETH</option><option>USDT / ETH</option><option>USDC / Polygon</option>
      </select>
      <label className="label">{t('network')}</label>
      <select className="input mb-3" value={form.network} onChange={set('network')}>
        <option>Ethereum Mainnet</option><option>Polygon</option><option>Base</option><option>BNB Chain</option>
      </select>
      <div className="bg-bg-elevated rounded-lg px-3 py-2 text-xs text-text-secondary mb-4 min-h-9">
        {total > 0 ? `${t('total')}: ${total.toLocaleString()} BUSD · Gas est: 0.005 ETH` : t('fill_preview')}
      </div>
      <button onClick={handleSend} className="btn-primary w-full py-2.5 text-sm">{t('btn_send_quote')}</button>
      <button onClick={onClose} className="btn-ghost w-full py-2 text-sm mt-2">{t('btn_cancel')}</button>
    </Modal>
  )
}

// ── Invoice Modal ────────────────────────────────────────────────────────────
export function InvoiceModal({ onClose, onGenerate }) {
  const { t } = useLang()
  const [form, setForm] = useState({ ref: '', dueDate: '', tax: '', notes: '' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const tax = parseFloat(form.tax) || 0
  const taxAmt = 30000 * tax / 100
  const grandTotal = 30000 + taxAmt

  return (
    <Modal title={t('m_invoice')} onClose={onClose}>
      <label className="label">{t('reference')}</label>
      <input className="input mb-3" placeholder="QT-2024-1102" value={form.ref} onChange={set('ref')} />
      <label className="label">{t('due_date')}</label>
      <input className="input mb-3" type="date" value={form.dueDate} onChange={set('dueDate')} />
      <label className="label">{t('tax_rate')}</label>
      <input className="input mb-3" type="number" placeholder="0" value={form.tax} onChange={set('tax')} />
      <div className="bg-bg-elevated rounded-lg px-3 py-2 text-xs text-text-secondary mb-3">
        Tax: ${taxAmt.toFixed(2)} — Grand Total: ${grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })} BUSD
      </div>
      <label className="label">{t('notes')}</label>
      <input className="input mb-4" placeholder={t('notes_ph')} value={form.notes} onChange={set('notes')} />
      <button onClick={() => { onGenerate?.(form); onClose() }} className="btn-primary w-full py-2.5 text-sm">{t('btn_gen_invoice')}</button>
      <button onClick={onClose} className="btn-ghost w-full py-2 text-sm mt-2">{t('btn_cancel')}</button>
    </Modal>
  )
}

// ── Payment Modal ────────────────────────────────────────────────────────────
export function PaymentModal({ onClose, onInitiate }) {
  const { t } = useLang()
  const [form, setForm] = useState({ amount: '', to: '', network: 'Ethereum' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <Modal title={t('m_payment')} onClose={onClose}>
      <label className="label">{t('amt_busd')}</label>
      <input className="input mb-3" type="number" placeholder="30000" value={form.amount} onChange={set('amount')} />
      <label className="label">{t('to_wallet')}</label>
      <input className="input mb-3 font-mono text-xs" placeholder="0x…" value={form.to} onChange={set('to')} />
      <label className="label">{t('network')}</label>
      <select className="input mb-3" value={form.network} onChange={set('network')}>
        <option>Ethereum</option><option>Polygon</option><option>Base</option><option>BNB Chain</option>
      </select>
      <div className="bg-blue-500/8 border border-blue-500/25 rounded-lg px-3 py-2 text-xs text-blue-300 mb-3 leading-relaxed">
        {t('gas_info')}<br />
        {form.amount ? `You send: ${parseFloat(form.amount).toLocaleString()} BUSD` : ''}
      </div>
      <div className="bg-amber-500/8 border border-amber-500/25 rounded-lg px-3 py-2 text-xs text-amber-300 mb-4 leading-relaxed">
        {t('irrev_warn')}
      </div>
      <button onClick={() => { onInitiate?.(form); onClose() }} className="btn-primary w-full py-2.5 text-sm">{t('btn_initiate')}</button>
      <button onClick={onClose} className="btn-ghost w-full py-2 text-sm mt-2">{t('btn_cancel')}</button>
    </Modal>
  )
}

// ── Contracts Modal ──────────────────────────────────────────────────────────
export function ContractsModal({ onClose, onCreate }) {
  const { t, lang } = useLang()
  const [form, setForm] = useState({ template: 'Standard Supply Agreement', counterparty: '', value: '', duration: '30 days' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const templates = lang === 'fr'
    ? ['Accord de Fourniture Standard', 'NDA', 'Accord de Service', "Contrat d'Entiercement"]
    : ['Standard Supply Agreement', 'NDA', 'Service Agreement', 'Escrow Agreement']
  const durations = lang === 'fr'
    ? ['30 jours', '60 jours', '90 jours', '1 an', 'Indéterminé']
    : ['30 days', '60 days', '90 days', '1 year', 'Ongoing']

  return (
    <Modal title={t('m_contracts')} onClose={onClose}>
      <label className="label">{t('template')}</label>
      <select className="input mb-3" value={form.template} onChange={set('template')}>
        {templates.map(tp => <option key={tp}>{tp}</option>)}
      </select>
      <label className="label">{t('counterparty')}</label>
      <input className="input mb-3" placeholder={t('company_ph')} value={form.counterparty} onChange={set('counterparty')} />
      <label className="label">{t('contract_value')}</label>
      <input className="input mb-3" type="number" placeholder="0" value={form.value} onChange={set('value')} />
      <label className="label">{t('duration')}</label>
      <select className="input mb-3" value={form.duration} onChange={set('duration')}>
        {durations.map(d => <option key={d}>{d}</option>)}
      </select>
      <div className="bg-blue-500/8 border border-blue-500/25 rounded-lg px-3 py-2 text-xs text-blue-300 mb-4 leading-relaxed">
        {t('escrow_info')}
      </div>
      <button onClick={() => { onCreate?.(form); onClose() }} className="btn-primary w-full py-2.5 text-sm">{t('btn_create_contract')}</button>
      <button onClick={onClose} className="btn-ghost w-full py-2 text-sm mt-2">{t('btn_cancel')}</button>
    </Modal>
  )
}

// ── Shipping Modal ───────────────────────────────────────────────────────────
export function ShippingModal({ onClose, onLink }) {
  const { t } = useLang()
  const [form, setForm] = useState({ tracking: '', carrier: 'FedEx', txHash: '', deliveryDate: '' })
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <Modal title={t('m_shipping')} onClose={onClose}>
      <label className="label">{t('tracking_num')}</label>
      <input className="input mb-3" placeholder="FedEx / DHL / UPS…" value={form.tracking} onChange={set('tracking')} />
      <label className="label">{t('carrier')}</label>
      <select className="input mb-3" value={form.carrier} onChange={set('carrier')}>
        <option>FedEx</option><option>DHL</option><option>UPS</option><option>USPS</option><option>DPD</option>
      </select>
      <label className="label">{t('linked_tx')}</label>
      <input className="input mb-3 font-mono text-xs" placeholder="0x8a3f…" value={form.txHash} onChange={set('txHash')} />
      <label className="label">{t('est_delivery')}</label>
      <input className="input mb-4" type="date" value={form.deliveryDate} onChange={set('deliveryDate')} />
      <button onClick={() => { onLink?.(form); onClose() }} className="btn-primary w-full py-2.5 text-sm">{t('btn_link_shipping')}</button>
      <button onClick={onClose} className="btn-ghost w-full py-2 text-sm mt-2">{t('btn_cancel')}</button>
    </Modal>
  )
}
