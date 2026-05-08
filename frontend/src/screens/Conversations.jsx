import React from 'react'
import ChatInterface from '../components/ChatInterface.jsx'
import { ToastProvider } from '../components/Toast.jsx'

export default function Conversations() {
  return (
    <ToastProvider>
      <div className="h-full">
        <ChatInterface />
      </div>
    </ToastProvider>
  )
}
