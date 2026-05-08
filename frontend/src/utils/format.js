export function getNow() {
  const d = new Date()
  const h = d.getHours(), m = d.getMinutes()
  const ap = h < 12 ? 'AM' : 'PM'
  return `${h % 12 || 12}:${m < 10 ? '0' + m : m} ${ap}`
}

export function formatAddress(addr) {
  if (!addr) return ''
  return addr.slice(0, 6) + '…' + addr.slice(-4)
}

export function formatAmount(n) {
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function shortHash(hash) {
  if (!hash || hash.length < 12) return hash
  return hash.slice(0, 8) + '…' + hash.slice(-4)
}

export function randomTxHash() {
  const chars = '0123456789abcdef'
  let h = '0x'
  for (let i = 0; i < 40; i++) h += chars[Math.floor(Math.random() * 16)]
  return h
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
