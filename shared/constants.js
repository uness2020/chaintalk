// Shared constants across frontend and backend

const NETWORKS = {
  ethereum: { chainId: 1,       name: 'Ethereum Mainnet', symbol: 'ETH', explorer: 'https://etherscan.io' },
  sepolia:  { chainId: 11155111,name: 'Sepolia Testnet',  symbol: 'ETH', explorer: 'https://sepolia.etherscan.io' },
  polygon:  { chainId: 137,     name: 'Polygon',          symbol: 'MATIC',explorer: 'https://polygonscan.com' },
  base:     { chainId: 8453,    name: 'Base',             symbol: 'ETH', explorer: 'https://basescan.org' },
  bnb:      { chainId: 56,      name: 'BNB Chain',        symbol: 'BNB', explorer: 'https://bscscan.com' },
}

const STABLECOINS = {
  BUSD: { decimals: 18 },
  USDC: { decimals: 6 },
  USDT: { decimals: 6 },
}

const DOCUMENT_TYPES = ['quote', 'invoice', 'receipt', 'packing', 'escrow']

const TRANSACTION_STATUSES = ['pending', 'confirmed', 'escrow', 'failed']

const ESCROW_STEPS = {
  0: 'funded',
  1: 'shipped',
  2: 'received',
  3: 'released',
}

const CONTRACT_TYPES = ['supply', 'nda', 'service', 'escrow']

module.exports = { NETWORKS, STABLECOINS, DOCUMENT_TYPES, TRANSACTION_STATUSES, ESCROW_STEPS, CONTRACT_TYPES }
