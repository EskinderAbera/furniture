import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ChevronLeft, MessageCircle, Phone, Search, ArrowRight } from 'lucide-react'
import { useStore } from '../../store'
import { Badge, Button, Card, Empty, Input, PageHeader, PriceTable, Row, StatusBadge, Textarea, cx } from '../../components/ui'
import { AddressBlock, ConfigList, OrderThumb, Timeline, useOrderLookups } from '../../components/OrderParts'
import { ProductVisual } from '../../components/ProductVisual'
import { actionsFor, balanceOf, paidOf, phaseOf, PHASES, roleLabel, waitingOn, type Phase } from '../../lib/workflow'
import { etb, fmtDate, m, relDays } from '../../lib/format'
import type { Order, Role } from '../../types'

export function OrdersList() {
  const { s } = useStore()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('phase') ?? 'All') as Phase | 'All' | 'Cancelled'
  const [q, setQ] = useState('')
  const counts = useMemo(() => {
    const c: Record<string, number> = { All: s.orders.length }
    for (const o of s.orders) {
      const k = o.status === 'Cancelled' ? 'Cancelled' : phaseOf(o.status)
      c[k] = (c[k] ?? 0) + 1
    }
    return c
  }, [s.orders])
  const list = s.orders.filter((o) => {
    const k = o.status === 'Cancelled' ? 'Cancelled' : phaseOf(o.status)
    if (tab !== 'All' && k !== tab) return false
    if (!q.trim()) return true
    const t = q.toLowerCase()
    return `${o.ref} ${o.customer.name} ${o.customer.phone} ${o.orderAddress.subcity} ${o.orderAddress.area} ${o.status}`.toLowerCase().includes(t)
  })
  const tabs: (Phase | 'All' | 'Cancelled')[] = ['All', ...PHASES.filter((p) => p !== 'Done'), 'Done', 'Cancelled']
  return (
    <div>
      <PageHeader title="Orders" sub={`${s.orders.length} orders · sample data`} />
      <div className="flex flex-col xl:flex-row gap-3 xl:items-center mb-4">
        <div className="flex gap-1 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setParams(t === 'All' ? {} : { phase: t })}
              className={cx('h-8 px-3 rounded-lg text-[13px] whitespace-nowrap border transition-colors', tab === t ? 'bg-ink text-card border-ink' : 'bg-card border-line text-ink-2 hover:text-ink')}
            >
              {t === 'Done' ? 'Completed' : t} <span className="num opacity-60 ml-1">{counts[t] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="relative xl:ml-auto xl:w-72">
          <Search size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none z-10" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Reference, customer, phone, location" className="pl-9 h-10" aria-label="Search orders" />
        </div>
      </div>
      <OrderTable orders={list} />
    </div>
  )
}

export function OrderTable({ orders }: { orders: Order[] }) {
  const { s } = useStore()
  const nav = useNavigate()
  if (!orders.length) return <Card><Empty title="No orders here" sub="Try another tab or clear the search" /></Card>
  return (
    <>
      {/* Desktop table */}
      <Card className="hidden md:block overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[12px] text-ink-3 border-b border-line bg-raised/40">
              <th className="font-normal px-4 h-10">Order</th>
              <th className="font-normal px-4">Customer</th>
              <th className="font-normal px-4 hidden xl:table-cell">Location</th>
              <th className="font-normal px-4">Status</th>
              <th className="font-normal px-4 hidden lg:table-cell">Waiting on</th>
              <th className="font-normal px-4 text-right">Total</th>
              <th className="font-normal px-4 text-right hidden lg:table-cell">Paid</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const w = waitingOn(o, s.rules.bookingPct)
              const product = s.products.find((p) => p.id === o.config.productId)!
              const paid = paidOf(o)
              return (
                <tr key={o.ref} onClick={() => nav(`/portal/orders/${o.ref}`)} className="border-b border-line last:border-0 hover:bg-raised/50 cursor-pointer transition-colors">
                  <td className="px-4 py-3">
                    <Link to={`/portal/orders/${o.ref}`} className="font-mono text-[13px] hover:underline" onClick={(e) => e.stopPropagation()}>
                      {o.ref}
                    </Link>
                    <div className="text-[13px] text-ink-3">
                      {product.name} × {o.config.quantity}
                      {o.config.designMode === 'custom' && <span className="text-ember-dark"> · custom</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{o.customer.name}</div>
                    <div className="text-[13px] text-ink-3 num">{o.customer.phone}</div>
                  </td>
                  <td className="px-4 py-3 hidden xl:table-cell text-ink-2">{o.orderAddress.subcity}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                    <div className="text-[12px] text-ink-3 mt-1">{relDays(o.timeline[o.timeline.length - 1].date)}</div>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-ink-2">{w ? roleLabel[w] : '—'}</td>
                  <td className="px-4 py-3 text-right num">{etb(o.price.total)}</td>
                  <td className="px-4 py-3 text-right num hidden lg:table-cell">
                    <span className={paid >= o.price.total ? 'text-ok' : paid ? 'text-ink' : 'text-ink-3'}>{paid >= o.price.total ? 'Paid' : paid ? `${Math.round((paid / o.price.total) * 100)}%` : '—'}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {orders.map((o) => {
          const w = waitingOn(o, s.rules.bookingPct)
          return (
            <Link key={o.ref} to={`/portal/orders/${o.ref}`} className="block rounded-xl border border-line bg-card p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[13px]">{o.ref}</span>
                <span className="num text-sm">{etb(o.price.total)}</span>
              </div>
              <div className="text-sm mt-1">{o.customer.name} · <span className="text-ink-3">{o.orderAddress.subcity}</span></div>
              <div className="flex items-center justify-between mt-2 gap-2">
                <StatusBadge status={o.status} />
                {w && <span className="text-[12px] text-ink-3">Waiting on {roleLabel[w].toLowerCase()}</span>}
              </div>
            </Link>
          )
        })}
      </div>
    </>
  )
}

export function OrderDetail() {
  const { ref } = useParams()
  const { s, d } = useStore()
  const [note, setNote] = useState('')
  const [actionNote, setActionNote] = useState('')
  const o = s.orders.find((x) => x.ref === ref)
  if (!o) return <Empty title="Order not found" action={<Link to="/portal/orders">Back to orders</Link>} />
  return <OrderDetailInner o={o} role={s.role} note={note} setNote={setNote} actionNote={actionNote} setActionNote={setActionNote} dispatch={d} />
}

function OrderDetailInner({ o, role, note, setNote, actionNote, setActionNote, dispatch: d }: { o: Order; role: Role; note: string; setNote: (s: string) => void; actionNote: string; setActionNote: (s: string) => void; dispatch: ReturnType<typeof useStore>['d'] }) {
  const { s } = useStore()
  const { product, color } = useOrderLookups(o)
  const actions = actionsFor(o, s.rules.bookingPct)
  const canDo = (r: Role) => role === 'admin' || r === role
  const mine = actions.filter((a) => canDo(a.role))
  const others = actions.filter((a) => !canDo(a.role) && a.primary)
  const w = waitingOn(o, s.rules.bookingPct)
  const paid = paidOf(o)
  const latest = o.designVersions[o.designVersions.length - 1]

  const run = (id: string) => {
    d({ type: 'act', ref: o.ref, actionId: id, note: actionNote.trim() || undefined })
    setActionNote('')
  }

  return (
    <div>
      <Link to="/portal/orders" className="inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink mb-4">
        <ChevronLeft size={16} strokeWidth={1.5} />
        Orders
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-[26px] font-medium font-mono tracking-[-0.01em]">{o.ref}</h1>
            <StatusBadge status={o.status} />
          </div>
          <p className="text-ink-2 mt-1">
            {product.name} × {o.config.quantity} · {o.customer.name} · placed {fmtDate(o.createdAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm">
            <Phone size={16} strokeWidth={1.5} />
            Call
          </Button>
          <Button size="sm">
            <MessageCircle size={16} strokeWidth={1.5} />
            WhatsApp
          </Button>
        </div>
      </div>

      {/* Action panel */}
      <Card className={cx('p-5 mb-6', mine.some((a) => a.primary) && 'border-ember/40 bg-ember-soft/30')}>
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
          <div>
            <div className="text-[13px] text-ink-3">Next step</div>
            <div className="font-medium mt-0.5">
              {w ? (
                <>
                  Waiting on {roleLabel[w].toLowerCase()}
                  {others.length > 0 && !mine.some((a) => a.primary) && <span className="text-ink-2 font-normal"> · {others[0].label.toLowerCase()}</span>}
                </>
              ) : o.status === 'Cancelled' ? (
                'Order cancelled'
              ) : (
                'Order completed'
              )}
            </div>
            {others.length > 0 && !mine.some((a) => a.primary) && (
              <p className="text-[13px] text-ink-3 mt-1">
                Switch to <span className="text-ink-2">{roleLabel[others[0].role]}</span> with “View as” to continue the demo
                {others[0].role === 'customer' && ', or use the button to simulate the customer'}
              </p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-2 lg:items-center">
            {mine.some((a) => a.primary) && (
              <Input value={actionNote} onChange={(e) => setActionNote(e.target.value)} placeholder="Note for the timeline (optional)" className="h-10 sm:w-64" />
            )}
            {mine.map((a) => (
              <Button key={a.id} variant={a.id === 'cancel' ? 'danger' : a.primary ? 'accent' : 'secondary'} onClick={() => run(a.id)}>
                {a.label}
                {a.primary && <ArrowRight size={16} strokeWidth={1.5} />}
              </Button>
            ))}
            {others
              .filter((a) => a.role === 'customer')
              .map((a) => (
                <Button key={a.id} variant="secondary" onClick={() => run(a.id)}>
                  Simulate customer: {a.label.toLowerCase()}
                </Button>
              ))}
          </div>
        </div>
      </Card>

      <div className="grid xl:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-6">
              <div className="w-full sm:w-52 shrink-0 self-start rounded-xl overflow-hidden bg-raised border border-line">
                <ProductVisual product={product} config={o.config} color={color} className="w-full h-auto" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-medium mb-3">Configuration</h2>
                <ConfigList o={o} />
              </div>
            </div>
          </Card>

          {(o.config.designMode === 'custom' || o.designVersions.length > 0) && (
            <Card className="p-5 sm:p-6">
              <h2 className="font-medium mb-3">Design</h2>
              {latest ? (
                <div className="flex gap-4 items-start">
                  <div className="w-28 rounded-lg overflow-hidden bg-raised border border-line shrink-0">
                    <ProductVisual product={product} config={{ ...o.config, designMode: 'predefined', designId: latest.templateId }} color={color} compact className="w-full h-auto" />
                  </div>
                  <div className="text-sm space-y-1">
                    {o.designVersions.map((v) => (
                      <div key={v.version}>
                        <Badge className="mr-2">v{v.version}</Badge>
                        <span className="text-ink-2">{v.note}</span> <span className="text-ink-3">· {fmtDate(v.date)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-ink-2">No design uploaded yet. The design team works from the customer notes and reference photos above</p>
              )}
            </Card>
          )}

          {o.measurement && (
            <Card className="p-5 sm:p-6">
              <h2 className="font-medium mb-3">Site measurement</h2>
              <div className="grid sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-ink-3 text-[13px]">Customer entered</div>
                  <div className="num">{m(o.config.height)} × {m(o.config.width)}</div>
                </div>
                <div>
                  <div className="text-ink-3 text-[13px]">Measured on site</div>
                  <div className="num font-medium">{m(o.measurement.height)} × {m(o.measurement.width)} · {o.measurement.thickness} cm</div>
                </div>
                <div>
                  <div className="text-ink-3 text-[13px]">By</div>
                  <div>{o.measurement.by} · {fmtDate(o.measurement.date)}</div>
                </div>
              </div>
              <p className="text-sm text-ink-2 mt-3">{o.measurement.notes}</p>
            </Card>
          )}

          <Card className="p-5 sm:p-6">
            <h2 className="font-medium mb-4">Timeline</h2>
            <Timeline o={o} />
          </Card>
        </div>

        <aside className="space-y-4">
          <Card className="p-5">
            <h3 className="font-medium mb-3">Customer</h3>
            <div className="text-sm">{o.customer.name}</div>
            <div className="text-sm text-ink-2 num">{o.customer.phone}</div>
            {o.customer.email && <div className="text-sm text-ink-2">{o.customer.email}</div>}
            <div className="border-t border-line my-4" />
            <div className="space-y-4">
              <AddressBlock title="Customer address" a={o.customer.address} />
              <AddressBlock title="Order location" a={o.orderAddress} tag={o.sameAddress ? 'same' : 'different site'} />
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="font-medium mb-2">Price and payments</h3>
            <PriceTable p={o.price} />
            <div className="border-t border-line mt-2 pt-2">
              <Row label="Paid" value={<span className="text-ok">{etb(paid)}</span>} />
              <Row label="Outstanding" value={etb(balanceOf(o))} />
            </div>
            {o.payments.map((p) => (
              <div key={p.id} className="flex justify-between text-[13px] text-ink-3 num mt-1">
                <span>{fmtDate(p.date)} · {p.kind} · {p.method}</span>
                <span>{etb(p.amount)}</span>
              </div>
            ))}
          </Card>
          <Card className="p-5">
            <h3 className="font-medium mb-3">Internal notes</h3>
            <div className="space-y-3 mb-3">
              {o.notes.length === 0 && <p className="text-sm text-ink-3">No notes yet</p>}
              {o.notes.map((n, i) => (
                <div key={i} className="text-sm">
                  <div className="text-ink">{n.text}</div>
                  <div className="text-[12px] text-ink-3">{n.by} · {fmtDate(n.date, true)}</div>
                </div>
              ))}
            </div>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note for the team" className="min-h-20" />
            <Button
              size="sm"
              className="mt-2"
              disabled={!note.trim()}
              onClick={() => {
                d({ type: 'note', ref: o.ref, text: note.trim() })
                setNote('')
              }}
            >
              Add note
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  )
}

/** Role-specific work queue: orders currently waiting on this role */
export function Queue() {
  const { s } = useStore()
  const role = s.role
  const mine = s.orders.filter((o) => {
    const w = waitingOn(o, s.rules.bookingPct)
    return role === 'admin' ? w && w !== 'customer' : w === role
  })
  const titles: Partial<Record<Role, [string, string]>> = {
    seller: ['Needs my action', 'Orders waiting on a seller decision'],
    designer: ['Design queue', 'Custom orders waiting for a design draft or upload'],
    measurement: ['Measurement visits', 'Visits to book and measurements to record'],
    production: ['Production queue', 'Confirmed orders ready for the workshop'],
    installer: ['My installations', 'Delivered orders with installation booked'],
    admin: ['All open work', 'Everything waiting on staff'],
  }
  const [t, sub] = titles[role] ?? ['Queue', '']
  const recent = s.orders.filter((o) => o.timeline.some((e) => e.by.includes(role === 'admin' ? '' : nameOf(role)))).slice(0, 5)
  return (
    <div>
      <PageHeader title={t} sub={sub} />
      {mine.length === 0 ? (
        <Card>
          <Empty title="Nothing waiting on you" sub="New work appears here as orders move along" />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 2xl:grid-cols-3 gap-3">
          {mine.map((o) => (
            <QueueCard key={o.ref} o={o} />
          ))}
        </div>
      )}
      {recent.length > 0 && role !== 'admin' && (
        <>
          <h2 className="text-sm text-ink-3 mt-10 mb-3">Recently handled by you</h2>
          <OrderTable orders={recent} />
        </>
      )}
    </div>
  )
}

const nameOf = (r: Role) =>
  ({ seller: 'Hanna', designer: 'Dawit', production: 'Workshop', measurement: 'Yonas', installer: 'Abel', admin: 'Meron', customer: '§' })[r]

function QueueCard({ o }: { o: Order }) {
  const { s, d } = useStore()
  const a = actionsFor(o, s.rules.bookingPct).find((x) => x.primary && (x.role === s.role || s.role === 'admin'))
  const product = s.products.find((p) => p.id === o.config.productId)!
  return (
    <Card className="p-4 flex flex-col">
      <div className="flex gap-3">
        <OrderThumb o={o} className="w-14 h-16" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <Link to={`/portal/orders/${o.ref}`} className="font-mono text-[13px] hover:underline">
              {o.ref}
            </Link>
            <span className="text-[12px] text-ink-3">{relDays(o.timeline[o.timeline.length - 1].date)}</span>
          </div>
          <div className="text-sm font-medium truncate">{product.name} × {o.config.quantity}</div>
          <div className="text-[13px] text-ink-2 truncate">{o.customer.name} · {o.orderAddress.subcity}, {o.orderAddress.area}</div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <StatusBadge status={o.status} />
        {s.role === 'production' && <span className="text-[12px] text-ink-3 font-mono">{o.measurement ? `${m(o.measurement.height)} × ${m(o.measurement.width)}` : ''}</span>}
      </div>
      <div className="mt-4 flex gap-2">
        {a && (
          <Button size="sm" variant="accent" className="flex-1" onClick={() => d({ type: 'act', ref: o.ref, actionId: a.id })}>
            {a.label}
          </Button>
        )}
        <Link to={`/portal/orders/${o.ref}`} className="h-8 px-3 rounded-[10px] border border-line-strong text-[13px] grid place-items-center hover:bg-raised">
          Open
        </Link>
      </div>
    </Card>
  )
}
