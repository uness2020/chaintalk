const { buildDocumentHTML } = require('../src/services/documentService')

describe('documentService.buildDocumentHTML', () => {
  const baseData = {
    fromName: 'TechSolutions Inc.',
    toName: 'AlexCorp Ltd.',
    items: [{ name: 'ARMv9 Processor', qty: 200, unit_price: 150 }],
    total: 30000,
    currency: 'BUSD',
  }

  it('generates quote HTML in English', () => {
    const html = buildDocumentHTML('quote', baseData, 'en')
    expect(html).toContain('QUOTE / DEVIS')
    expect(html).toContain('TechSolutions Inc.')
    expect(html).toContain('ARMv9 Processor')
    expect(html).toContain('30,000')
    expect(html).toContain('BUSD')
  })

  it('generates invoice HTML in French', () => {
    const html = buildDocumentHTML('invoice', baseData, 'fr')
    expect(html).toContain('FACTURE')
    expect(html).toContain('Total TTC')
    expect(html).toContain('Vendeur')
    expect(html).toContain('Acheteur')
  })

  it('generates receipt HTML', () => {
    const html = buildDocumentHTML('receipt', baseData, 'en')
    expect(html).toContain('RECEIPT')
  })

  it('generates packing slip HTML', () => {
    const html = buildDocumentHTML('packing', baseData, 'en')
    expect(html).toContain('PACKING SLIP')
  })

  it('generates escrow contract HTML', () => {
    const html = buildDocumentHTML('escrow', baseData, 'en')
    expect(html).toContain('ESCROW AGREEMENT')
    expect(html).toContain('Escrow Terms')
    expect(html).toContain('14 days')
  })

  it('includes tx hash when payment confirmed', () => {
    const html = buildDocumentHTML('invoice', { ...baseData, txHash: '0xabc123def456', blockNumber: 19824441 }, 'en')
    expect(html).toContain('0xabc123def456')
    expect(html).toContain('19,824,441')
  })

  it('shows awaiting payment when no txHash', () => {
    const html = buildDocumentHTML('invoice', baseData, 'en')
    expect(html).toContain('Awaiting payment')
  })

  it('shows awaiting payment in French when no txHash', () => {
    const html = buildDocumentHTML('invoice', baseData, 'fr')
    expect(html).toContain('En attente de paiement')
  })
})
