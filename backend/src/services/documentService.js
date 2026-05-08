const path = require('path')
const fs = require('fs')

const OUTPUT_DIR = path.join(__dirname, '../../generated-docs')
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true })

function buildDocumentHTML(type, data, lang = 'en') {
  const L = {
    en: {
      from: 'From', to: 'To', item: 'Item', qty: 'Qty', unit: 'Unit Price', total: 'Total',
      grand: 'Grand Total', seller: 'Seller', buyer: 'Buyer',
      ship: 'Ship To', packed: 'Packed by', net: 'Net: 30 days', due: 'Due Date',
      awaiting: 'Awaiting payment',
      types: { quote:'QUOTE / DEVIS', invoice:'INVOICE', receipt:'RECEIPT', packing:'PACKING SLIP', escrow:'ESCROW AGREEMENT' },
    },
    fr: {
      from: 'De', to: 'À', item: 'Article', qty: 'Qté', unit: 'Prix Unitaire', total: 'Total',
      grand: 'Total TTC', seller: 'Vendeur', buyer: 'Acheteur',
      ship: 'Livrer à', packed: 'Préparé par', net: 'Délai: 30 jours', due: 'Échéance',
      awaiting: 'En attente de paiement',
      types: { quote:'DEVIS', invoice:'FACTURE', receipt:'REÇU', packing:'BON DE LIVRAISON', escrow:"CONTRAT D'ENTIERCEMENT" },
    },
  }
  const l = L[lang] || L.en
  const refPrefixes = { quote:'QT', invoice:'INV', receipt:'REC', packing:'PS', escrow:'ESC' }
  const ref = `${refPrefixes[type] || 'DOC'}-${data.ref || '2024-1102'}`
  const items = data.items || [{ name: 'ARMv9 Processor', qty: 200, unit_price: 150 }]
  const total = Number(data.total || 30000)
  const currency = data.currency || 'BUSD'

  const txBlock = data.txHash
    ? `<div class="tx-block">
        <strong>On-chain confirmation</strong><br>
        Tx: ${data.txHash}<br>
        Block: ${data.blockNumber || '19,824,441'} · ${data.network || 'Ethereum Mainnet'}<br>
        Confirmed: ${data.confirmedAt || new Date().toISOString()}
       </div>`
    : `<div class="awaiting">${l.awaiting}</div>`

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #111; font-size: 13px; padding: 40px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; border-bottom: 2px solid #1d4ed8; padding-bottom: 16px; }
  .brand { font-size: 20px; font-weight: 700; color: #1d4ed8; }
  .doc-type { font-size: 26px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; margin-top: 6px; }
  .doc-ref { color: #6b7280; font-size: 13px; margin-top: 4px; }
  .meta { text-align: right; color: #374151; line-height: 1.8; font-size: 12px; }
  .parties { display: flex; justify-content: space-between; margin: 20px 0; }
  .party-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: #9ca3af; margin-bottom: 4px; }
  .party-info { line-height: 1.7; color: #111; }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; }
  thead tr { background: #f1f5f9; }
  th { padding: 10px 8px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; border-bottom: 1px solid #e2e8f0; }
  th:last-child, td:last-child { text-align: right; }
  td { padding: 12px 8px; border-bottom: 1px solid #f1f5f9; color: #111; }
  .total-section { display: flex; justify-content: flex-end; margin-top: 8px; }
  .total-box { width: 240px; }
  .total-row { display: flex; justify-content: space-between; padding: 8px 0; border-top: 1px solid #e2e8f0; font-size: 14px; font-weight: 700; }
  .total-amount { color: #1d4ed8; }
  .tx-block { margin-top: 20px; padding: 12px 16px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; font-size: 11px; color: #166534; line-height: 1.8; word-break: break-all; }
  .awaiting { margin-top: 16px; color: #d97706; font-size: 12px; font-style: italic; }
  .signatures { display: flex; justify-content: space-between; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
  .sig-box { text-align: center; min-width: 180px; }
  .sig-line { border-top: 1px solid #111; margin-bottom: 8px; width: 100%; }
  .sig-label { font-size: 11px; color: #6b7280; }
  .escrow-terms { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px; margin: 16px 0; line-height: 1.7; color: #1e40af; font-size: 12px; }
  @media print { body { padding: 20px; } }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">${data.fromName || 'TechSolutions Inc.'}</div>
      <div class="doc-type">${l.types[type] || type}</div>
      <div class="doc-ref">#${ref}</div>
    </div>
    <div class="meta">
      Date: ${data.date || new Date().toLocaleDateString('en-GB')}<br>
      ${type !== 'escrow' ? `${l.due}: ${data.dueDate || 'Apr 15, 2026'}<br>${l.net}` : 'Network: Ethereum Mainnet'}
    </div>
  </div>

  ${type !== 'escrow' ? `
  <div class="parties">
    <div>
      <div class="party-label">${l.from}</div>
      <div class="party-info">${data.fromName || 'TechSolutions Inc.'}<br>${data.fromEmail || 'sarah@techsolutions.io'}<br>${data.fromAddress || ''}</div>
    </div>
    <div style="text-align:right">
      <div class="party-label">${l.to}</div>
      <div class="party-info">${data.toName || 'AlexCorp Ltd.'}<br>${data.toEmail || 'alex@alexcorp.io'}<br>${data.toAddress || ''}</div>
    </div>
  </div>
  <table>
    <thead><tr><th>${l.item}</th><th style="text-align:right">${l.qty}</th><th style="text-align:right">${l.unit}</th><th style="text-align:right">${l.total}</th></tr></thead>
    <tbody>
      ${items.map(it => `<tr><td>${it.name}</td><td style="text-align:right">${it.qty}</td><td style="text-align:right">$${Number(it.unit_price).toFixed(2)}</td><td style="text-align:right">$${(it.qty * it.unit_price).toLocaleString()}</td></tr>`).join('')}
    </tbody>
  </table>
  <div class="total-section">
    <div class="total-box">
      <div class="total-row"><span>${l.grand} (${currency})</span><span class="total-amount">${total.toLocaleString()}.00</span></div>
    </div>
  </div>` : `
  <div class="escrow-terms">
    <strong>Escrow Terms</strong><br>
    This agreement holds ${total.toLocaleString()} ${currency} in escrow pending delivery confirmation of goods from 
    ${data.fromName || 'TechSolutions Inc.'} to ${data.toName || 'AlexCorp Ltd.'}.<br><br>
    Funds will be released upon buyer confirmation of receipt, or automatically after 14 days if no dispute is raised.
    Either party may raise a dispute within the 14-day window for arbitration.
  </div>`}

  ${txBlock}

  <div class="signatures">
    <div class="sig-box"><div class="sig-line"></div><div class="sig-label">${l.seller}: ${data.sellerName || 'Sarah Jenkins'}</div></div>
    <div class="sig-box"><div class="sig-line"></div><div class="sig-label">${l.buyer}: ${data.buyerName || 'Alex Chen'}</div></div>
  </div>
</body>
</html>`
}

async function generatePDF(type, data, lang) {
  const html = buildDocumentHTML(type, data, lang)
  let puppeteer
  try { puppeteer = require('puppeteer') } catch { return { html, pdf: null } }

  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] })
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: 'networkidle0' })
  const pdf = await page.pdf({ format: 'A4', printBackground: true })
  await browser.close()

  const filename = `${type}-${Date.now()}.pdf`
  const filepath = path.join(OUTPUT_DIR, filename)
  fs.writeFileSync(filepath, pdf)

  return { html, pdf, filepath, filename }
}

module.exports = { buildDocumentHTML, generatePDF }
