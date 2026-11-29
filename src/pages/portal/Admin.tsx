import { useState } from 'react'
import { Download } from 'lucide-react'
import { useStore } from '../../store'
import { Badge, Button, Card, PageHeader, Toggle, cx } from '../../components/ui'
import { ProductVisual } from '../../components/ProductVisual'
import { defaultConfig } from '../../data/seed'
import { categories, staff } from '../../data/catalog'
import { fmtDate } from '../../lib/format'
import { balanceOf, paidOf, phaseOf, roleLabel } from '../../lib/workflow'
import type { Role } from '../../types'

function NumCell({ value, onSave, prefix = 'ETB' }: { value: number; onSave: (n: number) => void; prefix?: string }) {
  const [v, setV] = useState(String(value))
  const dirty = Number(v) !== value
  return (
    <div className="flex items-center gap-2">
      <div className="relative w-36">
        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[12px] text-ink-3 font-mono">{prefix}</span>
        <input
          value={v}
          onChange={(e) => setV(e.target.value.replace(/[^\d.]/g, ''))}
          onKeyDown={(e) => e.key === 'Enter' && dirty && onSave(Number(v))}
          className="w-full h-9 rounded-lg border border-line-strong bg-card pl-11 pr-2 text-sm num outline-none focus:border-ember"
        />
      </div>
      {dirty && (
        <Button size="sm" variant="primary" onClick={() => onSave(Number(v))}>
          Save
        </Button>
      )}
    </div>
  )
}

export function AdminProducts() {
  const { s, d } = useStore()
  return (
    <div>
      <PageHeader title="Products and designs" sub="Changes apply to the storefront and configurator immediately" />
      <div className="space-y-3">
        {s.products.map((p) => {
          const col = s.colors.find((c) => c.id === p.colorIds[0])!
          return (
            <Card key={p.id} className="p-4 flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="w-16 h-20 rounded-lg overflow-hidden bg-raised border border-line shrink-0">
                  <ProductVisual product={p} config={defaultConfig(p)} color={col} compact className="w-full h-full" />
                </div>
                <div className="min-w-0">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-[13px] text-ink-3">
                    {categories.find((c) => c.id === p.category)?.name} · {p.designIds.length} designs · {p.colorIds.length} colors
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {Object.entries(p.options)
                      .filter(([, on]) => on)
                      .map(([k]) => (
                        <Badge key={k}>{k}</Badge>
                      ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6 flex-wrap">
                <div>
                  <div className="text-[12px] text-ink-3 mb-1">Base price</div>
                  <NumCell value={p.basePrice} onSave={(n) => d({ type: 'product', id: p.id, patch: { basePrice: n } })} />
                </div>
                <div className="w-40">
                  <Toggle checked={p.available} onChange={(v) => d({ type: 'product', id: p.id, patch: { available: v } })} label={p.available ? 'Available' : 'Not available'} />
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-8">
        <Card className="p-5">
          <h2 className="font-medium mb-1">Design templates</h2>
          <p className="text-[13px] text-ink-3 mb-4">Disabled designs show as not available in the configurator</p>
          <div className="divide-y divide-line">
            {s.designs.map((dsg) => (
              <div key={dsg.id} className="flex items-center gap-4 py-3">
                <div className="w-10 h-12 rounded-md overflow-hidden bg-raised border border-line shrink-0">
                  <ProductVisual product={s.products[0]} config={{ ...defaultConfig(s.products[0]), designMode: 'predefined', designId: dsg.id }} color={s.colors[0]} compact className="w-full h-full" />
                </div>
                <div className="flex-1 text-sm">{dsg.name}</div>
                <NumCell value={dsg.surcharge} onSave={(n) => d({ type: 'design', id: dsg.id, patch: { surcharge: n } })} prefix="+" />
                <Toggle checked={dsg.enabled} onChange={(v) => d({ type: 'design', id: dsg.id, patch: { enabled: v } })} label="" />
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="font-medium mb-4">Colors</h2>
            <div className="divide-y divide-line">
              {s.colors.map((c) => (
                <div key={c.id} className="flex items-center gap-4 py-2.5">
                  <span className="size-7 rounded-md border border-black/10 shrink-0" style={{ background: c.hex }} />
                  <div className="flex-1 text-sm">{c.name}</div>
                  <NumCell value={c.surcharge} onSave={(n) => d({ type: 'color', id: c.id, patch: { surcharge: n } })} prefix="+" />
                  <Toggle checked={c.available} onChange={(v) => d({ type: 'color', id: c.id, patch: { available: v } })} label="" />
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="font-medium mb-4">Key types</h2>
            <div className="divide-y divide-line">
              {s.keyTypes.map((k) => (
                <div key={k.id} className="flex items-center gap-4 py-2.5">
                  <div className="flex-1 text-sm">
                    {k.name}
                    <div className="text-[12px] text-ink-3">{k.note}</div>
                  </div>
                  <NumCell value={k.price} onSave={(n) => d({ type: 'keyType', id: k.id, patch: { price: n } })} prefix="+" />
                  <Toggle checked={k.available} onChange={(v) => d({ type: 'keyType', id: k.id, patch: { available: v } })} label="" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export function AdminPricing() {
  const { s, d } = useStore()
  const r = s.rules
  const rows: { label: string; sub: string; value: number; key: keyof typeof r; prefix?: string }[] = [
    { label: 'Custom design fee', sub: 'Charged once per custom order', value: r.customDesignFee, key: 'customDesignFee' },
    { label: 'Custom glass', sub: 'Per unit', value: r.glassFee, key: 'glassFee' },
    { label: 'Installation', sub: 'Per unit, separate from product price', value: r.installationPerUnit, key: 'installationPerUnit' },
    { label: 'Free transport from', sub: 'Business rule: more than 5 units', value: r.freeTransportFromQty, key: 'freeTransportFromQty', prefix: 'qty' },
    { label: 'Quantity discount from', sub: 'Units in one order', value: r.bulkDiscountQty, key: 'bulkDiscountQty', prefix: 'qty' },
    { label: 'Quantity discount', sub: 'Percent off product total', value: r.bulkDiscountPct, key: 'bulkDiscountPct', prefix: '%' },
    { label: 'Booking payment', sub: 'Percent of total due before manufacturing', value: r.bookingPct, key: 'bookingPct', prefix: '%' },
  ]
  return (
    <div>
      <PageHeader title="Pricing and transport" sub="Try it: change a value here, then open the configurator and watch the price" />
      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <h2 className="font-medium mb-4">Price rules</h2>
          <div className="divide-y divide-line">
            {rows.map((row) => (
              <div key={row.key} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <div className="text-sm">{row.label}</div>
                  <div className="text-[12px] text-ink-3">{row.sub}</div>
                </div>
                <NumCell value={row.value} prefix={row.prefix} onSave={(n) => d({ type: 'rules', patch: { [row.key]: n } })} />
              </div>
            ))}
            {Object.entries(r.thickness).map(([t, v]) => (
              <div key={t} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <div className="text-sm">Thickness {t} cm</div>
                  <div className="text-[12px] text-ink-3">Added per door</div>
                </div>
                <NumCell value={v} prefix="+" onSave={(n) => d({ type: 'rules', patch: { thickness: { ...r.thickness, [t]: n } } })} />
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="font-medium mb-1">Transport zones</h2>
          <p className="text-[13px] text-ink-3 mb-4">Fee is set by the order location. Orders of {r.freeTransportFromQty} or more units travel free</p>
          <div className="divide-y divide-line">
            {s.zones.map((z) => (
              <div key={z.id} className="flex items-center justify-between gap-4 py-3">
                <div className="text-sm">{z.name}</div>
                <NumCell value={z.fee} onSave={(n) => d({ type: 'zone', id: z.id, patch: { fee: n } })} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

const users: { name: string; role: Role; phone: string; team?: string }[] = [
  { name: staff.admin, role: 'admin', phone: '+251 911 200 101' },
  { name: staff.seller, role: 'seller', phone: '+251 911 200 214', team: 'Bole showroom' },
  { name: 'Samuel Getachew', role: 'seller', phone: '+251 911 200 233', team: 'Piassa showroom' },
  { name: staff.designer, role: 'designer', phone: '+251 911 200 350', team: 'Design studio' },
  { name: staff.measurement, role: 'measurement', phone: '+251 911 200 412', team: 'Field team A' },
  { name: 'Tesfaye Alemu', role: 'production', phone: '+251 911 200 520', team: 'Workshop B' },
  { name: staff.installer, role: 'installer', phone: '+251 911 200 618', team: 'Install crew 2' },
]

export function AdminUsers() {
  const [active, setActive] = useState<Record<string, boolean>>({})
  return (
    <div>
      <PageHeader title="Users and roles" sub="Staff accounts and what each role can do" actions={<Button variant="primary">Add user</Button>} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[12px] text-ink-3 border-b border-line bg-raised/40">
              <th className="font-normal px-4 h-10">Name</th>
              <th className="font-normal px-4">Role</th>
              <th className="font-normal px-4 hidden md:table-cell">Team</th>
              <th className="font-normal px-4 hidden md:table-cell">Phone</th>
              <th className="font-normal px-4 text-right">Active</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const on = active[u.name] ?? true
              return (
                <tr key={u.name} className={cx('border-b border-line last:border-0', !on && 'text-ink-3')}>
                  <td className="px-4 py-3">{u.name}</td>
                  <td className="px-4 py-3">
                    <Badge>{roleLabel[u.role]}</Badge>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-ink-2">{u.team ?? '—'}</td>
                  <td className="px-4 py-3 hidden md:table-cell num text-ink-2">{u.phone}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <div className="w-10">
                        <Toggle checked={on} onChange={(v) => setActive({ ...active, [u.name]: v })} label="" />
                      </div>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
      <h2 className="font-medium mt-8 mb-3">Role permissions</h2>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {(
          [
            ['admin', 'Full system management, products, pricing, users, reports'],
            ['seller', 'Confirm orders, payments, customer communication, delivery and installer scheduling'],
            ['designer', 'Design drafts, revisions, sending designs for customer approval'],
            ['measurement', 'Book site visits, record and update measurements'],
            ['production', 'Production status, completion photos and quality check'],
            ['installer', 'Installation schedule, completion photos and customer sign-off'],
          ] as [Role, string][]
        ).map(([r, txt]) => (
          <Card key={r} className="p-4">
            <div className="font-medium text-sm">{roleLabel[r]}</div>
            <p className="text-[13px] text-ink-2 mt-1">{txt}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}

const templates = [
  ['Order submitted', 'Furniture House: we received order {ref}. A seller will confirm it shortly'],
  ['Seller confirmation', 'Order {ref} is confirmed. Next: {next_step}'],
  ['Clarification needed', 'Order {ref}: our seller needs a detail from you. Open the app or call {seller_phone}'],
  ['Design uploaded', 'Your design for {ref} is ready. Approve or request changes: {link}'],
  ['Measurement scheduled', 'Measurement visit for {ref} on {date} at {time}. {staff_name} will call before arriving'],
  ['Booking payment requested', 'Order {ref}: booking of ETB {amount} is due. Pay with telebirr: {link}'],
  ['Manufacturing started', 'Production of {ref} has started. Estimated completion {date}'],
  ['Final payment requested', 'Order {ref} is built. Balance ETB {amount} is due before delivery: {link}'],
  ['Delivery scheduled', 'Delivery of {ref} on {date}. Please be at {order_location}'],
  ['Order completed', 'Order {ref} is complete. Thank you for choosing Furniture House'],
]

export function AdminNotifications() {
  const [on, setOn] = useState<Record<string, boolean>>({})
  return (
    <div>
      <PageHeader title="SMS templates" sub="Sent automatically when an order reaches each event. WhatsApp and email depend on integration" />
      <Card className="divide-y divide-line">
        {templates.map(([ev, txt]) => (
          <div key={ev} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="sm:w-52 shrink-0 text-sm font-medium">{ev}</div>
            <div className="flex-1 text-[13px] text-ink-2 font-mono bg-raised/60 rounded-lg px-3 py-2">{txt}</div>
            <div className="w-24 shrink-0">
              <Toggle checked={on[ev] ?? true} onChange={(v) => setOn({ ...on, [ev]: v })} label="SMS" />
            </div>
          </div>
        ))}
      </Card>
    </div>
  )
}

export function AdminReports() {
  const { s } = useStore()
  const exportCsv = () => {
    const head = ['ref', 'created', 'customer', 'phone', 'product', 'qty', 'status', 'stage', 'order_location', 'total_etb', 'paid_etb', 'balance_etb']
    const rows = s.orders.map((o) => [o.ref, o.createdAt.slice(0, 10), o.customer.name, o.customer.phone, s.products.find((p) => p.id === o.config.productId)?.name, o.config.quantity, o.status, phaseOf(o.status), `${o.orderAddress.area}, ${o.orderAddress.subcity}`, o.price.total, paidOf(o), balanceOf(o)])
    const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `furniture-house-orders-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }
  const reports = ['Orders', 'Sales', 'Payments and outstanding balances', 'Products', 'Customers', 'Manufacturing lead time', 'Delivery', 'Installation', 'Operational performance']
  return (
    <div>
      <PageHeader title="Reports" sub="Exportable reports. The orders export works in this demo" />
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {reports.map((r, i) => (
          <Card key={r} className="p-5 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium">{r}</div>
              <div className="text-[12px] text-ink-3">CSV · {i === 0 ? `${s.orders.length} rows` : 'sample'}</div>
            </div>
            <Button size="sm" onClick={i === 0 ? exportCsv : undefined} disabled={i !== 0}>
              <Download size={16} strokeWidth={1.5} />
              Export
            </Button>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function AdminAudit() {
  const { s } = useStore()
  const entries = [
    ...s.audit,
    ...s.orders
      .flatMap((o) => o.timeline.map((t) => ({ id: `${o.ref}-${t.date}-${t.status}`, date: t.date, who: t.by, what: `${o.ref}: status → ${t.status}` })))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 60),
  ]
  return (
    <div>
      <PageHeader title="Activity log" sub="Who changed pricing, configuration and order status, and when" />
      <Card className="divide-y divide-line">
        {entries.map((e) => (
          <div key={e.id} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6 text-sm">
            <span className="text-[12px] text-ink-3 font-mono sm:w-44 shrink-0 num">{fmtDate(e.date, true)}</span>
            <span className="sm:w-56 shrink-0 text-ink-2 truncate">{e.who}</span>
            <span className="text-ink min-w-0 break-words">{e.what}</span>
          </div>
        ))}
      </Card>
    </div>
  )
}
