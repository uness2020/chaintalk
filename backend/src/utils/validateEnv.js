/**
 * Validates environment variables on startup.
 * Logs warnings for missing optional vars, exits for required ones.
 */
function validateEnv() {
  const required = ['JWT_SECRET']
  const recommended = ['DATABASE_URL', 'ETH_RPC_URL', 'POLYGON_RPC_URL', 'CORS_ORIGIN']
  const missing = required.filter(k => !process.env[k])

  if (missing.length) {
    console.error('\n❌  Missing required environment variables:')
    missing.forEach(k => console.error(`    - ${k}`))
    console.error('\n    Copy backend/.env.example to backend/.env and fill in the values.\n')
    process.exit(1)
  }

  const missingRec = recommended.filter(k => !process.env[k])
  if (missingRec.length) {
    console.warn('\n⚠️   Missing recommended environment variables (some features disabled):')
    missingRec.forEach(k => console.warn(`    - ${k}`))
    console.warn()
  }

  if (process.env.JWT_SECRET === 'your_super_secret_jwt_key_change_in_production' &&
      process.env.NODE_ENV === 'production') {
    console.error('\n❌  You must change JWT_SECRET before running in production!\n')
    process.exit(1)
  }
}

module.exports = validateEnv
