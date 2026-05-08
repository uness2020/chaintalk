const isDev = process.env.NODE_ENV !== 'production'

const logger = {
  info:  (...args) => console.log('[INFO] ', ...args),
  warn:  (...args) => console.warn('[WARN] ', ...args),
  error: (...args) => console.error('[ERROR]', ...args),
  debug: (...args) => { if (isDev) console.log('[DEBUG]', ...args) },
  socket: (...args) => { if (isDev) console.log('[SOCKET]', ...args) },
  db:     (...args) => { if (isDev) console.log('[DB]   ', ...args) },
  chain:  (...args) => console.log('[CHAIN]', ...args),
}

module.exports = logger
