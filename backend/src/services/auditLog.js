const { query } = require('../db')

const AuditLog = {
  /**
   * Record an auditable action.
   * @param {object} opts
   * @param {string} opts.entityType  - e.g. 'transaction', 'quote', 'contract', 'user'
   * @param {string} opts.entityId    - UUID of the entity
   * @param {string} opts.action      - e.g. 'payment.confirmed', 'escrow.funded', 'quote.created'
   * @param {string} opts.actorId     - UUID of the user performing the action
   * @param {object} opts.metadata    - Additional context (txHash, amount, etc.)
   */
  async record({ entityType, entityId, action, actorId, metadata = {} }) {
    try {
      await query(
        `INSERT INTO audit_log (entity_type, entity_id, action, actor_id, metadata)
         VALUES ($1, $2, $3, $4, $5)`,
        [entityType, entityId, action, actorId || null, JSON.stringify(metadata)]
      )
    } catch (err) {
      // Never throw from audit logging — it must not break the main flow
      console.error('[AuditLog] Failed to record:', action, err.message)
    }
  },

  async query({ entityType, entityId, limit = 50 } = {}) {
    let sql = 'SELECT al.*, u.name AS actor_name FROM audit_log al LEFT JOIN users u ON u.id = al.actor_id WHERE 1=1'
    const params = []
    if (entityType) { params.push(entityType); sql += ` AND al.entity_type = $${params.length}` }
    if (entityId)   { params.push(entityId);   sql += ` AND al.entity_id = $${params.length}` }
    params.push(limit)
    sql += ` ORDER BY al.created_at DESC LIMIT $${params.length}`
    const res = await query(sql, params)
    return res.rows
  },
}

// Shorthand helpers
AuditLog.paymentConfirmed  = (actorId, txId, meta) => AuditLog.record({ entityType:'transaction', entityId:txId, action:'payment.confirmed',  actorId, metadata:meta })
AuditLog.escrowFunded      = (actorId, txId, meta) => AuditLog.record({ entityType:'transaction', entityId:txId, action:'escrow.funded',       actorId, metadata:meta })
AuditLog.escrowAdvanced    = (actorId, txId, meta) => AuditLog.record({ entityType:'transaction', entityId:txId, action:'escrow.advanced',     actorId, metadata:meta })
AuditLog.quoteCreated      = (actorId, qId,  meta) => AuditLog.record({ entityType:'quote',       entityId:qId,  action:'quote.created',       actorId, metadata:meta })
AuditLog.contractCreated   = (actorId, cId,  meta) => AuditLog.record({ entityType:'contract',    entityId:cId,  action:'contract.created',    actorId, metadata:meta })
AuditLog.documentGenerated = (actorId, dId,  meta) => AuditLog.record({ entityType:'document',    entityId:dId,  action:'document.generated',  actorId, metadata:meta })
AuditLog.userLogin         = (actorId,       meta) => AuditLog.record({ entityType:'user',        entityId:actorId, action:'user.login',       actorId, metadata:meta })

module.exports = AuditLog
