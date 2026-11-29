import type { Config, Customer, Notice, Order, Product } from '../types'
import { colors, defaultRules, designs, keyTypes, products, staff, zones } from './catalog'
import { calcPrice } from '../lib/pricing'
import { walkTo, uid } from '../lib/engine'
import { daysAgo } from '../lib/format'

export function defaultConfig(p: Product): Config {
  return {
    productId: p.id,
    designMode: 'asis',
    designId: p.designIds[0],
    customNotes: '',
    photos: [],
    measureMode: 'both',
    height: p.refHeight,
    width: p.refWidth,
    depth: p.refDepth ?? 0,
    thickness: p.id === 'entoto-entrance' ? 6 : 4,
    opening: 'right',
    colorId: p.colorIds[0],
    withKey: p.options.key,
    keyTypeId: p.id === 'entoto-entrance' ? 'deadbolt' : 'cylinder',
    glass: false,
    quantity: 1,
  }
}

export const demoCustomer: Customer = {
  name: 'Selamawit Tesfaye',
  phone: '+251 911 482 310',
  email: 'selam.t@example.com',
  address: { label: 'Home', subcity: 'Bole', area: 'Woreda 03, near Edna Mall', landmark: 'Blue gate behind Bole Medhanialem church', pin: { lat: 8.9959, lng: 38.7869 } },
}

const others: Customer[] = [
  { name: 'Biniam Kebede', phone: '+251 912 640 118', email: '', address: { label: 'Home', subcity: 'Yeka', area: 'CMC, Michael area', landmark: 'Opposite Safari supermarket' } },
  { name: 'Hirut Wolde', phone: '+251 913 207 955', email: 'hirut.w@example.com', address: { label: 'Office', subcity: 'Kirkos', area: 'Kazanchis, Woreda 08', landmark: 'Next to Intercontinental hotel' } },
  { name: 'Mulugeta Assefa', phone: '+251 911 330 742', email: '', address: { label: 'Site', subcity: 'Lemi Kura', area: 'Ayat condominium, block 41', landmark: 'Behind Ayat roundabout' } },
  { name: 'Tigist Mengistu', phone: '+251 920 118 604', email: 'tigist.m@example.com', address: { label: 'Home', subcity: 'Nifas Silk-Lafto', area: 'Sarbet, Woreda 02', landmark: 'Near Canada embassy' } },
  { name: 'Yared Solomon', phone: '+251 930 557 210', email: '', address: { label: 'Villa', subcity: 'Bole', area: 'Summit, Fiyel bet', landmark: 'Second street after Summit mosque' } },
  { name: 'Kidist Alemayehu', phone: '+251 914 882 031', email: '', address: { label: 'Home', subcity: 'Arada', area: 'Piassa, Woreda 01', landmark: 'Behind Taitu hotel' } },
]

let seq = 1040

function make(
  customer: Customer,
  productId: string,
  patch: Partial<Config>,
  opts: { zone: string; install?: boolean; payNowPct?: number; createdDaysAgo: number; target: string; orderAddressDiff?: boolean },
) {
  const p = products.find((x) => x.id === productId)!
  const config: Config = { ...defaultConfig(p), ...patch }
  const zone = zones.find((z) => z.id === opts.zone)
  const price = calcPrice(config, { product: p, colors, keyTypes, designs, rules: defaultRules, zone, transportMode: 'company', installation: !!opts.install })
  const createdAt = daysAgo(opts.createdDaysAgo, 9)
  const ref = `FH-${2611}-${seq++}`
  const orderAddress = opts.orderAddressDiff
    ? { label: 'Construction site', subcity: 'Lemi Kura', area: 'Ayat, Zone 4, plot 112', landmark: 'Grey 3-storey building next to Abyssinia bank' }
    : customer.address
  const base: Order = {
    ref,
    createdAt,
    customer,
    orderAddress,
    sameAddress: !opts.orderAddressDiff,
    config,
    price,
    zoneId: opts.zone,
    transportMode: 'company',
    installation: !!opts.install,
    status: 'Pending Seller Confirmation',
    payments: opts.payNowPct
      ? [{ id: uid(), date: createdAt, amount: Math.round((price.total * opts.payNowPct) / 100), kind: opts.payNowPct >= 100 ? 'Full' : 'Booking', method: 'telebirr' }]
      : [],
    timeline: [
      { date: createdAt, status: 'Submitted', by: customer.name },
      { date: createdAt, status: 'Pending Seller Confirmation', by: 'System' },
    ],
    designVersions: [],
    notes: [],
    assignee: { seller: staff.seller },
  }
  const names = { seller: staff.seller, designer: staff.designer, production: staff.production, measurement: staff.measurement, installer: staff.installer, customer: customer.name }
  return walkTo(base, opts.target, defaultRules, opts.createdDaysAgo, names)
}

export function buildSeed(): { orders: Order[]; notices: Notice[] } {
  seq = 1040
  const runs = [
    make(demoCustomer, 'bole-interior', { designMode: 'predefined', designId: 'four-panel', colorId: 'walnut', quantity: 4, opening: 'left' }, { zone: 'addis-central', install: true, payNowPct: 50, createdDaysAgo: 19, target: 'Manufacturing In Progress' }),
    make(demoCustomer, 'entoto-entrance', { designMode: 'custom', customNotes: 'Like the attached photo — carved Axum-style cross pattern in the upper panel, dark finish', photos: [{ name: 'reference-1.jpg', url: '' }, { name: 'reference-2.jpg', url: '' }], colorId: 'wenge', keyTypeId: 'digital' }, { zone: 'addis-central', install: true, createdDaysAgo: 6, target: 'Customer Design Review' }),
    make(demoCustomer, 'sarbet-bathroom', { quantity: 2, colorId: 'ivory', withKey: false }, { zone: 'addis-central', createdDaysAgo: 46, target: 'Order Completed', payNowPct: 100 }),
    make(others[0], 'bole-interior', { quantity: 8, colorId: 'natural-oak', designMode: 'predefined', designId: 'grooves' }, { zone: 'addis-outer', createdDaysAgo: 1, target: 'Pending Seller Confirmation' }),
    make(others[1], 'piassa-kitchen', { width: 320, colorId: 'olive', designMode: 'predefined', designId: 'shaker', glass: true }, { zone: 'addis-central', install: true, payNowPct: 30, createdDaysAgo: 2, target: 'Seller Review' }),
    make(others[2], 'bole-interior', { quantity: 12, colorId: 'ivory' }, { zone: 'addis-outer', createdDaysAgo: 11, target: 'Measurement Scheduled', orderAddressDiff: true }),
    make(others[3], 'ayat-closet', { width: 220, colorId: 'walnut', designMode: 'predefined', designId: 'grooves' }, { zone: 'addis-central', install: true, payNowPct: 50, createdDaysAgo: 24, target: 'Final Payment Pending' }),
    make(others[4], 'entoto-entrance', { designMode: 'custom', customNotes: 'Double-leaf look, brass studs', photos: [{ name: 'gate-photo.jpg', url: '' }], colorId: 'mahogany' }, { zone: 'addis-central', install: true, createdDaysAgo: 3, target: 'Design Pending' }),
    make(others[5], 'bole-interior', { quantity: 3, colorId: 'mahogany', designMode: 'predefined', designId: 'diamond' }, { zone: 'addis-central', install: true, payNowPct: 50, createdDaysAgo: 32, target: 'Installation Scheduled' }),
    make(others[0], 'piassa-kitchen', { width: 280 }, { zone: 'addis-outer', createdDaysAgo: 9, target: 'Payment Pending' }),
    make(others[1], 'sarbet-bathroom', { quantity: 1 }, { zone: 'sheger', createdDaysAgo: 15, target: 'Cancelled' }),
    make(others[2], 'ayat-closet', { quantity: 2, colorId: 'ivory' }, { zone: 'adama', createdDaysAgo: 4, target: 'Measurement Completed', payNowPct: 50 }),
  ]
  const orders = runs.map((r) => r.order).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const notices = runs
    .filter((r) => r.order.customer.phone === demoCustomer.phone)
    .flatMap((r) => r.notices)
    .sort((a, b) => b.date.localeCompare(a.date))
  // the latest couple are unread
  notices.slice(0, 2).forEach((n) => (n.read = false))
  return { orders, notices }
}
