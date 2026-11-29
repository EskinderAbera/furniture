import { Check, ImageIcon, MapPin } from 'lucide-react'
import type { Address, Order } from '../types'
import { useStore } from '../store'
import { fmtDate, m } from '../lib/format'
import { journeyFor, journeyIndex } from '../lib/workflow'
import { cx } from './ui'
import { ProductVisual } from './ProductVisual'

export function useOrderLookups(o: Order) {
  const { s } = useStore()
  const product = s.products.find((p) => p.id === o.config.productId)!
  const color = s.colors.find((c) => c.id === o.config.colorId) ?? s.colors[0]
  const key = s.keyTypes.find((k) => k.id === o.config.keyTypeId)
  const design = s.designs.find((d) => d.id === o.config.designId)
  return { product, color, key, design }
}

export function OrderThumb({ o, className }: { o: Order; className?: string }) {
  const { product, color } = useOrderLookups(o)
  return (
    <div className={cx('rounded-lg overflow-hidden bg-raised border border-line shrink-0', className)}>
      <ProductVisual product={product} config={o.config} color={color} compact className="w-full h-full" />
    </div>
  )
}

export function ConfigList({ o }: { o: Order }) {
  const { product, color, key, design } = useOrderLookups(o)
  const c = o.config
  const rows: [string, string][] = [
    ['Product', product.name],
    ['Design', c.designMode === 'asis' ? 'As is (standard)' : c.designMode === 'predefined' ? `Predefined · ${design?.name}` : 'Custom design request'],
    ['Size', `${m(c.height)} × ${m(c.width)}${product.options.depth ? ` × ${c.depth} cm deep` : ''}`],
  ]
  if (product.options.thickness) rows.push(['Thickness', `${c.thickness} cm`])
  if (product.options.opening) rows.push(['Opening', c.opening === 'left' ? 'Left-hand' : 'Right-hand'])
  rows.push(['Color', color.name])
  if (product.options.key) rows.push(['Key', c.withKey ? (key?.name ?? '') : 'Without key'])
  if (product.options.glass) rows.push(['Custom glass', c.glass ? 'Requested, subject to seller confirmation' : 'No'])
  rows.push(['Quantity', `${c.quantity} ${c.quantity === 1 ? 'unit' : 'units'}`])
  rows.push(['Measurement', c.measureMode === 'self' ? 'Customer dimensions' : c.measureMode === 'visit' ? 'Physical visit requested' : 'Customer dimensions + visit'])
  rows.push(['Installation', o.installation ? 'Requested' : 'Not requested'])
  return (
    <dl className="grid grid-cols-[minmax(110px,auto)_1fr] gap-x-6 gap-y-2 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-ink-3">{k}</dt>
          <dd className="text-ink">{v}</dd>
        </div>
      ))}
      {c.designMode === 'custom' && (
        <>
          <dt className="text-ink-3">Notes</dt>
          <dd className="text-ink">{c.customNotes || '—'}</dd>
          <dt className="text-ink-3">References</dt>
          <dd className="flex flex-wrap gap-2">
            {c.photos.map((p, i) => (
              <span key={i} className="size-14 rounded-md border border-line bg-raised overflow-hidden grid place-items-center text-ink-3" title={p.name}>
                {p.url ? <img src={p.url} alt={p.name} className="size-full object-cover" /> : <ImageIcon size={16} strokeWidth={1.5} />}
              </span>
            ))}
          </dd>
        </>
      )}
    </dl>
  )
}

export function AddressBlock({ title, a, tag }: { title: string; a: Address; tag?: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-[13px] text-ink-3 mb-1.5">
        <MapPin size={14} strokeWidth={1.5} />
        {title}
        {tag && <span className="text-ink-3">· {tag}</span>}
      </div>
      <div className="text-sm text-ink">
        {a.area}
        {a.subcity && `, ${a.subcity}`}
      </div>
      {a.landmark && <div className="text-sm text-ink-2">{a.landmark}</div>}
      {a.pin && <div className="text-[12px] font-mono text-ink-3 mt-1 num">{a.pin.lat.toFixed(4)}, {a.pin.lng.toFixed(4)}</div>}
    </div>
  )
}

/** Customer-facing progress: the big phases of the journey */
export function JourneyStepper({ o }: { o: Order }) {
  const steps = journeyFor(o)
  const cur = o.status === 'Order Completed' ? steps.length : journeyIndex(o)
  const cancelled = o.status === 'Cancelled'
  return (
    <ol className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-0">
      {steps.map((st, i) => {
        const done = i < cur && !cancelled
        const active = i === cur && !cancelled
        return (
          <li key={st.key} className="flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 flex-1 min-w-0">
            <div className="flex items-center sm:w-full">
              <span
                className={cx(
                  'size-6 rounded-full grid place-items-center text-[11px] font-mono shrink-0 border',
                  done && 'bg-ink border-ink text-card',
                  active && 'bg-ember border-ember text-white',
                  !done && !active && 'bg-card border-line-strong text-ink-3',
                )}
              >
                {done ? <Check size={13} strokeWidth={2} /> : i + 1}
              </span>
              {i < steps.length - 1 && <span className={cx('hidden sm:block h-px flex-1 mx-2', done ? 'bg-ink' : 'bg-line-strong')} />}
            </div>
            <span className={cx('text-[13px] sm:pr-3', active ? 'text-ink font-medium' : done ? 'text-ink-2' : 'text-ink-3')}>{st.label}</span>
          </li>
        )
      })}
    </ol>
  )
}

export function Timeline({ o }: { o: Order }) {
  const items = [...o.timeline].reverse()
  return (
    <ol className="relative">
      {items.map((t, i) => (
        <li key={i} className="relative pl-7 pb-5 last:pb-0">
          {i < items.length - 1 && <span className="absolute left-[7px] top-4 bottom-0 w-px bg-line-strong" />}
          <span className={cx('absolute left-0 top-1 size-[15px] rounded-full border-2', i === 0 ? 'border-ember bg-ember-soft' : 'border-line-strong bg-card')} />
          <div className="text-sm font-medium">{t.status}</div>
          <div className="text-[13px] text-ink-3">
            {fmtDate(t.date, true)} · {t.by}
          </div>
          {t.note && <div className="text-[13px] text-ink-2 mt-1">{t.note}</div>}
        </li>
      ))}
    </ol>
  )
}
