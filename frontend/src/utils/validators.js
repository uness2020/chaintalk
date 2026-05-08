import { ethers } from 'ethers'

export const validators = {
  isWalletAddress(addr) {
    try { return ethers.isAddress(addr) } catch { return false }
  },

  isPositiveNumber(val) {
    const n = parseFloat(val)
    return !isNaN(n) && n > 0
  },

  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  },

  isValidTxHash(hash) {
    return /^0x[a-fA-F0-9]{40,64}$/.test(hash)
  },

  quoteForm({ desc, price, qty }) {
    const errors = {}
    if (!desc?.trim())          errors.desc  = 'Item description is required'
    if (!validators.isPositiveNumber(price)) errors.price = 'Valid price required'
    if (!validators.isPositiveNumber(qty))   errors.qty   = 'Valid quantity required'
    return { valid: Object.keys(errors).length === 0, errors }
  },

  paymentForm({ amount, to }) {
    const errors = {}
    if (!validators.isPositiveNumber(amount))  errors.amount = 'Valid amount required'
    if (!validators.isWalletAddress(to))        errors.to     = 'Valid wallet address required'
    return { valid: Object.keys(errors).length === 0, errors }
  },
}
