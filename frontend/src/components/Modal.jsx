import React, { useEffect } from 'react'

export default function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-5"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className={`bg-bg-secondary border border-[#2d3039] rounded-xl p-5 w-full ${wide ? 'max-w-lg' : 'max-w-sm'} max-h-[90vh] overflow-y-auto`}>
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm font-medium text-text-primary">{title}</span>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary text-xl leading-none transition-colors">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}
