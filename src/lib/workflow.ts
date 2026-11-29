import type { Order, Role } from '../types'

export const STATUSES = [
  'Draft',
  'Submitted',
  'Pending Seller Confirmation',
  'Seller Review',
  'Modification Required',
  'Seller Confirmed',
  'Design Pending',
  'Design Submitted',
  'Customer Design Review',
  'Design Approved',
  'Measurement Pending',
  'Measurement Scheduled',
  'Measurement Completed',
  'Measurement Confirmed',
  'Payment Pending',
  'Booking Payment Received',
  'Manufacturing Pending',
  'Manufacturing Started',
  'Manufacturing In Progress',
  'Manufacturing Completed',
  'Quality Check',
  'Final Payment Pending',
  'Final Payment Received',
  'Ready for Delivery',
  'Delivery Scheduled',
  'Delivered',
  'Installation Scheduled',
  'Installation In Progress',
  'Installation Completed',
  'Order Completed',
  'Cancelled',
] as const

export type Phase = 'Review' | 'Design' | 'Measurement' | 'Payment' | 'Production' | 'Delivery' | 'Installation' | 'Done'

export const PHASES: Phase[] = ['Review', 'Design', 'Measurement', 'Payment', 'Production', 'Delivery', 'Installation', 'Done']

export function phaseOf(status: string): Phase {
  const i = STATUSES.indexOf(status as (typeof STATUSES)[number])
  if (status === 'Cancelled') return 'Done'
  if (i <= 5) return 'Review'
  if (i <= 9) return 'Design'
  if (i <= 13) return 'Measurement'
  if (i <= 15) return 'Payment'
  if (i <= 20) return 'Production'
  if (i <= 25) return status === 'Final Payment Pending' || status === 'Final Payment Received' ? 'Payment' : 'Delivery'
  if (i <= 28) return 'Installation'
  return 'Done'
}

export type Tone = 'neutral' | 'ember' | 'ok' | 'warn' | 'bad' | 'info'

export function toneOf(status: string): Tone {
  if (status === 'Cancelled') return 'bad'
  if (status === 'Modification Required') return 'warn'
  if (status === 'Order Completed') return 'ok'
  if (['Pending Seller Confirmation', 'Seller Review', 'Submitted'].includes(status)) return 'ember'
  if (status.includes('Payment Pending') || status === 'Customer Design Review') return 'warn'
  if (phaseOf(status) === 'Production') return 'info'
  return 'neutral'
}

export interface Action {
  id: string
  label: string
  role: Role
  next: string
  primary?: boolean
  needsPayment?: 'booking' | 'final'
  note?: string
}

export const paidOf = (o: Order) => o.payments.reduce((s, p) => s + p.amount, 0)
export const balanceOf = (o: Order) => Math.max(0, o.price.total - paidOf(o))
export const bookingDue = (o: Order, pct: number) => Math.max(0, Math.round((o.price.total * pct) / 100) - paidOf(o))
export const isCustom = (o: Order) => o.config.designMode === 'custom'

/** The single source of truth for who can move an order where. */
export function actionsFor(o: Order, bookingPct: number): Action[] {
  const s = o.status
  const a: Action[] = []
  switch (s) {
    case 'Submitted':
    case 'Pending Seller Confirmation':
      a.push({ id: 'review', label: 'Start review', role: 'seller', next: 'Seller Review', primary: true })
      break
    case 'Seller Review':
      a.push({ id: 'confirm', label: 'Confirm order', role: 'seller', next: 'Seller Confirmed', primary: true })
      a.push({ id: 'clarify', label: 'Request clarification', role: 'seller', next: 'Modification Required' })
      break
    case 'Modification Required':
      a.push({ id: 'resubmit', label: 'Send updated details', role: 'customer', next: 'Pending Seller Confirmation', primary: true })
      break
    case 'Seller Confirmed':
      if (isCustom(o)) a.push({ id: 'to-design', label: 'Send to design team', role: 'seller', next: 'Design Pending', primary: true })
      else a.push({ id: 'to-measure', label: 'Arrange measurement', role: 'seller', next: 'Measurement Pending', primary: true })
      break
    case 'Design Pending':
      a.push({ id: 'upload-design', label: 'Upload design draft', role: 'designer', next: 'Design Submitted', primary: true })
      break
    case 'Design Submitted':
      a.push({ id: 'send-design', label: 'Send to customer', role: 'designer', next: 'Customer Design Review', primary: true })
      break
    case 'Customer Design Review':
      a.push({ id: 'approve-design', label: 'Approve design', role: 'customer', next: 'Design Approved', primary: true })
      a.push({ id: 'revise-design', label: 'Request changes', role: 'customer', next: 'Design Pending' })
      break
    case 'Design Approved':
      a.push({ id: 'to-measure', label: 'Arrange measurement', role: 'seller', next: 'Measurement Pending', primary: true })
      break
    case 'Measurement Pending':
      a.push({ id: 'schedule-measure', label: 'Schedule visit', role: 'measurement', next: 'Measurement Scheduled', primary: true })
      break
    case 'Measurement Scheduled':
      a.push({ id: 'record-measure', label: 'Record measurements', role: 'measurement', next: 'Measurement Completed', primary: true })
      break
    case 'Measurement Completed':
      a.push({ id: 'confirm-measure', label: 'Confirm final measurements', role: 'customer', next: 'Measurement Confirmed', primary: true })
      break
    case 'Measurement Confirmed':
      if (bookingDue(o, bookingPct) > 0)
        a.push({ id: 'confirm-price', label: 'Confirm price, request booking', role: 'seller', next: 'Payment Pending', primary: true })
      else
        a.push({ id: 'confirm-price', label: 'Confirm price, release to workshop', role: 'seller', next: 'Manufacturing Pending', primary: true, note: 'Booking already paid' })
      break
    case 'Payment Pending':
      a.push({ id: 'pay-booking', label: 'Pay booking', role: 'customer', next: 'Booking Payment Received', primary: true, needsPayment: 'booking' })
      break
    case 'Booking Payment Received':
      a.push({ id: 'release', label: 'Release to workshop', role: 'seller', next: 'Manufacturing Pending', primary: true })
      break
    case 'Manufacturing Pending':
      a.push({ id: 'start-mfg', label: 'Start manufacturing', role: 'production', next: 'Manufacturing Started', primary: true })
      break
    case 'Manufacturing Started':
      a.push({ id: 'progress-mfg', label: 'Mark in progress', role: 'production', next: 'Manufacturing In Progress', primary: true })
      break
    case 'Manufacturing In Progress':
      a.push({ id: 'complete-mfg', label: 'Mark completed', role: 'production', next: 'Manufacturing Completed', primary: true })
      break
    case 'Manufacturing Completed':
      a.push({ id: 'qc', label: 'Run quality check', role: 'production', next: 'Quality Check', primary: true })
      break
    case 'Quality Check':
      if (balanceOf(o) > 0)
        a.push({ id: 'request-final', label: 'Approve and request final payment', role: 'seller', next: 'Final Payment Pending', primary: true })
      else a.push({ id: 'ready', label: 'Approve, ready for delivery', role: 'seller', next: 'Ready for Delivery', primary: true })
      break
    case 'Final Payment Pending':
      a.push({ id: 'pay-final', label: 'Pay remaining balance', role: 'customer', next: 'Final Payment Received', primary: true, needsPayment: 'final' })
      break
    case 'Final Payment Received':
      a.push({ id: 'ready', label: 'Mark ready for delivery', role: 'seller', next: 'Ready for Delivery', primary: true })
      break
    case 'Ready for Delivery':
      a.push({ id: 'schedule-delivery', label: 'Schedule delivery', role: 'seller', next: 'Delivery Scheduled', primary: true })
      break
    case 'Delivery Scheduled':
      a.push({ id: 'delivered', label: 'Mark delivered', role: 'seller', next: 'Delivered', primary: true })
      break
    case 'Delivered':
      if (o.installation)
        a.push({ id: 'schedule-install', label: 'Schedule installation', role: 'seller', next: 'Installation Scheduled', primary: true })
      else a.push({ id: 'confirm-delivery', label: 'Confirm delivery', role: 'customer', next: 'Order Completed', primary: true })
      break
    case 'Installation Scheduled':
      a.push({ id: 'start-install', label: 'Start installation', role: 'installer', next: 'Installation In Progress', primary: true })
      break
    case 'Installation In Progress':
      a.push({ id: 'complete-install', label: 'Upload photos, mark installed', role: 'installer', next: 'Installation Completed', primary: true })
      break
    case 'Installation Completed':
      a.push({ id: 'confirm-install', label: 'Confirm installation', role: 'customer', next: 'Order Completed', primary: true })
      break
  }
  if (!['Order Completed', 'Cancelled', 'Delivered'].includes(s) && phaseOf(s) !== 'Installation' && phaseOf(s) !== 'Delivery') {
    a.push({ id: 'cancel', label: 'Cancel order', role: 'seller', next: 'Cancelled' })
  }
  return a
}

/** Which role the order is waiting on right now */
export function waitingOn(o: Order, bookingPct: number): Role | null {
  const first = actionsFor(o, bookingPct).find((x) => x.primary)
  return first?.role ?? null
}

export const roleLabel: Record<Role, string> = {
  customer: 'Customer',
  seller: 'Seller',
  designer: 'Design team',
  production: 'Workshop',
  measurement: 'Measurement',
  installer: 'Installer',
  admin: 'Super admin',
}

/** Short customer-facing summary of the journey, used for the tracking stepper */
export function journeyFor(o: Order): { key: Phase; label: string }[] {
  const steps: { key: Phase; label: string }[] = [{ key: 'Review', label: 'Seller confirmation' }]
  if (isCustom(o)) steps.push({ key: 'Design', label: 'Design approval' })
  steps.push(
    { key: 'Measurement', label: 'Physical measurement' },
    { key: 'Production', label: 'Manufacturing' },
    { key: 'Payment', label: 'Final payment' },
    { key: 'Delivery', label: 'Delivery' },
  )
  if (o.installation) steps.push({ key: 'Installation', label: 'Installation' })
  steps.push({ key: 'Done', label: 'Completed' })
  return steps
}

/** index of the active journey step */
export function journeyIndex(o: Order): number {
  const steps = journeyFor(o)
  const s = o.status
  const idx = STATUSES.indexOf(s as (typeof STATUSES)[number])
  const keyFor = (): Phase => {
    if (s === 'Order Completed') return 'Done'
    if (idx <= 5) return 'Review'
    if (idx <= 9) return 'Design'
    if (idx <= 15) return 'Measurement' // booking payment is part of getting to the workshop
    if (idx <= 20) return 'Production'
    if (idx <= 22) return 'Payment'
    if (idx <= 25) return 'Delivery'
    return 'Installation'
  }
  const k = keyFor()
  const i = steps.findIndex((x) => x.key === k)
  return i === -1 ? 0 : i
}

export const customerMessage: Record<string, string> = {
  'Pending Seller Confirmation': 'Order received. A seller will review it shortly',
  'Seller Review': 'A seller is reviewing your order',
  'Modification Required': 'The seller needs a clarification from you',
  'Seller Confirmed': 'Your order is confirmed',
  'Design Pending': 'Our design team is preparing your design',
  'Design Submitted': 'Your design draft is ready',
  'Customer Design Review': 'Your design is ready for review',
  'Design Approved': 'Design approved',
  'Measurement Pending': 'We will book a measurement visit',
  'Measurement Scheduled': 'Measurement visit booked',
  'Measurement Completed': 'Measurements recorded. Please confirm them',
  'Measurement Confirmed': 'Measurements confirmed',
  'Payment Pending': 'Booking payment requested',
  'Booking Payment Received': 'Booking payment received',
  'Manufacturing Pending': 'Queued for the workshop',
  'Manufacturing Started': 'Production started',
  'Manufacturing In Progress': 'Production in progress',
  'Manufacturing Completed': 'Production completed',
  'Quality Check': 'Quality check in progress',
  'Final Payment Pending': 'Final payment requested',
  'Final Payment Received': 'Final payment received',
  'Ready for Delivery': 'Ready for delivery',
  'Delivery Scheduled': 'Delivery scheduled',
  Delivered: 'Delivered',
  'Installation Scheduled': 'Installation scheduled',
  'Installation In Progress': 'Installation in progress',
  'Installation Completed': 'Installation completed. Please confirm',
  'Order Completed': 'Order completed',
  Cancelled: 'Order cancelled',
}

/** Statuses the BRD marks as major (SMS-worthy) */
export const smsStatuses = new Set([
  'Pending Seller Confirmation',
  'Seller Confirmed',
  'Modification Required',
  'Customer Design Review',
  'Design Approved',
  'Measurement Scheduled',
  'Measurement Completed',
  'Payment Pending',
  'Booking Payment Received',
  'Manufacturing Started',
  'Manufacturing Completed',
  'Final Payment Pending',
  'Final Payment Received',
  'Delivery Scheduled',
  'Installation Scheduled',
  'Installation Completed',
  'Order Completed',
  'Cancelled',
])
