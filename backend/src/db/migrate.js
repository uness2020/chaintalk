require('dotenv').config()
const { pool } = require('./index')

const migrations = `
-- Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  name VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  role VARCHAR(50) DEFAULT 'buyer',
  wallet_address VARCHAR(42),
  avatar_initials VARCHAR(4),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Conversations
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_ids UUID[] NOT NULL,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES users(id),
  type VARCHAR(50) DEFAULT 'text',
  content TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at DESC);

-- Products
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(255) PRIMARY KEY,
  company_address VARCHAR(42) NOT NULL,
  ipfs_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(20, 6) NOT NULL,
  currency VARCHAR(20) DEFAULT 'USD',
  category VARCHAR(100),
  availability BOOLEAN DEFAULT true,
  min_order_quantity INTEGER DEFAULT 1,
  max_order_quantity INTEGER,
  stock_quantity INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_products_company ON products(company_address);
CREATE INDEX IF NOT EXISTS idx_products_availability ON products(availability);

-- Quotes
CREATE TABLE IF NOT EXISTS quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ref VARCHAR(50) UNIQUE NOT NULL,
  conversation_id UUID REFERENCES conversations(id),
  sender_id UUID REFERENCES users(id),
  recipient_id UUID REFERENCES users(id),
  items JSONB NOT NULL DEFAULT '[]',
  total DECIMAL(20, 6) NOT NULL,
  currency VARCHAR(20) NOT NULL DEFAULT 'BUSD',
  network VARCHAR(50) NOT NULL DEFAULT 'Ethereum',
  use_escrow BOOLEAN DEFAULT false,
  status VARCHAR(50) DEFAULT 'pending',
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transactions
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id UUID REFERENCES quotes(id),
  tx_hash VARCHAR(100) UNIQUE,
  block_number BIGINT,
  from_address VARCHAR(42),
  to_address VARCHAR(42),
  amount DECIMAL(20, 6) NOT NULL,
  currency VARCHAR(20) NOT NULL,
  network VARCHAR(50) NOT NULL,
  gas_used VARCHAR(50),
  gas_price VARCHAR(50),
  status VARCHAR(50) DEFAULT 'pending',
  type VARCHAR(50) DEFAULT 'direct',
  escrow_address VARCHAR(42),
  escrow_step INTEGER DEFAULT 0,
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_transactions_hash ON transactions(tx_hash);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);

-- Documents
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID REFERENCES transactions(id),
  quote_id UUID REFERENCES quotes(id),
  type VARCHAR(50) NOT NULL,
  ref VARCHAR(100),
  file_path TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Smart Contracts
CREATE TABLE IF NOT EXISTS smart_contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_address VARCHAR(42),
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  parties JSONB NOT NULL DEFAULT '[]',
  value DECIMAL(20, 6) DEFAULT 0,
  currency VARCHAR(20),
  network VARCHAR(50) DEFAULT 'Ethereum',
  status VARCHAR(50) DEFAULT 'pending',
  tx_hash VARCHAR(100),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Log
CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID,
  action VARCHAR(100) NOT NULL,
  actor_id UUID REFERENCES users(id),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_log(entity_type, entity_id);
`

async function migrate() {
  console.log('Running migrations…')
  try {
    await pool.query(migrations)
    console.log('✓ Migrations complete')
  } catch (err) {
    console.error('Migration failed:', err)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

migrate()
