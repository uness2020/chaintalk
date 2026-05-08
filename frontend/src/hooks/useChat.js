import { useState, useEffect, useCallback, useRef } from 'react'
import { useSocket } from '../context/SocketContext.jsx'
import api from '../utils/api.js'
import { getNow } from '../utils/format.js'

export function useChat(conversationId) {
  const { on, emit } = useSocket()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [typing, setTyping] = useState(false)
  const typingTimer = useRef(null)

  // Load message history
  useEffect(() => {
    if (!conversationId) return
    setLoading(true)
    api.get(`/chat/conversations/${conversationId}/messages`)
      .then(res => setMessages(res.data.messages || []))
      .catch(err => console.error('Failed to load messages:', err))
      .finally(() => setLoading(false))
  }, [conversationId])

  // Join socket room
  useEffect(() => {
    if (!conversationId) return
    emit('join:conversation', conversationId)
    return () => emit('leave:conversation', conversationId)
  }, [conversationId, emit])

  // Listen for new messages
  useEffect(() => {
    const unsub = on('message:new', (msg) => {
      setMessages(prev => [...prev, { ...msg, time: getNow() }])
    })
    return unsub
  }, [on])

  // Listen for typing
  useEffect(() => {
    const unsub = on('typing:start', ({ userId }) => {
      setTyping(true)
    })
    const unsub2 = on('typing:stop', () => setTyping(false))
    return () => { unsub?.(); unsub2?.() }
  }, [on])

  // Listen for transaction confirmations
  useEffect(() => {
    const unsub = on('transaction:confirmed', (data) => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'transaction',
        content: `Transaction confirmed ✓`,
        metadata: data,
        time: getNow(),
      }])
    })
    return unsub
  }, [on])

  // Send a text message
  const sendMessage = useCallback((content, type = 'text', metadata = {}) => {
    if (!content?.trim() && type === 'text') return
    const optimistic = {
      id: `opt-${Date.now()}`,
      type,
      content,
      metadata,
      own: true,
      time: getNow(),
      pending: true,
    }
    setMessages(prev => [...prev, optimistic])
    emit('message:send', { conversationId, type, content, metadata })
  }, [conversationId, emit])

  // Notify typing
  const notifyTyping = useCallback(() => {
    emit('typing:start', { conversationId })
    clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => {
      emit('typing:stop', { conversationId })
    }, 1500)
  }, [conversationId, emit])

  // Send a quote object via socket
  const sendQuote = useCallback((quoteData) => {
    emit('quote:send', { conversationId, quoteData })
  }, [conversationId, emit])

  // Notify transaction confirmed
  const notifyTxConfirmed = useCallback((txData) => {
    emit('transaction:confirmed', { conversationId, ...txData })
  }, [conversationId, emit])

  return {
    messages, loading, typing,
    sendMessage, notifyTyping, sendQuote, notifyTxConfirmed,
  }
}
