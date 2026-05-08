import { useState, useEffect, useCallback } from 'react'
import api from '../utils/api.js'

export function useTransactions({ status = 'all', search = '', limit = 20 } = {}) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ limit, offset })
      if (status && status !== 'all') params.set('status', status)
      if (search) params.set('search', search)
      const res = await api.get(`/transactions?${params}`)
      setTransactions(res.data.transactions || [])
      setTotal(res.data.total || 0)
    } catch (err) {
      console.error('Failed to fetch transactions:', err)
    } finally {
      setLoading(false)
    }
  }, [status, search, limit, offset])

  useEffect(() => { fetch() }, [fetch])

  const recordTransaction = useCallback(async (txData) => {
    try {
      const res = await api.post('/transactions', txData)
      setTransactions(prev => [res.data.transaction, ...prev])
      return res.data.transaction
    } catch (err) {
      console.error('Failed to record transaction:', err)
      throw err
    }
  }, [])

  const confirmTransaction = useCallback(async (id, blockData) => {
    try {
      const res = await api.post(`/transactions/${id}/confirm`, blockData)
      setTransactions(prev => prev.map(t => t.id === id ? res.data.transaction : t))
      return res.data.transaction
    } catch (err) {
      console.error('Failed to confirm transaction:', err)
      throw err
    }
  }, [])

  const advanceEscrow = useCallback(async (id) => {
    try {
      const res = await api.post(`/transactions/${id}/escrow/advance`)
      setTransactions(prev => prev.map(t => t.id === id ? res.data.transaction : t))
      return res.data.transaction
    } catch (err) {
      console.error('Failed to advance escrow:', err)
      throw err
    }
  }, [])

  return {
    transactions, loading, total,
    refetch: fetch, recordTransaction, confirmTransaction, advanceEscrow,
    nextPage: () => setOffset(o => o + limit),
    prevPage: () => setOffset(o => Math.max(0, o - limit)),
  }
}
