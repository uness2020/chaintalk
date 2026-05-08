require('dotenv').config()
const bcrypt = require('bcryptjs')
const { pool } = require('./index')

async function seed() {
  console.log('Seeding database…')
  try {
    const hash = await bcrypt.hash('password123', 10)

    await pool.query(`
      INSERT INTO users (id, email, password_hash, name, company, role, wallet_address, avatar_initials)
      VALUES
        ('11111111-1111-1111-1111-111111111111', 'alex@alexcorp.io',       $1, 'Alex Chen',     'AlexCorp Ltd.',       'buyer',    '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', 'AC'),
        ('22222222-2222-2222-2222-222222222222', 'sarah@techsolutions.io', $1, 'Sarah Jenkins', 'TechSolutions Inc.',  'supplier', '0xAbCdEf1234567890AbCdEf1234567890AbCdEf12', 'SJ')
      ON CONFLICT (email) DO NOTHING
    `, [hash])

    await pool.query(`
      INSERT INTO conversations (id, participant_ids)
      VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', ARRAY['11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222']::UUID[])
      ON CONFLICT (id) DO NOTHING
    `)

    await pool.query(`
      INSERT INTO quotes (ref, conversation_id, sender_id, recipient_id, items, total, currency, network, status)
      VALUES (
        'QT-2024-1102',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        '22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111',
        '[{"name":"ARMv9 Processor","qty":200,"unit_price":150}]',
        30000, 'BUSD', 'Ethereum', 'pending'
      ) ON CONFLICT (ref) DO NOTHING
    `)

    await pool.query(`
      INSERT INTO transactions (tx_hash, amount, currency, network, status, from_address, to_address)
      VALUES
        ('0xd4e8f1a2b3c9d5e6f7a8b9c', 12500, 'USDC', 'Polygon', 'confirmed', '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', '0xAbCdEf1234567890AbCdEf1234567890AbCdEf12'),
        ('0x1b2c3d4e5f6a7b8c9d0e1f2',  8750, 'USDT', 'Ethereum', 'escrow',   '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', '0xAbCdEf1234567890AbCdEf1234567890AbCdEf12'),
        ('0xa9b8c7d6e5f4a3b2c1d0e9f',  4200, 'BUSD', 'Base',     'confirmed', '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', '0xAbCdEf1234567890AbCdEf1234567890AbCdEf12'),
        ('0x5f6e7d8c9b0a1f2e3d4c5b6', 95000, 'USDC', 'Ethereum', 'confirmed', '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', '0xAbCdEf1234567890AbCdEf1234567890AbCdEf12')
      ON CONFLICT (tx_hash) DO NOTHING
    `)

    await pool.query(`
      INSERT INTO smart_contracts (type, title, parties, value, currency, status, tx_hash)
      VALUES
        ('supply',  'Standard Supply Agreement',         '[{"name":"TechSolutions Inc."},{"name":"AlexCorp Ltd."}]',  30000, 'BUSD', 'confirmed', '0xcon1a2b3c4d5e6f'),
        ('nda',     'Non-Disclosure Agreement',          '[{"name":"DataCore Systems"},{"name":"AlexCorp Ltd."}]',       0, '',     'confirmed', '0xnda9f8e7d6c5b4'),
        ('escrow',  'Escrow Agreement — SSD Units',      '[{"name":"StoragePro Ltd."},{"name":"AlexCorp Ltd."}]',      8750, 'USDT', 'escrow',    '0xesc3d4e5f6a7b8c'),
        ('service', 'Service Agreement',                 '[{"name":"HPC Solutions"},{"name":"AlexCorp Ltd."}]',       95000, 'USDC', 'confirmed', '0xsvc2c3d4e5f6a7b')
      ON CONFLICT DO NOTHING
    `)

    console.log('✓ Seed complete — users: alex@alexcorp.io / sarah@techsolutions.io (password: password123)')
  } catch (err) {
    console.error('Seed failed:', err)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

seed()
