import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, MessageCircle, Phone, PenTool, Ruler, Wallet, CheckCircle2, Bell } from 'lucide-react'
import { isMyOrder, useStore } from '../../store'
import { Badge, Button, Card, Empty, Input, Label, LinkButton, Modal, PriceTable, Row, StatusBadge, Textarea, cx, Choice, Segmented } from '../../components/ui'
import { AddressBlock, ConfigList, JourneyStepper, OrderThumb, Timeline, useOrderLookups } from '../../components/OrderParts'
import { ProductVisual } from '../../components/ProductVisual'
import { actionsFor, balanceOf, bookingDue, customerMessage, paidOf, type Action } from '../../lib/workflow'
import { etb, fmtDate, m, relDays } from '../../lib/format'
import { demoCustomer } from '../../data/seed'
import type { Order } from '../../types'

export function Login() {
  const { d } = useStore()
  const nav = useNavigate()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [phone, setPhone] = useState(demoCustomer.phone)
  const [otpSent, setOtpSent] = useState(false)
  return (
    <div className="max-w-[440px] mx-auto px-4 py-12 sm:py-20">
      <h1 className="text-[28px] font-medium tracking-[-0.01em]">{mode === 'in' ? 'Sign in' : 'Create an account'}</h1>
      <p className="text-ink-2 mt-1">{mode === 'in' ? 'Use the phone number you ordered with' : 'We send order updates to this number by SMS'}</p>
      <Card className="p-5 mt-6 space-y-4">
        <Segmented
          value={mode}
          onChange={(v) => {
            setMode(v)
            setOtpSent(false)
          }}
          options={[
            { value: 'in', label: 'Sign in' },
            { value: 'up', label: 'Register' },
          ]}
        />
        {mode === 'up' && (
          <div>
            <Label htmlFor="fn">Full name</Label>
            <Input id="fn" defaultValue="" placeholder="e.g. Selamawit Tesfaye" />
          </div>
        )}
        <div>
          <Label htmlFor="pn">Phone</Label>
          <Input id="pn" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
        </div>
        {otpSent && (
          <div className="enter">
            <Label htmlFor="otp" hint="Demo code: any 6 digits">
              Code from SMS
            </Label>
            <Input id="otp" defaultValue="482913" inputMode="numeric" className="font-mono tracking-[0.3em]" />
          </div>
        )}
        <Button
          variant="accent"
          size="lg"
          className="w-full"
          onClick={() => {
            if (!otpSent) return setOtpSent(true)
            d({ type: 'signIn' })
            nav('/account')
          }}
        >
          {otpSent ? 'Verify and continue' : 'Send code'}
        </Button>
      </Card>
      <p className="text-[13px] text-ink-3 mt-4">Demo: signs you in as {demoCustomer.name}, who already has three orders</p>
    </div>
  )
}

export function Submitted() {
  const { ref } = useParams()
  const { s } = useStore()
  const o = s.orders.find((x) => x.ref === ref)
  if (!o) return <Empty title="Order not found" />
  const paid = paidOf(o)
  return (
    <div className="max-w-[720px] mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="enter">
        <CheckCircle2 size={28} strokeWidth={1.5} className="text-ok" />
        <h1 className="text-[30px] sm:text-[36px] font-medium tracking-[-0.02em] mt-4">Order sent to the seller</h1>
        <p className="text-ink-2 mt-2">
          Your reference is <span className="font-mono text-ink">{o.ref}</span>. We sent it to {o.customer.phone} by SMS
        </p>
      </div>
      <Card className="mt-8 p-5 flex gap-4 items-center">
        <OrderThumb o={o} className="w-20 h-24" />
        <div className="flex-1 min-w-0">
          <StatusBadge status={o.status} />
          <div className="font-medium mt-2">{s.products.find((x) => x.id === o.config.productId)?.name}</div>
          <div className="text-sm text-ink-2 num">
            {o.config.quantity} × · {etb(o.price.total)} total · {paid ? `${etb(paid)} paid` : 'nothing paid yet'}
          </div>
        </div>
      </Card>
      <h2 className="font-medium mt-10 mb-4">What happens next</h2>
      <ol className="space-y-4">
        {[
          ['Seller confirmation', 'A seller checks the product, sizes, location and price, usually within one working day. They call you if anything needs clarifying'],
          ...(o.config.designMode === 'custom' ? [['Design approval', 'Our design team draws your custom design. You approve it here or ask for changes']] : []),
          ['Site measurement', 'Our measurement team visits your order location and confirms the final sizes with you'],
          ['Manufacturing', 'Production starts once measurements and any booking payment are confirmed'],
          ['Delivery' + (o.installation ? ' and installation' : ''), 'You pay the remaining balance, then we deliver' + (o.installation ? ' and install' : '')],
        ].map(([t, dsc], i) => (
          <li key={t} className="flex gap-4">
            <span className="size-7 rounded-full border border-line-strong bg-card grid place-items-center text-[12px] font-mono text-ink-2 shrink-0">{i + 1}</span>
            <div>
              <div className="font-medium text-sm">{t}</div>
              <div className="text-sm text-ink-2">{dsc}</div>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3 mt-10">
        <LinkButton to={`/orders/${o.ref}`} variant="accent" size="lg">
          Track this order
        </LinkButton>
        <LinkButton to="/shop" size="lg">
          Keep shopping
        </LinkButton>
      </div>
    </div>
  )
}

export function Account() {
  const { s } = useStore()
  const mine = s.orders.filter(isMyOrder)
  const active = mine.filter((o) => !['Order Completed', 'Cancelled'].includes(o.status))
  const past = mine.filter((o) => ['Order Completed', 'Cancelled'].includes(o.status))
  const needsMe = active.filter((o) => actionsFor(o, s.rules.bookingPct).some((a) => a.role === 'customer'))
  if (!s.signedIn)
    return (
      <div className="max-w-[560px] mx-auto px-4">
        <Empty title="Sign in to see your orders" sub="Use the phone number you ordered with" action={<LinkButton to="/login" variant="accent">Sign in</LinkButton>} />
      </div>
    )
  return (
    <div className="max-w-[1080px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-medium tracking-[-0.01em]">My orders</h1>
          <p className="text-ink-2 mt-1">
            {demoCustomer.name} · {demoCustomer.phone}
          </p>
        </div>
        <LinkButton to="/shop">New order</LinkButton>
      </div>

      {needsMe.length > 0 && (
        <div className="mt-6 rounded-xl border border-ember/30 bg-ember-soft/50 p-4">
          <div className="text-sm font-medium text-ember-dark">{needsMe.length === 1 ? 'One order needs' : `${needsMe.length} orders need`} your action</div>
          <div className="mt-2 space-y-1">
            {needsMe.map((o) => (
              <Link key={o.ref} to={`/orders/${o.ref}`} className="block text-sm hover:underline">
                <span className="font-mono">{o.ref}</span> · {customerMessage[o.status] ?? o.status}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_300px] gap-8 mt-8">
        <div>
          <h2 className="text-sm text-ink-3 mb-3">Active · {active.length}</h2>
          <div className="space-y-3">{active.length ? active.map((o) => <OrderCard key={o.ref} o={o} />) : <Card className="p-2"><Empty title="No active orders" /></Card>}</div>
          <h2 className="text-sm text-ink-3 mb-3 mt-8">History · {past.length}</h2>
          <div className="space-y-3">
            {past.map((o) => (
              <OrderCard key={o.ref} o={o} />
            ))}
          </div>
        </div>
        <aside className="space-y-4">
          <Card className="p-5">
            <h3 className="font-medium mb-3">Profile</h3>
            <Row label="Name" value={demoCustomer.name} />
            <Row label="Phone" value={demoCustomer.phone} />
            <Row label="Email" value={demoCustomer.email} />
          </Card>
          <Card className="p-5">
            <h3 className="font-medium mb-3">Saved addresses</h3>
            <AddressBlock title="Home" a={demoCustomer.address} tag="default" />
          </Card>
        </aside>
      </div>
    </div>
  )
}

function OrderCard({ o }: { o: Order }) {
  const { product } = useOrderLookups(o)
  return (
    <Link to={`/orders/${o.ref}`} className="flex gap-4 p-4 rounded-2xl border border-line bg-card hover:border-line-strong transition-colors">
      <OrderThumb o={o} className="w-16 h-20 sm:w-20 sm:h-24" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <span className="font-mono text-[13px] text-ink-3">{o.ref}</span>
          <StatusBadge status={o.status} />
        </div>
        <div className="font-medium mt-1">
          {product.name} <span className="text-ink-3 font-normal">× {o.config.quantity}</span>
        </div>
        <div className="text-sm text-ink-2 mt-0.5">{customerMessage[o.status]}</div>
        <div className="text-[13px] text-ink-3 mt-2 num">
          Ordered {fmtDate(o.createdAt)} · {etb(o.price.total)}
        </div>
      </div>
    </Link>
  )
}

export function OrderTrack() {
  const { ref } = useParams()
  const { s, d } = useStore()
  const o = s.orders.find((x) => x.ref === ref)
  const [pay, setPay] = useState<Action | null>(null)
  const [contact, setContact] = useState(false)
  if (!o) return <Empty title="Order not found" action={<LinkButton to="/account">My orders</LinkButton>} />
  const product = s.products.find((x) => x.id === o.config.productId)!
  const color = s.colors.find((x) => x.id === o.config.colorId) ?? s.colors[0]
  const mine = actionsFor(o, s.rules.bookingPct).filter((a) => a.role === 'customer')
  const paid = paidOf(o)
  const latestDesign = o.designVersions[o.designVersions.length - 1]

  return (
    <div className="max-w-[1080px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <Link to="/account" className="inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink">
        <ChevronLeft size={16} strokeWidth={1.5} />
        My orders
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4 mt-4">
        <div>
          <div className="font-mono text-[13px] text-ink-3">{o.ref}</div>
          <h1 className="text-[26px] sm:text-[30px] font-medium tracking-[-0.01em] mt-1">{customerMessage[o.status] ?? o.status}</h1>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={o.status} />
            <span className="text-[13px] text-ink-3">Updated {relDays(o.timeline[o.timeline.length - 1].date).toLowerCase()}</span>
          </div>
        </div>
        <Button onClick={() => setContact(true)}>
          <MessageCircle size={16} strokeWidth={1.5} />
          Contact seller
        </Button>
      </div>

      <Card className="p-5 sm:p-6 mt-6">
        <JourneyStepper o={o} />
      </Card>

      {/* Customer actions */}
      {mine.length > 0 && o.status === 'Customer Design Review' && latestDesign && (
        <DesignApproval o={o} onAct={(id, note) => d({ type: 'act', ref: o.ref, actionId: id, note })} />
      )}
      {mine.length > 0 && o.status !== 'Customer Design Review' && (
        <Card className="mt-4 p-5 border-ember/30 bg-ember-soft/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex gap-3">
              {o.status === 'Measurement Completed' ? <Ruler size={18} strokeWidth={1.5} className="text-ember-dark mt-0.5" /> : o.status.includes('Payment') ? <Wallet size={18} strokeWidth={1.5} className="text-ember-dark mt-0.5" /> : <Bell size={18} strokeWidth={1.5} className="text-ember-dark mt-0.5" />}
              <div>
                <div className="font-medium">Your action is needed</div>
                {o.status === 'Measurement Completed' && o.measurement && (
                  <p className="text-sm text-ink-2 mt-0.5">
                    Measured on site: {m(o.measurement.height)} × {m(o.measurement.width)}, {o.measurement.thickness} cm. {o.measurement.notes}
                  </p>
                )}
                {o.status === 'Payment Pending' && <p className="text-sm text-ink-2 mt-0.5 num">Booking of {etb(bookingDue(o, s.rules.bookingPct))} reserves your workshop slot</p>}
                {o.status === 'Final Payment Pending' && <p className="text-sm text-ink-2 mt-0.5 num">Production is done. Balance due before delivery: {etb(balanceOf(o))}</p>}
                {o.status === 'Modification Required' && <p className="text-sm text-ink-2 mt-0.5">{o.timeline[o.timeline.length - 1].note ?? 'The seller asked you to check the details of this order'}</p>}
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              {mine.map((a) => (
                <Button key={a.id} variant={a.primary ? 'accent' : 'secondary'} onClick={() => (a.needsPayment ? setPay(a) : d({ type: 'act', ref: o.ref, actionId: a.id }))}>
                  {a.label}
                </Button>
              ))}
            </div>
          </div>
        </Card>
      )}

      <div className="grid lg:grid-cols-[1fr_340px] gap-6 mt-6">
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <div className="flex gap-5 flex-col sm:flex-row">
              <div className="w-full sm:w-44 shrink-0 self-start rounded-xl overflow-hidden bg-raised border border-line">
                <ProductVisual product={product} config={o.config} color={color} compact className="w-full h-auto" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-medium mb-3">Order details</h2>
                <ConfigList o={o} />
              </div>
            </div>
          </Card>
          <Card className="p-5 sm:p-6">
            <h2 className="font-medium mb-4">Timeline</h2>
            <Timeline o={o} />
          </Card>
        </div>
        <aside className="space-y-4">
          <Card className="p-5">
            <h3 className="font-medium mb-2">Price</h3>
            <PriceTable p={o.price} compact />
            <div className="border-t border-line mt-2 pt-2">
              <Row label="Paid" value={<span className="text-ok">{etb(paid)}</span>} />
              <Row label="Balance" value={etb(balanceOf(o))} />
            </div>
            {o.payments.length > 0 && (
              <div className="mt-3 space-y-1">
                {o.payments.map((p) => (
                  <div key={p.id} className="flex justify-between text-[13px] text-ink-3 num">
                    <span>
                      {fmtDate(p.date)} · {p.kind} · {p.method}
                    </span>
                    <span>{etb(p.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card className="p-5 space-y-4">
            <AddressBlock title="Customer address" a={o.customer.address} />
            <div className="border-t border-line" />
            <AddressBlock title="Order location" a={o.orderAddress} tag={o.sameAddress ? 'same as customer' : 'different site'} />
          </Card>
        </aside>
      </div>

      <PayModal order={o} action={pay} onClose={() => setPay(null)} onPay={(method) => {
        if (pay) d({ type: 'act', ref: o.ref, actionId: pay.id, payMethod: method })
        setPay(null)
      }} />
      <Modal open={contact} onClose={() => setContact(false)} title="Contact your seller">
        <div className="space-y-3">
          <p className="text-sm text-ink-2">Hanna Girma handles this order</p>
          <div className="grid grid-cols-2 gap-2">
            <Button>
              <Phone size={16} strokeWidth={1.5} />
              Call
            </Button>
            <Button>
              <MessageCircle size={16} strokeWidth={1.5} />
              WhatsApp
            </Button>
          </div>
          <Label htmlFor="msg">Or leave a message on the order</Label>
          <Textarea id="msg" placeholder="Your message" />
          <Button variant="accent" className="w-full" onClick={() => setContact(false)}>
            Send
          </Button>
        </div>
      </Modal>
    </div>
  )
}

function DesignApproval({ o, onAct }: { o: Order; onAct: (id: string, note?: string) => void }) {
  const { product, color } = useOrderLookups(o)
  const v = o.designVersions[o.designVersions.length - 1]
  const [mode, setMode] = useState<'view' | 'change'>('view')
  const [note, setNote] = useState('')
  return (
    <Card className="mt-4 p-5 sm:p-6 border-ember/30">
      <div className="flex items-center gap-2 text-ember-dark text-sm font-medium">
        <PenTool size={16} strokeWidth={1.5} />
        Design ready for your review
      </div>
      <div className="grid sm:grid-cols-[220px_1fr] gap-6 mt-4">
        <div className="rounded-xl overflow-hidden bg-raised border border-line">
          <ProductVisual product={product} config={{ ...o.config, designMode: 'predefined', designId: v.templateId }} color={color} className="w-full h-auto" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Badge>Version {v.version}</Badge>
            <span className="text-[13px] text-ink-3">{fmtDate(v.date, true)} · Dawit Bekele, design team</span>
          </div>
          <p className="text-sm text-ink-2 mt-3">{v.note}</p>
          <p className="text-sm text-ink-2 mt-2">Your request: “{o.config.customNotes}”</p>
          {o.designVersions.length > 1 && <p className="text-[13px] text-ink-3 mt-2">{o.designVersions.length - 1} earlier {o.designVersions.length === 2 ? 'version' : 'versions'} on record</p>}
          {mode === 'view' ? (
            <div className="flex flex-wrap gap-2 mt-5">
              <Button variant="accent" onClick={() => onAct('approve-design', `Approved version ${v.version}`)}>
                Approve design
              </Button>
              <Button onClick={() => setMode('change')}>Request changes</Button>
            </div>
          ) : (
            <div className="mt-4 space-y-3 enter">
              <Textarea placeholder="What should change" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="flex gap-2">
                <Button variant="accent" disabled={!note.trim()} onClick={() => onAct('revise-design', note)}>
                  Send to designer
                </Button>
                <Button variant="ghost" onClick={() => setMode('view')}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

function PayModal({ order, action, onClose, onPay }: { order: Order; action: Action | null; onClose: () => void; onPay: (method: string) => void }) {
  const { s } = useStore()
  const [method, setMethod] = useState('telebirr')
  const [busy, setBusy] = useState(false)
  if (!action) return null
  const amt = action.needsPayment === 'booking' ? bookingDue(order, s.rules.bookingPct) : balanceOf(order)
  return (
    <Modal open onClose={onClose} title={action.needsPayment === 'booking' ? 'Booking payment' : 'Final payment'}>
      <div className="text-center py-2">
        <div className="text-[13px] text-ink-3">Amount due</div>
        <div className="text-[32px] font-medium num">{etb(amt)}</div>
        <div className="text-[13px] text-ink-3 font-mono">{order.ref}</div>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4">
        {['telebirr', 'CBE Birr', 'Bank transfer'].map((mth) => (
          <Choice key={mth} selected={method === mth} onClick={() => setMethod(mth)} title={mth} className="py-2.5" />
        ))}
      </div>
      <Button
        variant="accent"
        size="lg"
        className={cx('w-full mt-5')}
        disabled={busy}
        onClick={() => {
          setBusy(true)
          setTimeout(() => {
            setBusy(false)
            onPay(method)
          }, 900)
        }}
      >
        {busy ? 'Confirming payment' : `Pay ${etb(amt)}`}
      </Button>
      <p className="text-[12px] text-ink-3 text-center mt-3">Demo payment, no money moves</p>
    </Modal>
  )
}

export function Notifications() {
  const { s, d } = useStore()
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const list = s.notices.filter((n) => filter === 'all' || !n.read)
  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[30px] font-medium tracking-[-0.01em]">Notifications</h1>
          <p className="text-ink-2 mt-1">Every update is also sent by SMS to {demoCustomer.phone}</p>
        </div>
        <Button size="sm" onClick={() => d({ type: 'readAll' })}>
          Mark all read
        </Button>
      </div>
      <div className="mt-6 w-56">
        <Segmented value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread' }]} />
      </div>
      <Card className="mt-4 divide-y divide-line">
        {list.length === 0 && <Empty title="You are up to date" />}
        {list.map((n) => (
          <Link key={n.id} to={`/orders/${n.orderRef}`} className="flex gap-4 p-4 hover:bg-raised/50 transition-colors first:rounded-t-2xl last:rounded-b-2xl">
            <span className={cx('mt-2 size-2 rounded-full shrink-0', n.read ? 'bg-transparent' : 'bg-ember')} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <span className={cx('text-sm', !n.read && 'font-medium')}>{n.title}</span>
                <span className="text-[12px] text-ink-3 shrink-0">{relDays(n.date)}</span>
              </div>
              <p className="text-sm text-ink-2 mt-0.5">{n.body}</p>
              <div className="text-[12px] text-ink-3 mt-1 font-mono">
                {n.orderRef} · {n.channel}
              </div>
            </div>
          </Link>
        ))}
      </Card>
    </div>
  )
}
