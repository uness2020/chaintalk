import { ethers } from 'ethers'

// Minimal ABI for ERC-20 token interactions
export const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
]

// ChainTalkPayment ABI
export const PAYMENT_ABI = [
  'function pay(bytes32 quoteRef, address payee, address token, uint256 amount)',
  'function isPaid(bytes32 quoteRef) view returns (bool)',
  'event PaymentMade(bytes32 indexed quoteRef, address indexed payer, address indexed payee, address token, uint256 amount, uint256 fee)',
]

// ChainTalkEscrow ABI
export const ESCROW_ABI = [
  'function fund(bytes32 quoteRef, address seller, address token, uint256 amount)',
  'function confirmShipment(bytes32 quoteRef)',
  'function confirmReceipt(bytes32 quoteRef)',
  'function autoRelease(bytes32 quoteRef)',
  'function dispute(bytes32 quoteRef)',
  'function getEscrow(bytes32 quoteRef) view returns (tuple(bytes32 quoteRef, address buyer, address seller, address token, uint256 amount, uint8 step, uint8 status, uint256 fundedAt, uint256 autoReleaseAt, bool exists))',
  'event EscrowFunded(bytes32 indexed quoteRef, address buyer, address seller, uint256 amount)',
  'event FundsReleased(bytes32 indexed quoteRef, address seller, uint256 amount)',
  'event Disputed(bytes32 indexed quoteRef, address by)',
]

// Known stablecoin addresses per network
export const TOKEN_ADDRESSES = {
  1: { // Ethereum Mainnet
    BUSD: '0x4Fabb145d64652a948d72533023f6E7A623C7C53',
    USDC: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    USDT: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
  },
  137: { // Polygon
    USDC: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    USDT: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
  },
  56: { // BNB Chain
    BUSD: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
    USDT: '0x55d398326f99059fF775485246999027B3197955',
  },
}

/**
 * Encode a quote ref string to bytes32
 */
export function encodeQuoteRef(ref) {
  return ethers.keccak256(ethers.toUtf8Bytes(ref))
}

/**
 * Get token contract instance
 */
export function getTokenContract(address, signer) {
  return new ethers.Contract(address, ERC20_ABI, signer)
}

/**
 * Get payment contract instance
 */
export function getPaymentContract(address, signer) {
  return new ethers.Contract(address, PAYMENT_ABI, signer)
}

/**
 * Get escrow contract instance
 */
export function getEscrowContract(address, signer) {
  return new ethers.Contract(address, ESCROW_ABI, signer)
}

/**
 * Parse token amount from human-readable to BigInt
 */
export async function parseTokenAmount(amount, tokenContract) {
  const decimals = await tokenContract.decimals()
  return ethers.parseUnits(amount.toString(), decimals)
}

/**
 * Format token amount from BigInt to human-readable
 */
export function formatTokenAmount(amount, decimals = 18) {
  return ethers.formatUnits(amount, decimals)
}

/**
 * Estimate gas for a transaction with buffer
 */
export async function estimateGasWithBuffer(contract, method, args, bufferPct = 20) {
  const estimated = await contract[method].estimateGas(...args)
  return estimated * BigInt(100 + bufferPct) / 100n
}

/**
 * Wait for transaction confirmation with timeout
 */
export async function waitForConfirmation(tx, confirmations = 1, timeoutMs = 60000) {
  return Promise.race([
    tx.wait(confirmations),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Transaction confirmation timeout')), timeoutMs)
    ),
  ])
}

/**
 * Get Etherscan link for a transaction
 */
export function getExplorerUrl(txHash, chainId = 1) {
  const explorers = {
    1:     'https://etherscan.io/tx/',
    11155111: 'https://sepolia.etherscan.io/tx/',
    137:   'https://polygonscan.com/tx/',
    8453:  'https://basescan.org/tx/',
    56:    'https://bscscan.com/tx/',
  }
  const base = explorers[chainId] || explorers[1]
  return base + txHash
}
