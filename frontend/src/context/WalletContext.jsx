import React, { createContext, useContext, useState, useCallback } from 'react'
import { ethers } from 'ethers'

const WalletContext = createContext(null)

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [chainId, setChainId] = useState(null)
  const [balance, setBalance] = useState('0')
  const [connecting, setConnecting] = useState(false)

  const disconnect = useCallback(() => {
    setAccount(null)
    setProvider(null)
    setSigner(null)
    setChainId(null)
    setBalance('0')
    localStorage.removeItem('wallet_connected')
    if (window.ethereum) {
      // Try to disconnect from MetaMask
      window.ethereum.request({ method: 'wallet_requestPermissions', params: [{ eth_accounts: {} }] })
        .catch(() => {}) // Ignore errors
    }
  }, [])

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      alert('MetaMask not found. Please install MetaMask to use blockchain features.')
      return null
    }
    setConnecting(true)
    try {
      const _provider = new ethers.BrowserProvider(window.ethereum)
      await _provider.send('eth_requestAccounts', [])
      const _signer = await _provider.getSigner()
      const _account = await _signer.getAddress()
      const network = await _provider.getNetwork()
      
      // Try to get balance, but don't fail if RPC errors occur
      let _balance = '0'
      try {
        _balance = await _provider.getBalance(_account)
        _balance = ethers.formatEther(_balance)
      } catch (balanceErr) {
        console.warn('Balance check failed due to RPC issues, continuing without balance:', balanceErr.message)
        _balance = '0'
      }

      setProvider(_provider)
      setSigner(_signer)
      setAccount(_account)
      setChainId(Number(network.chainId))
      setBalance(_balance)

      window.ethereum.on('accountsChanged', (accounts) => {
        setAccount(accounts[0] || null)
      })
      window.ethereum.on('chainChanged', () => window.location.reload())

      return { provider: _provider, signer: _signer, account: _account }
    } catch (err) {
      console.error('Wallet connection failed:', err)
      
      // Handle specific RPC errors
      if (err.message.includes('RPC endpoint returned too many errors')) {
        throw new Error('MetaMask RPC is experiencing issues. Please try again in a few minutes or switch to a different network in MetaMask.')
      }
      
      throw err
    } finally {
      setConnecting(false)
    }
  }, [])

  const signMessage = useCallback(async (message) => {
    if (!signer) throw new Error('Wallet not connected')
    return signer.signMessage(message)
  }, [signer])

  const sendTransaction = useCallback(async ({ to, amount, tokenAddress }) => {
    if (!signer) throw new Error('Wallet not connected')
    // For ETH transfers
    if (!tokenAddress) {
      const tx = await signer.sendTransaction({
        to,
        value: ethers.parseEther(amount.toString()),
      })
      return tx
    }
    // For ERC-20 token transfers (BUSD/USDC/USDT)
    const erc20Abi = [
      'function transfer(address to, uint256 amount) returns (bool)',
      'function decimals() view returns (uint8)',
    ]
    const token = new ethers.Contract(tokenAddress, erc20Abi, signer)
    const decimals = await token.decimals()
    const parsedAmount = ethers.parseUnits(amount.toString(), decimals)
    const tx = await token.transfer(to, parsedAmount)
    return tx
  }, [signer])

  const getGasPrice = useCallback(async () => {
    if (!provider) return '0.005'
    try {
      const feeData = await provider.getFeeData()
      return ethers.formatEther(feeData.gasPrice * 21000n)
    } catch {
      return '0.005'
    }
  }, [provider])

  const formatAddress = (addr) => {
    if (!addr) return ''
    return addr.slice(0, 6) + '…' + addr.slice(-4)
  }

  return (
    <WalletContext.Provider value={{
      account, 
      provider, 
      signer, 
      chainId, 
      balance, 
      connecting, 
      connect, 
      disconnect,
      signMessage, 
      sendTransaction, 
      getGasPrice, 
      formatAddress,
    }}>
      {children}
    </WalletContext.Provider>
  )
}

export const useWallet = () => useContext(WalletContext)
