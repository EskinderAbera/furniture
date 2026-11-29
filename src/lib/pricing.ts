import type { ColorOption, Config, DesignTemplate, KeyType, PriceBreakdown, PricingRules, Product, TransportZone } from '../types'

interface Ctx {
  product: Product
  colors: ColorOption[]
  keyTypes: KeyType[]
  designs: DesignTemplate[]
  rules: PricingRules
  zone?: TransportZone
  transportMode: 'company' | 'self'
  installation: boolean
}

const round50 = (n: number) => Math.round(n / 50) * 50

export function calcPrice(c: Config, ctx: Ctx): PriceBreakdown {
  const { product: p, rules } = ctx
  const unitBase = p.basePrice

  // Size: price scales with face area against the reference size, never below 85%
  let factor = 1
  if (p.options.dimensions && c.height > 0 && c.width > 0) {
    factor = (c.height * c.width) / (p.refHeight * p.refWidth)
    if (p.options.depth && p.refDepth && c.depth > 0) factor *= 0.7 + 0.3 * (c.depth / p.refDepth)
    factor = Math.max(0.85, factor)
  }
  const sizeAdj = round50(unitBase * factor - unitBase)

  const thicknessAdj = p.options.thickness ? (rules.thickness[String(c.thickness)] ?? 0) : 0
  const colorAdj = ctx.colors.find((x) => x.id === c.colorId)?.surcharge ?? 0
  const keyAdj = p.options.key && c.withKey ? (ctx.keyTypes.find((k) => k.id === c.keyTypeId)?.price ?? 0) : 0
  const designAdj =
    c.designMode === 'predefined' ? (ctx.designs.find((d) => d.id === c.designId)?.surcharge ?? 0) : 0
  const glassAdj = p.options.glass && c.glass ? rules.glassFee : 0

  const unitPrice = unitBase + sizeAdj + thicknessAdj + colorAdj + keyAdj + designAdj + glassAdj
  const quantity = Math.max(1, c.quantity)
  const productTotal = unitPrice * quantity
  const quantityDiscount =
    quantity >= rules.bulkDiscountQty ? -round50((productTotal * rules.bulkDiscountPct) / 100) : 0

  const customization = c.designMode === 'custom' ? rules.customDesignFee : 0

  let transport = 0
  let transportNote = ''
  if (quantity >= rules.freeTransportFromQty) {
    transportNote = `Free for ${rules.freeTransportFromQty} or more units`
  } else if (ctx.transportMode === 'self') {
    transportNote = 'You arrange pickup'
  } else if (ctx.zone) {
    transport = ctx.zone.fee
    transportNote = ctx.zone.short
  } else {
    transportNote = 'Set when you add the order location'
  }

  const installation = ctx.installation ? rules.installationPerUnit * quantity : 0
  const total = productTotal + quantityDiscount + customization + transport + installation

  return {
    unitBase,
    sizeAdj,
    thicknessAdj,
    colorAdj,
    keyAdj,
    designAdj,
    glassAdj,
    unitPrice,
    quantity,
    productTotal,
    quantityDiscount,
    customization,
    transport,
    transportNote,
    installation,
    total,
  }
}
