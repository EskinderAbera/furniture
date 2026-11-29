import type { Notice, Order, Payment, PricingRules } from '../types'
import { actionsFor, balanceOf, bookingDue, customerMessage, smsStatuses, type Action } from './workflow'
import { etb } from './format'

let counter = 0
export const uid = () => `${Date.now().toString(36)}${(counter++).toString(36)}`

export interface ApplyResult {
  order: Order
  notice?: Notice
}

export function applyAction(
  o: Order,
  action: Action,
  by: string,
  rules: PricingRules,
  opts: { date?: string; note?: string; payMethod?: string } = {},
): ApplyResult {
  const date = opts.date ?? new Date().toISOString()
  let order: Order = { ...o, status: action.next }

  if (action.needsPayment) {
    const amount = action.needsPayment === 'booking' ? bookingDue(o, rules.bookingPct) : balanceOf(o)
    if (amount > 0) {
      const p: Payment = {
        id: uid(),
        date,
        amount,
        kind: action.needsPayment === 'booking' ? 'Booking' : 'Final balance',
        method: opts.payMethod ?? 'telebirr',
      }
      order.payments = [...o.payments, p]
    }
  }

  if (action.id === 'upload-design') {
    const v = o.designVersions.length + 1
    order.designVersions = [
      ...o.designVersions,
      { version: v, date, templateId: v % 2 ? 'diamond' : 'four-panel', note: v === 1 ? 'First draft from your reference photos' : 'Revised after your comments' },
    ]
  }

  if (action.id === 'record-measure') {
    const c = o.config
    order.measurement = {
      height: Math.min(c.height + 1, 216),
      width: c.width - 1,
      thickness: c.thickness,
      date,
      by,
      notes: 'Frame is slightly out of square on the hinge side. Leaf width reduced by 1 cm',
    }
  }

  const note = opts.note ?? action.note
  order.timeline = [...o.timeline, { date, status: action.next, by, note }]

  let notice: Notice | undefined
  if (smsStatuses.has(action.next) || action.next === 'Design Pending') {
    let body = customerMessage[action.next] ?? action.next
    if (action.next === 'Payment Pending') body += `. Amount due: ${etb(bookingDue(order, rules.bookingPct))}`
    if (action.next === 'Final Payment Pending') body += `. Balance: ${etb(balanceOf(order))}`
    notice = {
      id: uid(),
      date,
      orderRef: o.ref,
      title: action.next,
      body,
      channel: smsStatuses.has(action.next) ? 'SMS' : 'App',
      read: false,
    }
  }
  return { order, notice }
}

/** Walk an order forward along its primary path until it reaches `target`. Used for seed data. */
export function walkTo(o: Order, target: string, rules: PricingRules, startDaysAgo: number, names: Record<string, string>) {
  let order = o
  const notices: Notice[] = []
  let guard = 0
  const stepHours = (startDaysAgo * 24) / 30
  let t = new Date(o.createdAt).getTime()
  while (order.status !== target && guard++ < 40) {
    const acts = actionsFor(order, rules.bookingPct)
    const next = target === 'Cancelled' ? acts.find((a) => a.id === 'cancel') : acts.find((a) => a.primary)
    if (!next) break
    t += stepHours * 3600000 * (0.6 + ((guard * 7) % 5) / 5)
    const r = applyAction(order, next, names[next.role] ?? 'System', rules, { date: new Date(Math.min(t, Date.now() - 3600000)).toISOString() })
    order = r.order
    if (r.notice) notices.push({ ...r.notice, read: true })
  }
  return { order, notices }
}
