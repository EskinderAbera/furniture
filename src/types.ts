export type Role =
  | 'customer'
  | 'seller'
  | 'designer'
  | 'production'
  | 'measurement'
  | 'installer'
  | 'admin'

export type CategoryId = 'doors' | 'kitchen' | 'closets'

export type DesignMode = 'asis' | 'predefined' | 'custom'

export interface ColorOption {
  id: string
  name: string
  hex: string
  grain: string // darker tone used for wood grain lines
  surcharge: number
  available: boolean
}

export interface KeyType {
  id: string
  name: string
  note: string
  price: number
  available: boolean
}

export interface DesignTemplate {
  id: string
  name: string
  surcharge: number
  enabled: boolean
}

export interface ProductOptions {
  dimensions: boolean
  depth: boolean
  thickness: boolean
  opening: boolean
  key: boolean
  glass: boolean
}

export interface Product {
  id: string
  name: string
  category: CategoryId
  description: string
  basePrice: number
  /** Reference size the base price is quoted for, in cm */
  refHeight: number
  refWidth: number
  refDepth?: number
  maxHeight: number
  colorIds: string[]
  designIds: string[]
  options: ProductOptions
  available: boolean
  leadTimeDays: number
  featured?: boolean
}

export interface Config {
  productId: string
  designMode: DesignMode
  designId: string
  customNotes: string
  photos: { name: string; url: string }[]
  measureMode: 'self' | 'visit' | 'both'
  height: number // cm
  width: number // cm
  depth: number // cm
  thickness: number // cm
  opening: 'left' | 'right'
  colorId: string
  withKey: boolean
  keyTypeId: string
  glass: boolean
  quantity: number
}

export interface Address {
  label: string
  subcity: string
  area: string
  landmark: string
  pin?: { lat: number; lng: number }
}

export interface Customer {
  name: string
  phone: string
  email: string
  address: Address
}

export interface PriceBreakdown {
  unitBase: number
  sizeAdj: number
  thicknessAdj: number
  colorAdj: number
  keyAdj: number
  designAdj: number
  glassAdj: number
  unitPrice: number
  quantity: number
  productTotal: number
  quantityDiscount: number
  customization: number
  transport: number
  transportNote: string
  installation: number
  total: number
}

export interface Payment {
  id: string
  date: string
  amount: number
  kind: 'Booking' | 'Partial' | 'Full' | 'Final balance'
  method: string
}

export interface TimelineEvent {
  date: string
  status: string
  by: string
  note?: string
}

export interface Order {
  ref: string
  createdAt: string
  customer: Customer
  orderAddress: Address
  sameAddress: boolean
  config: Config
  price: PriceBreakdown
  zoneId: string
  transportMode: 'company' | 'self'
  installation: boolean
  status: string
  payments: Payment[]
  timeline: TimelineEvent[]
  designVersions: { version: number; date: string; templateId: string; note: string }[]
  measurement?: { height: number; width: number; thickness: number; date: string; by: string; notes: string }
  assignee?: Partial<Record<Role, string>>
  notes: { date: string; by: string; text: string }[]
}

export interface Notice {
  id: string
  date: string
  orderRef: string
  title: string
  body: string
  channel: 'SMS' | 'App' | 'WhatsApp'
  read: boolean
}

export interface TransportZone {
  id: string
  name: string
  short: string
  fee: number
}

export interface PricingRules {
  thickness: Record<string, number>
  customDesignFee: number
  glassFee: number
  installationPerUnit: number
  bulkDiscountQty: number
  bulkDiscountPct: number
  freeTransportFromQty: number
  bookingPct: number
}
