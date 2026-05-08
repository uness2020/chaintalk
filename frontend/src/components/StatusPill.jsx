import React from 'react'

const styles = {
  confirmed: 'bg-green-500/10 text-green-400 border-green-500/30',
  escrow:    'bg-purple-500/10 text-purple-300 border-purple-500/30',
  pending:   'bg-amber-500/10 text-amber-300 border-amber-500/30',
  failed:    'bg-red-500/10 text-red-400 border-red-500/30',
}

export default function StatusPill({ status, label }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] border ${styles[status] || styles.pending}`}>
      {label || status}
    </span>
  )
}
