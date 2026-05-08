import React from 'react'
import Avatar from './Avatar.jsx'

export default function TypingIndicator({ initials = 'SJ' }) {
  return (
    <div className="flex gap-2 items-start">
      <Avatar initials={initials} size="sm" />
      <div className="bg-bg-tertiary rounded-xl px-3 py-2.5">
        <div className="flex gap-1 items-center py-1">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-text-muted"
              style={{ animation: `bounce 1.2s infinite ${i * 0.2}s` }}
            />
          ))}
        </div>
        <style>{`
          @keyframes bounce {
            0%, 80%, 100% { transform: translateY(0); }
            40% { transform: translateY(-5px); }
          }
        `}</style>
      </div>
    </div>
  )
}
