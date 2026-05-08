import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext.jsx'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const { user } = useAuth()
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!user) return
    const token = localStorage.getItem('ct_token')
    console.log('[Socket] Connecting with token:', token ? 'present' : 'missing')
    
    socketRef.current = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001', {
      auth: { token },
      transports: ['websocket'],
    })
    
    socketRef.current.on('connect', () => {
      console.log('[Socket] Connected successfully')
      setConnected(true)
    })
    
    socketRef.current.on('disconnect', () => {
      console.log('[Socket] Disconnected')
      setConnected(false)
    })
    
    socketRef.current.on('connect_error', (error) => {
      console.log('[Socket] Connection error:', error.message)
      setConnected(false)
    })
    
    return () => {
      socketRef.current?.disconnect()
      setConnected(false)
    }
  }, [user])

  const emit = (event, data) => socketRef.current?.emit(event, data)
  const on = (event, handler) => {
    socketRef.current?.on(event, handler)
    return () => socketRef.current?.off(event, handler)
  }

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected, emit, on }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
