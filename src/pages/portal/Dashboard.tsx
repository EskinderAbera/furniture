import { Link } from 'react-router-dom'
import { useStore } from '../../store'
import { Card, PageHeader, StatusBadge } from '../../components/ui'
import { OrderTable } from './Orders'
import { balanceOf, paidOf, phaseOf, PHASES, roleLabel, waitingOn } from '../../lib/workflow'
import { etb, relDays } from '../../lib/format'
import { categories } from '../../data/catalog'

export default function Dashboard() {
  const { s } = useStore()
  const isAdmin = s.role === 'admin'
  const o = s.orders
  const open = o.filter((x) => !['Order Completed', 'Cancelled'].includes(x.status))
  const by = (pred: (st: string) => boolean) => o.filter((x) => pred(x.status)).length
  const newToday = o.filter((x) => Date.now() - new Date(x.createdAt).getTime() < 3 * 86400000).length

  const stats = [
    { label: 'Pending seller review', value: by((st) => ['Pending Seller Confirmation', 'Seller Review', 'Modification Required'].includes(st)), to: '/portal/orders?phase=Review', accent: true },
    { label: 'In manufacturing', value: by((st) => phaseOf(st) === 'Production') },
    { label: 'Outstanding payments', value: etb(open.reduce((sum, x) => sum + balanceOf(x), 0)), sub: `${by((st) => st.includes('Payment Pending'))} payment requests open` },
    { label: 'Completed', value: by((st) => st === 'Order Completed'), sub: `${by((st) => st === 'Cancelled')} cancelled` },
  ]

  // pipeline: open orders by phase
  const phases = PHASES.filter((p) => p !== 'Done')
  const pipeline = phases.map((p) => ({ p, n: open.filter((x) => phaseOf(x.status) === p).length }))
  const maxN = Math.max(1, ...pipeline.map((x) => x.n))

  const sellerNeeds = o.filter((x) => waitingOn(x, s.rules.bookingPct) === 'seller')
  const sales = o.filter((x) => x.status !== 'Cancelled').reduce((sum, x) => sum + x.price.total, 0)
  const collected = o.reduce((sum, x) => sum + paidOf(x), 0)

  const byCategory = categories.map((c) => {
    const list = o.filter((x) => s.products.find((p) => p.id === x.config.productId)?.category === c.id && x.status !== 'Cancelled')
    return { name: c.name, n: list.length, value: list.reduce((sum, x) => sum + x.price.total, 0) }
  })
  const maxV = Math.max(1, ...byCategory.map((x) => x.value))

  return (
    <div>
      <PageHeader title={isAdmin ? 'Overview' : 'Seller dashboard'} sub={`November 2026 · ${newToday} new orders in the last 3 days`} />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {stats.map((st) => (
          <Card key={st.label} className="p-5">
            <div className="text-[13px] text-ink-2">{st.label}</div>
            <div className={`text-[28px] leading-none font-medium num mt-3 ${st.accent ? 'text-ember-dark' : ''}`}>{st.value}</div>
            {st.sub && <div className="text-[12px] text-ink-3 mt-2">{st.sub}</div>}
            {st.to && (
              <Link to={st.to} className="text-[12px] text-ink-3 hover:text-ink mt-2 inline-block">
                Review now
              </Link>
            )}
          </Card>
        ))}
      </div>

      <div className="grid xl:grid-cols-[1.6fr_1fr] gap-4 mt-4">
        <Card className="p-5 sm:p-6">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-medium">Open orders by stage</h2>
            <span className="text-[12px] text-ink-3 font-mono num">{open.length} open</span>
          </div>
          <div className="space-y-3">
            {pipeline.map(({ p, n }) => (
              <Link key={p} to={`/portal/orders?phase=${p}`} className="grid grid-cols-[110px_1fr_32px] items-center gap-3 group">
                <span className="text-sm text-ink-2 group-hover:text-ink">{p}</span>
                <span className="h-7 rounded-md bg-raised overflow-hidden">
                  <span className={`block h-full rounded-md transition-[width] duration-500 ${p === 'Review' ? 'bg-ember' : 'bg-[#cfc5b6]'}`} style={{ width: `${(n / maxN) * 100}%` }} />
                </span>
                <span className="text-sm num text-right">{n}</span>
              </Link>
            ))}
          </div>
          <p className="text-[12px] text-ink-3 mt-5">Review is highlighted: orders cannot move to design, measurement or production until a seller confirms them</p>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-medium">Waiting on seller</h2>
            <Link to="/portal/queue" className="text-[13px] text-ink-3 hover:text-ink">
              Open queue
            </Link>
          </div>
          <div className="divide-y divide-line">
            {sellerNeeds.slice(0, 6).map((x) => (
              <Link key={x.ref} to={`/portal/orders/${x.ref}`} className="flex items-center justify-between gap-3 py-2.5 hover:bg-raised/40 -mx-2 px-2 rounded-lg">
                <div className="min-w-0">
                  <div className="text-sm truncate">{x.customer.name}</div>
                  <div className="text-[12px] text-ink-3 font-mono">{x.ref} · {relDays(x.timeline[x.timeline.length - 1].date)}</div>
                </div>
                <StatusBadge status={x.status} />
              </Link>
            ))}
            {sellerNeeds.length === 0 && <p className="text-sm text-ink-3 py-4">Nothing waiting</p>}
          </div>
        </Card>
      </div>

      {isAdmin && (
        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-4 mt-4">
          <Card className="p-5 sm:p-6">
            <h2 className="font-medium mb-4">Sales</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-[13px] text-ink-2">Order value</div>
                <div className="text-[20px] font-medium num mt-1">{etb(sales)}</div>
              </div>
              <div>
                <div className="text-[13px] text-ink-2">Collected</div>
                <div className="text-[20px] font-medium num mt-1">{etb(collected)}</div>
              </div>
              <div>
                <div className="text-[13px] text-ink-2">Cancellation rate</div>
                <div className="text-[20px] font-medium num mt-1">{Math.round((by((st) => st === 'Cancelled') / o.length) * 100)}%</div>
              </div>
            </div>
          </Card>
          <Card className="p-5 sm:p-6">
            <h2 className="font-medium mb-4">Order value by category</h2>
            <div className="space-y-3">
              {byCategory.map((c) => (
                <div key={c.name} className="grid grid-cols-[130px_1fr_120px] items-center gap-3 text-sm">
                  <span className="text-ink-2">{c.name}</span>
                  <span className="h-2 rounded-full bg-raised overflow-hidden">
                    <span className="block h-full bg-ink/70 rounded-full" style={{ width: `${(c.value / maxV) * 100}%` }} />
                  </span>
                  <span className="text-right num">{etb(c.value)} <span className="text-ink-3">· {c.n}</span></span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      <div className="mt-8">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="font-medium">Latest orders</h2>
          <Link to="/portal/orders" className="text-[13px] text-ink-3 hover:text-ink">
            All orders
          </Link>
        </div>
        <OrderTable orders={o.slice(0, 6)} />
      </div>
      <p className="text-[12px] text-ink-3 mt-6">Signed in as {roleLabel[s.role]}</p>
    </div>
  )
}
