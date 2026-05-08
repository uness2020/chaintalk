import { useState, useCallback } from 'react'
import api from '../utils/api.js'

export function useQuotes() {
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchByConversation = useCallback(async (conversationId) => {
    setLoading(true)
    try {
      const res = await api.get(`/quotes?conversationId=${conversationId}`)
      setQuotes(res.data.quotes || [])
      return res.data.quotes
    } catch (err) {
      console.error('Failed to fetch quotes:', err)
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  const createQuote = useCallback(async (quoteData) => {
    try {
      const res = await api.post('/quotes', quoteData)
      setQuotes(prev => [res.data.quote, ...prev])
      return res.data.quote
    } catch (err) {
      console.error('Failed to create quote:', err)
      throw err
    }
  }, [])

  const updateQuoteStatus = useCallback(async (id, status) => {
    try {
      const res = await api.patch(`/quotes/${id}/status`, { status })
      setQuotes(prev => prev.map(q => q.id === id ? res.data.quote : q))
      return res.data.quote
    } catch (err) {
      console.error('Failed to update quote status:', err)
      throw err
    }
  }, [])

  return { quotes, loading, fetchByConversation, createQuote, updateQuoteStatus }
}
