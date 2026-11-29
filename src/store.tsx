import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { Address, ColorOption, Config, Customer, DesignTemplate, KeyType, Notice, Order, PricingRules, Product, Role, TransportZone } from './types'
import { colors as seedColors, defaultRules, designs as seedDesigns, keyTypes as seedKeys, products as seedProducts, staff, zones as seedZones } from './data/catalog'
import { buildSeed, defaultConfig, demoCustomer } from './data/seed'
import { applyAction, uid } from './lib/engine'
import { actionsFor } from './lib/workflow'
import { calcPrice } from './lib/pricing'

export interface Draft {
  config: Config
  customer: Customer
  sameAddress: boolean
  orderAddress: Address
  zoneId: string
  transportMode: 'company' | 'self'
  installation: boolean
  payment: 'later' | 'booking' | 'full'
  payMethod: string
}

export interface AuditEntry {
  id: string
  date: string
  who: string
  what: string
}

interface State {
  role: Role
  signedIn: boolean
  products: Product[]
  colors: ColorOption[]
  keyTypes: KeyType[]
  designs: DesignTemplate[]
  zones: TransportZone[]
  rules: PricingRules
  orders: Order[]
  notices: Notice[]
  draft: Draft | null
  audit: AuditEntry[]
}

type Act =
  | { type: 'role'; role: Role }
  | { type: 'signIn'; customer?: Partial<Customer> }
  | { type: 'signOut' }
  | { type: 'startDraft'; productId: string }
  | { type: 'draft'; patch: Partial<Draft> }
  | { type: 'config'; patch: Partial<Config> }
  | { type: 'submit'; ref: string }
  | { type: 'act'; ref: string; actionId: string; note?: string; payMethod?: string }
  | { type: 'note'; ref: string; text: string }
  | { type: 'readAll' }
  | { type: 'product'; id: string; patch: Partial<Product> }
  | { type: 'color'; id: string; patch: Partial<ColorOption> }
  | { type: 'design'; id: string; patch: Partial<DesignTemplate> }
  | { type: 'keyType'; id: string; patch: Partial<KeyType> }
  | { type: 'zone'; id: string; patch: Partial<TransportZone> }
  | { type: 'rules'; patch: Partial<PricingRules> }
  | { type: 'reset' }

const KEY = 'furniture-house-poc-v2'

function fresh(): State {
  const { orders, notices } = buildSeed()
  return {
    role: 'customer',
    signedIn: false,
    products: seedProducts,
    colors: seedColors,
    keyTypes: seedKeys,
    designs: seedDesigns,
    zones: seedZones,
    rules: defaultRules,
    orders,
    notices,
    draft: null,
    audit: [],
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as State
  } catch {
    /* ignore */
  }
  return fresh()
}

const actorName = (role: Role, s: State) =>
  role === 'customer' ? (s.draft?.customer.name ?? demoCustomer.name) : role === 'admin' ? staff.admin : staff[role]

function audit(s: State, what: string): AuditEntry[] {
  return [{ id: uid(), date: new Date().toISOString(), who: `${actorName(s.role, s)} (${s.role})`, what }, ...s.audit].slice(0, 200)
}

function reducer(s: State, a: Act): State {
  switch (a.type) {
    case 'role':
      return { ...s, role: a.role }
    case 'signIn':
      return { ...s, signedIn: true }
    case 'signOut':
      return { ...s, signedIn: false }
    case 'startDraft': {
      const p = s.products.find((x) => x.id === a.productId)!
      if (s.draft?.config.productId === a.productId) return s
      return {
        ...s,
        draft: {
          config: defaultConfig(p),
          customer: s.draft?.customer ?? { ...demoCustomer },
          sameAddress: true,
          orderAddress: { label: 'Order location', subcity: '', area: '', landmark: '' },
          zoneId: 'addis-central',
          transportMode: 'company',
          installation: false,
          payment: 'later',
          payMethod: 'telebirr',
        },
      }
    }
    case 'draft':
      return s.draft ? { ...s, draft: { ...s.draft, ...a.patch } } : s
    case 'config':
      return s.draft ? { ...s, draft: { ...s.draft, config: { ...s.draft.config, ...a.patch } } } : s
    case 'submit': {
      const d = s.draft
      if (!d) return s
      const product = s.products.find((p) => p.id === d.config.productId)!
      const zone = s.zones.find((z) => z.id === d.zoneId)
      const price = calcPrice(d.config, { product, colors: s.colors, keyTypes: s.keyTypes, designs: s.designs, rules: s.rules, zone, transportMode: d.transportMode, installation: d.installation })
      const now = new Date().toISOString()
      const payAmount = d.payment === 'full' ? price.total : d.payment === 'booking' ? Math.round((price.total * s.rules.bookingPct) / 100) : 0
      const order: Order = {
        ref: a.ref,
        createdAt: now,
        customer: d.customer,
        orderAddress: d.sameAddress ? d.customer.address : d.orderAddress,
        sameAddress: d.sameAddress,
        config: d.config,
        price,
        zoneId: d.zoneId,
        transportMode: d.transportMode,
        installation: d.installation,
        status: 'Pending Seller Confirmation',
        payments: payAmount ? [{ id: uid(), date: now, amount: payAmount, kind: d.payment === 'full' ? 'Full' : 'Booking', method: d.payMethod }] : [],
        timeline: [
          { date: now, status: 'Submitted', by: d.customer.name },
          { date: now, status: 'Pending Seller Confirmation', by: 'System' },
        ],
        designVersions: [],
        notes: [],
        assignee: { seller: staff.seller },
      }
      const notice: Notice = {
        id: uid(),
        date: now,
        orderRef: a.ref,
        title: 'Order received',
        body: `We received order ${a.ref}. A seller will confirm it shortly${payAmount ? `. Payment of ETB ${payAmount.toLocaleString('en-US')} received` : ''}`,
        channel: 'SMS',
        read: false,
      }
      return { ...s, orders: [order, ...s.orders], notices: [notice, ...s.notices], draft: null }
    }
    case 'act': {
      const o = s.orders.find((x) => x.ref === a.ref)
      if (!o) return s
      const action = actionsFor(o, s.rules.bookingPct).find((x) => x.id === a.actionId)
      if (!action) return s
      const r = applyAction(o, action, actorName(action.role, s), s.rules, { note: a.note, payMethod: a.payMethod })
      const isMine = o.customer.phone === demoCustomer.phone
      return {
        ...s,
        orders: s.orders.map((x) => (x.ref === a.ref ? r.order : x)),
        notices: r.notice && isMine ? [r.notice, ...s.notices] : s.notices,
        audit: audit(s, `${a.ref}: ${o.status} → ${action.next}`),
      }
    }
    case 'note':
      return {
        ...s,
        orders: s.orders.map((x) =>
          x.ref === a.ref ? { ...x, notes: [...x.notes, { date: new Date().toISOString(), by: actorName(s.role, s), text: a.text }] } : x,
        ),
      }
    case 'readAll':
      return { ...s, notices: s.notices.map((n) => ({ ...n, read: true })) }
    case 'product':
      return { ...s, products: s.products.map((p) => (p.id === a.id ? { ...p, ...a.patch } : p)), audit: audit(s, `Product ${a.id} updated: ${JSON.stringify(a.patch)}`) }
    case 'color':
      return { ...s, colors: s.colors.map((p) => (p.id === a.id ? { ...p, ...a.patch } : p)), audit: audit(s, `Color ${a.id} updated: ${JSON.stringify(a.patch)}`) }
    case 'design':
      return { ...s, designs: s.designs.map((p) => (p.id === a.id ? { ...p, ...a.patch } : p)), audit: audit(s, `Design ${a.id} updated: ${JSON.stringify(a.patch)}`) }
    case 'keyType':
      return { ...s, keyTypes: s.keyTypes.map((p) => (p.id === a.id ? { ...p, ...a.patch } : p)), audit: audit(s, `Key type ${a.id} updated: ${JSON.stringify(a.patch)}`) }
    case 'zone':
      return { ...s, zones: s.zones.map((p) => (p.id === a.id ? { ...p, ...a.patch } : p)), audit: audit(s, `Transport zone ${a.id} updated: ${JSON.stringify(a.patch)}`) }
    case 'rules':
      return { ...s, rules: { ...s.rules, ...a.patch }, audit: audit(s, `Pricing rules updated: ${JSON.stringify(a.patch)}`) }
    case 'reset':
      return fresh()
  }
}

const Ctx = createContext<{ s: State; d: React.Dispatch<Act> } | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, d] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try {
      // object URLs from uploads don't survive a reload, keep names only
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      /* quota or private mode */
    }
  }, [s])
  const v = useMemo(() => ({ s, d }), [s])
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>
}

export function useStore() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useStore outside provider')
  return c
}

export function usePriceFor(draft: Draft | null) {
  const { s } = useStore()
  if (!draft) return null
  const product = s.products.find((p) => p.id === draft.config.productId)!
  const zone = s.zones.find((z) => z.id === draft.zoneId)
  return calcPrice(draft.config, { product, colors: s.colors, keyTypes: s.keyTypes, designs: s.designs, rules: s.rules, zone, transportMode: draft.transportMode, installation: draft.installation })
}

export const isMyOrder = (o: Order) => o.customer.phone === demoCustomer.phone

export function nextRef(orders: Order[]) {
  const max = orders.reduce((m, o) => Math.max(m, Number(o.ref.split('-').pop()) || 0), 1000)
  return `FH-2611-${max + 1}`
}
