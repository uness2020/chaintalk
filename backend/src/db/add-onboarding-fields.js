const { query } = require('./index')

async function addOnboardingFields() {
  try {
    console.log('Adding onboarding fields to users table...')
    
    // Add onboarded column
    await query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarded BOOLEAN DEFAULT FALSE
    `)
    
    // Add business fields
    await query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS business_name VARCHAR(255)
    `)
    
    await query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS business_description TEXT
    `)
    
    await query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS industry VARCHAR(100)
    `)
    
    await query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS location VARCHAR(255)
    `)
    
    // Update existing users to be considered onboarded
    await query(`
      UPDATE users SET onboarded = true WHERE onboarded IS NULL
    `)
    
    console.log('✅ Onboarding fields added successfully')
    process.exit(0)
  } catch (error) {
    console.error('❌ Error adding onboarding fields:', error)
    process.exit(1)
  }
}

addOnboardingFields()
