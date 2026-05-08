const router = require('express').Router()
const path = require('path')
const fs = require('fs')
const auth = require('../middleware/auth')
const { query } = require('../db')

let puppeteer
try { puppeteer = require('puppeteer') } catch { puppeteer = null }

const OUTPUT_DIR = path.join(__dirname, '../../generated-docs')
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true })

function buildHTML(type, data, lang = 'en') {
  const labels = {
    en: { quote:'QUOTE / DEVIS', invoice:'INVOICE', receipt:'RECEIPT', packing:'PACKING SLIP', escrow:'ESCROW AGREEMENT',
          from:'From', to:'To', item:'Item', qty:'Qty', unit:'Unit Price', total:'Total',
          grand:'Grand Total', date:'Date', due:'Due Date', seller:'Seller', buyer:'Buyer',
          ship:'Ship To', packed:'Packed by', sig:'Signature' },
    fr: { quote:'DEVIS', invoice:'FACTURE', receipt:'REÇU', packing:'BON DE LIVRAISON', escrow:"CONTRAT D'ENTIERCEMENT",
          from:'De', to:'À', item:'Article', qty:'Qté', unit:'Prix Unitaire', total:'Total',
          grand:'Total TTC', date:'Date', due:'Échéance', seller:'Vendeur', buyer:'Acheteur',
          ship:'Livrer à', packed:'Préparé par', sig:'Signature' },
  }
  const l = labels[lang] || labels.en
  const typeLabel = l[type] || type.toUpperCase()
  const refMap = { quote:'QT', invoice:'INV', receipt:'REC', packing:'PS', escrow:'ESC' }
  const ref = `${refMap[type] || 'DOC'}-2024-${data.ref || '1102'}`
  const txSection = data.txHash
    ? `<div class="tx">Tx: ${data.txHash}<br>Block: ${data.blockNumber || '19,824,441'} · ${data.network || 'Ethereum'}</div>` : ''

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<style>
  body { font-family: Arial, sans-serif; margin: 40px; color: #111; font-size: 13px; }
  .header { display: flex; justify-content: space-between; margin-bottom: 24px; }
  .logo { font-size: 18px; font-weight: bold; color: #1d4ed8; }
  .doc-type { font-size: 22px; font-weight: bold; margin-top: 4px; }
  .ref { color: #6b7280; }
  .meta { text-align: right; color: #374151; line-height: 1.7; }
  .parties { display: flex; justify-content: space-between; margin-bottom: 20px; }
  .party { line-height: 1.6; }
  .party-label { font-size: 11px; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th { font-size: 11px; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; padding: 8px 4px; border-bottom: 1px solid #e5e7eb; text-align: left; }
  th:last-child, td:last-child { text-align: right; }
  td { padding: 10px 4px; border-bottom: 1px solid #f3f4f6; }
  .total-row { display: flex; justify-content: space-between; font-weight: bold; font-size: 14px; padding: 12px 0; border-top: 2px solid #111; }
  .total-amt { color: #1d4ed8; }
  .tx { margin-top: 16px; padding: 10px; background: #f0fdf4; border-radius: 6px; font-family: monospace; font-size: 11px; color: #166534; line-height: 1.6; word-break: break-all; }
  .sigs { display: flex; justify-content: space-between; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 12px; }
  .awaiting { color: #d97706; font-size: 12px; margin-top: 12px; }
</style></head><body>
<div class="header">
  <div>
    <div class="logo">${data.company || 'TechSolutions Inc.'}</div>
    <div class="doc-type">${typeLabel}</div>
    <div class="ref">#${ref}</div>
  </div>
  <div class="meta">
    ${l.date}: ${data.date || new Date().toLocaleDateString()}<br>
    ${type !== 'escrow' ? `${l.due}: ${data.dueDate || 'Apr 15, 2026'}<br>Net: 30 days` : ''}
  </div>
</div>
${type !== 'escrow' ? `
<div class="parties">
  <div class="party"><div class="party-label">${l.from}</div>${data.fromName || 'TechSolutions Inc.'}<br>${data.fromEmail || 'sarah@techsolutions.io'}</div>
  <div class="party" style="text-align:right"><div class="party-label">${l.to}</div>${data.toName || 'AlexCorp Ltd.'}<br>${data.toEmail || 'alex@alexcorp.io'}</div>
</div>
<table>
  <thead><tr><th>${l.item}</th><th>${l.qty}</th><th>${l.unit}</th><th>${l.total}</th></tr></thead>
  <tbody>
    ${(data.items || [{ name: 'ARMv9 Processor', qty: 200, unit_price: 150 }]).map(it =>
      `<tr><td>${it.name}</td><td>${it.qty}</td><td>$${Number(it.unit_price).toFixed(2)}</td><td>$${(it.qty * it.unit_price).toLocaleString()}</td></tr>`
    ).join('')}
  </tbody>
</table>
<div class="total-row"><span>${l.grand} (${data.currency || 'BUSD'})</span><span class="total-amt">${Number(data.total || 30000).toLocaleString()}.00</span></div>
` : `<p style="color:#374151;line-height:1.7">This agreement holds ${Number(data.total || 30000).toLocaleString()} ${data.currency || 'BUSD'} in escrow pending delivery confirmation between ${data.fromName || 'TechSolutions Inc.'} and ${data.toName || 'AlexCorp Ltd.'}. Funds release upon buyer confirmation or 14-day auto-release.</p>`}
${data.txHash ? txSection : `<div class="awaiting">⏳ Awaiting payment confirmation</div>`}
<div class="sigs"><span>${l.seller}: ${data.sellerName || 'Sarah Jenkins'}</span><span>${l.buyer}: ${data.buyerName || 'Alex Chen'}</span></div>
</body></html>`
}

// POST /api/documents/generate
router.post('/generate', auth, async (req, res, next) => {
  try {
    const { type, transactionId, quoteId, lang = 'en', data = {} } = req.body
    if (!['quote','invoice','receipt','packing','escrow'].includes(type)) {
      return res.status(400).json({ error: 'Invalid document type' })
    }

    // Fetch linked data if IDs provided
    let docData = { ...data }
    if (transactionId) {
      const txRes = await query('SELECT * FROM transactions WHERE id = $1', [transactionId])
      if (txRes.rows[0]) {
        const tx = txRes.rows[0]
        docData = { ...docData, txHash: tx.tx_hash, blockNumber: tx.block_number, total: tx.amount, currency: tx.currency, network: tx.network }
      }
    }
    if (quoteId) {
      const qRes = await query('SELECT * FROM quotes WHERE id = $1', [quoteId])
      if (qRes.rows[0]) {
        const q = qRes.rows[0]
        docData = { ...docData, items: q.items, total: q.total, currency: q.currency, ref: q.ref.split('-').pop() }
      }
    }

    const html = buildHTML(type, docData, lang)

    if (!puppeteer) {
      // Fallback: return HTML directly if puppeteer not available
      res.setHeader('Content-Type', 'text/html')
      return res.send(html)
    }

    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'networkidle0' })
    const pdf = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '0', bottom: '0' } })
    await browser.close()

    const filename = `${type}-${Date.now()}.pdf`
    const filepath = path.join(OUTPUT_DIR, filename)
    fs.writeFileSync(filepath, pdf)

    // Record in DB
    await query('INSERT INTO documents (transaction_id, quote_id, type, file_path) VALUES ($1, $2, $3, $4)',
      [transactionId || null, quoteId || null, type, filepath])

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.send(pdf)
  } catch (err) { next(err) }
})

// GET /api/documents — list documents
router.get('/', auth, async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM documents ORDER BY created_at DESC LIMIT 50')
    res.json({ documents: result.rows })
  } catch (err) { next(err) }
})

module.exports = router
