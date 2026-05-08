import React from 'react'
import { useLang } from '../context/LangContext.jsx'

const DEFAULT_STEPS = [
  { key: 'processed', icon: '✓', done: true },
  { key: 'pickedup',  icon: '✓', done: true },
  { key: 'transit',   icon: '●', done: false },
  { key: 'delivered', icon: '○', done: false },
]

export default function ShipmentTracker({ tracking, carrier = 'FedEx', txHash, steps = DEFAULT_STEPS }) {
  const { t, lang } = useLang()

  const labels = {
    en: { processed: 'Order processed', pickedup: 'Picked up by carrier', transit: 'In transit', delivered: 'Delivered' },
    fr: { processed: 'Commande traitée', pickedup: 'Prise en charge', transit: 'En transit', delivered: 'Livré' },
  }[lang] || {}

  return (
    <div className="bg-bg-elevated rounded-lg p-3 text-xs">
      <div className="flex justify-between mb-3">
        <div className="font-medium text-brand-blue text-sm">{carrier}</div>
        <div className="text-text-muted font-mono">{tracking}</div>
      </div>

      <div className="flex flex-col gap-2 mb-3">
        {steps.map((step, i) => (
          <div key={step.key} className="flex gap-2.5 items-center">
            <span className={`text-sm w-4 text-center flex-shrink-0 ${step.done ? 'text-brand-green' : 'text-brand-amber'}`}>
              {step.icon}
            </span>
            <span className={step.done ? 'text-text-primary' : 'text-text-secondary'}>
              {labels[step.key] || step.key}
            </span>
          </div>
        ))}
      </div>

      {txHash && (
        <div className="bg-green-500/8 rounded p-2 font-mono text-[10px] text-green-400 break-all leading-relaxed">
          {lang === 'fr' ? 'Transaction liée' : 'Linked Tx'}: {txHash}
        </div>
      )}
    </div>
  )
}
