import React from 'react'

const colorMap = {
  SJ: 'bg-cyan-800', AC: 'bg-indigo-700',
  MN: 'bg-amber-700', RK: 'bg-rose-800',
}

export default function Avatar({ initials, size = 'md', online = false }) {
  const sizes = { sm: 'w-6 h-6 text-[9px]', md: 'w-8 h-8 text-xs', lg: 'w-10 h-10 text-sm' }
  const bg = colorMap[initials] || 'bg-indigo-600'
  return (
    <div className="relative flex-shrink-0">
      <div className={`${sizes[size]} ${bg} rounded-full flex items-center justify-center font-medium text-white`}>
        {initials}
      </div>
      {online && (
        <span className="absolute bottom-0 right-0 w-2 h-2 bg-brand-green rounded-full border border-bg-primary" />
      )}
    </div>
  )
}
