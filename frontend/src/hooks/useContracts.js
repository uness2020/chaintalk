import { useState, useEffect, useCallback } from 'react'
import api from '../utils/api.js'

export function useContracts() {
  const [contracts, setContracts] = useState([])
  const [loading, setLoading] = useState(false)

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/contracts')
      setContracts(res.data.contracts || [])
    } catch (err) {
      console.error('Failed to fetch contracts:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const createContract = useCallback(async (data) => {
    try {
      const res = await api.post('/contracts', data)
      setContracts(prev => [res.data.contract, ...prev])
      return res.data.contract
    } catch (err) {
      console.error('Failed to create contract:', err)
      throw err
    }
  }, [])

  const updateStatus = useCallback(async (id, statusData) => {
    try {
      const res = await api.patch(`/contracts/${id}/status`, statusData)
      setContracts(prev => prev.map(c => c.id === id ? res.data.contract : c))
      return res.data.contract
    } catch (err) {
      console.error('Failed to update contract:', err)
      throw err
    }
  }, [])

  return { contracts, loading, refetch: fetch, createContract, updateStatus }
}
