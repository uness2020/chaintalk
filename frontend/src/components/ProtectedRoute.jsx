import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-bg-primary">
      <div className="text-text-muted text-sm">Loading…</div>
    </div>
  )
  if (!user) return <Navigate to="/" replace />
  return children
}
