import type { ColorOption, DesignTemplate, KeyType, PricingRules, Product, TransportZone } from '../types'

export const categories = [
  { id: 'doors', name: 'Doors', blurb: 'Interior and entrance doors, made to your opening' },
  { id: 'kitchen', name: 'Kitchen cabinets', blurb: 'Base and wall units built to your wall length' },
  { id: 'closets', name: 'Closets', blurb: 'Hinged and sliding wardrobes for bedrooms' },
] as const

export const colors: ColorOption[] = [
  { id: 'natural-oak', name: 'Natural oak', hex: '#c89a64', grain: '#a87a46', surcharge: 0, available: true },
  { id: 'walnut', name: 'Walnut', hex: '#6b4429', grain: '#52321c', surcharge: 1200, available: true },
  { id: 'mahogany', name: 'Mahogany', hex: '#7c3a26', grain: '#5f2a1a', surcharge: 1500, available: true },
  { id: 'wenge', name: 'Wenge', hex: '#3a2c24', grain: '#2a1f19', surcharge: 1800, available: true },
  { id: 'ivory', name: 'Ivory white', hex: '#ece4d4', grain: '#d9cfbc', surcharge: 900, available: true },
  { id: 'slate', name: 'Slate grey', hex: '#5d6266', grain: '#4b5054', surcharge: 900, available: false },
  { id: 'olive', name: 'Olive', hex: '#6f6b45', grain: '#5a5636', surcharge: 1100, available: true },
]

export const keyTypes: KeyType[] = [
  { id: 'cylinder', name: 'Cylinder lock', note: 'Standard euro cylinder, 3 keys', price: 850, available: true },
  { id: 'lever', name: 'Lever handle lock', note: 'Lever set with keyed latch', price: 1200, available: true },
  { id: 'deadbolt', name: 'Mortise deadbolt', note: 'Extra bolt for entrance doors', price: 1800, available: true },
  { id: 'digital', name: 'Digital keypad', note: 'PIN code plus backup key', price: 6500, available: true },
]

export const designs: DesignTemplate[] = [
  { id: 'flush', name: 'Flush plain', surcharge: 0, enabled: true },
  { id: 'four-panel', name: 'Four panel classic', surcharge: 2200, enabled: true },
  { id: 'grooves', name: 'Vertical grooves', surcharge: 1600, enabled: true },
  { id: 'half-glass', name: 'Half glass', surcharge: 3200, enabled: true },
  { id: 'diamond', name: 'Diamond inlay', surcharge: 2800, enabled: true },
  { id: 'shaker', name: 'Shaker', surcharge: 1400, enabled: true },
  { id: 'slab', name: 'Handleless slab', surcharge: 900, enabled: true },
]

export const products: Product[] = [
  {
    id: 'bole-interior',
    name: 'Bole interior door',
    category: 'doors',
    description:
      'Solid core interior door for bedrooms and offices. Kiln-dried eucalyptus frame with a hardwood veneer, sealed against Addis rainy-season humidity.',
    basePrice: 18500,
    refHeight: 210,
    refWidth: 90,
    maxHeight: 216,
    colorIds: ['natural-oak', 'walnut', 'mahogany', 'ivory', 'slate'],
    designIds: ['flush', 'four-panel', 'grooves', 'half-glass', 'diamond'],
    options: { dimensions: true, depth: false, thickness: true, opening: true, key: true, glass: true },
    available: true,
    leadTimeDays: 14,
    featured: true,
  },
  {
    id: 'entoto-entrance',
    name: 'Entoto entrance door',
    category: 'doors',
    description:
      'Heavy entrance door with a 6 cm solid timber leaf and reinforced frame. Takes a mortise deadbolt or a digital keypad.',
    basePrice: 32000,
    refHeight: 210,
    refWidth: 100,
    maxHeight: 216,
    colorIds: ['walnut', 'mahogany', 'wenge', 'olive', 'slate'],
    designIds: ['four-panel', 'diamond', 'grooves'],
    options: { dimensions: true, depth: false, thickness: true, opening: true, key: true, glass: false },
    available: true,
    leadTimeDays: 21,
    featured: true,
  },
  {
    id: 'sarbet-bathroom',
    name: 'Sarbet bathroom door',
    category: 'doors',
    description: 'Moisture-resistant flush door with a sealed edge band. Narrower standard width for bathrooms and stores.',
    basePrice: 14200,
    refHeight: 205,
    refWidth: 75,
    maxHeight: 216,
    colorIds: ['ivory', 'natural-oak', 'olive'],
    designIds: ['flush', 'grooves'],
    options: { dimensions: true, depth: false, thickness: true, opening: true, key: true, glass: true },
    available: true,
    leadTimeDays: 10,
  },
  {
    id: 'piassa-kitchen',
    name: 'Piassa kitchen run',
    category: 'kitchen',
    description:
      'Base and wall cabinets priced per run. MDF carcass with hardwood fronts, soft-close hinges and a 60 cm worktop depth.',
    basePrice: 46000,
    refHeight: 220,
    refWidth: 240,
    refDepth: 60,
    maxHeight: 260,
    colorIds: ['ivory', 'natural-oak', 'walnut', 'olive', 'wenge'],
    designIds: ['shaker', 'slab', 'flush'],
    options: { dimensions: true, depth: true, thickness: false, opening: false, key: false, glass: true },
    available: true,
    leadTimeDays: 28,
    featured: true,
  },
  {
    id: 'ayat-closet',
    name: 'Ayat hinged closet',
    category: 'closets',
    description: 'Floor-to-ceiling wardrobe with hanging rail, shelves and two drawers. Width is split into equal hinged doors.',
    basePrice: 38500,
    refHeight: 240,
    refWidth: 180,
    refDepth: 60,
    maxHeight: 270,
    colorIds: ['natural-oak', 'walnut', 'ivory', 'wenge'],
    designIds: ['shaker', 'slab', 'grooves'],
    options: { dimensions: true, depth: true, thickness: false, opening: false, key: true, glass: false },
    available: true,
    leadTimeDays: 21,
  },
  {
    id: 'summit-sliding',
    name: 'Summit sliding closet',
    category: 'closets',
    description: 'Two-track sliding wardrobe for tight bedrooms. Currently out of stock on the aluminium track.',
    basePrice: 42000,
    refHeight: 240,
    refWidth: 200,
    refDepth: 62,
    maxHeight: 260,
    colorIds: ['ivory', 'walnut'],
    designIds: ['slab'],
    options: { dimensions: true, depth: true, thickness: false, opening: false, key: false, glass: false },
    available: false,
    leadTimeDays: 30,
  },
]

export const zones: TransportZone[] = [
  { id: 'addis-central', name: 'Addis Ababa — Bole, Kirkos, Arada, Lideta', short: 'Addis central', fee: 1500 },
  { id: 'addis-outer', name: 'Addis Ababa — Ayat, CMC, Kality, Lemi Kura', short: 'Addis outer', fee: 2200 },
  { id: 'sheger', name: 'Sheger City — Burayu, Sebeta, Legetafo', short: 'Sheger City', fee: 3200 },
  { id: 'adama', name: 'Adama, Bishoftu, Mojo', short: 'Adama area', fee: 5500 },
]

export const defaultRules: PricingRules = {
  thickness: { '4': 0, '5': 2500, '6': 4500 },
  customDesignFee: 3500,
  glassFee: 4000,
  installationPerUnit: 1200,
  bulkDiscountQty: 10,
  bulkDiscountPct: 5,
  freeTransportFromQty: 6,
  bookingPct: 50,
}

export const subcities = [
  'Bole',
  'Kirkos',
  'Arada',
  'Lideta',
  'Yeka',
  'Nifas Silk-Lafto',
  'Kolfe Keranio',
  'Akaky Kaliti',
  'Gullele',
  'Addis Ketema',
  'Lemi Kura',
]

export const staff = {
  seller: 'Hanna Girma',
  designer: 'Dawit Bekele',
  production: 'Workshop B — Tesfaye A.',
  measurement: 'Yonas Haile',
  installer: 'Abel Tadesse',
  admin: 'Meron Alemu',
}
