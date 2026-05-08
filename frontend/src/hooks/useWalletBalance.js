import { useState, useEffect, useCallback } from 'react'
import api from '../utils/api.js'
import { useWallet } from '../context/WalletContext.jsx'

export function useWalletBalance() {
  const { account } = useWallet()
  const [balances, setBalances] = useState({ ETH: '0', BUSD: '0', USDC: '0', USDT: '0' })
  const [history, setHistory] = useState([])
  const [gasPrice, setGasPrice] = useState('0.005')
  const [loading, setLoading] = useState(false)

  const fetchBalance = useCallback(async (addr) => {
    if (!addr) return
    setLoading(true)
    try {
      const [balRes, gasRes, histRes] = await Promise.all([
        api.get(`/wallet/balance/${addr}`),
        api.get('/wallet/gas-price'),
        api.get(`/wallet/tx-history/${addr}`),
      ])
      setBalances(balRes.data.balances || balRes.data)
      setGasPrice(gasRes.data.gasPrice || '0.005')
      setHistory(histRes.data.transactions || [])
    } catch (err) {
      console.error('Failed to fetch wallet data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const addr = account || '0x71C7656EC7ab88b098defB751B7401B5f6d8976F'
    fetchBalance(addr)
    const interval = setInterval(() => fetchBalance(addr), 30000) // poll every 30s
    return () => clearInterval(interval)
  }, [account, fetchBalance])

  return { balances, history, gasPrice, loading, refetch: fetchBalance }
}
