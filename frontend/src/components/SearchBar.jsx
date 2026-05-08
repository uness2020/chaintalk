import React from 'react'

export default function SearchBar({ value, onChange, placeholder = 'Search…', className = '' }) {
  return (
    <div className={`flex items-center gap-2 bg-bg-elevated border border-[#2d3039] rounded-lg px-3 py-2 focus-within:border-brand-blue transition-colors ${className}`}>
      <span className="text-text-muted text-sm flex-shrink-0">⌕</span>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent outline-none text-sm text-text-primary placeholder:text-text-faint"
      />
      {value && (
        <button onClick={() => onChange('')} className="text-text-muted hover:text-text-secondary text-xs transition-colors">✕</button>
      )}
    </div>
  )
}
