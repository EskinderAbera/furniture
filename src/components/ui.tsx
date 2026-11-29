import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { Minus, Plus, X } from 'lucide-react'
import { toneOf, type Tone } from '../lib/workflow'
import type { PriceBreakdown } from '../types'
import { etb, signed } from '../lib/format'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

type Variant = 'primary' | 'secondary' | 'ghost' | 'accent' | 'danger'
const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-[10px] font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none select-none whitespace-nowrap'
const btnVariant: Record<Variant, string> = {
  primary: 'bg-ink text-card hover:bg-[#35302a]',
  accent: 'bg-ember text-white hover:bg-ember-dark',
  secondary: 'bg-card text-ink border border-line-strong hover:bg-raised',
  ghost: 'text-ink-2 hover:text-ink hover:bg-raised',
  danger: 'bg-card text-bad border border-line-strong hover:bg-bad-soft',
}
const btnSize = { sm: 'h-8 px-3 text-[13px]', md: 'h-10 px-4 text-sm', lg: 'h-12 px-5 text-[15px]' }

export function Button({ variant = 'secondary', size = 'md', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: keyof typeof btnSize }) {
  return <button className={cx(btnBase, btnVariant[variant], btnSize[size], className)} {...p} />
}

export function LinkButton({ variant = 'secondary', size = 'md', className, ...p }: LinkProps & { variant?: Variant; size?: keyof typeof btnSize }) {
  return <Link className={cx(btnBase, btnVariant[variant], btnSize[size], className)} {...p} />
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('bg-card border border-line rounded-2xl', className)}>{children}</div>
}

const toneCls: Record<Tone, string> = {
  neutral: 'bg-raised text-ink-2',
  ember: 'bg-ember-soft text-ember-dark',
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  bad: 'bg-bad-soft text-bad',
  info: 'bg-info-soft text-info',
}

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 h-6 px-2 rounded-md text-[12px] font-medium whitespace-nowrap', toneCls[tone], className)}>
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const tone = toneOf(status)
  return (
    <Badge tone={tone}>
      <span className="size-1.5 rounded-full bg-current opacity-80" />
      {status}
    </Badge>
  )
}

export function Label({ children, hint, htmlFor }: { children: ReactNode; hint?: ReactNode; htmlFor?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 mb-2">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {children}
      </label>
      {hint && <span className="text-[12px] text-ink-3">{hint}</span>}
    </div>
  )
}

const inputCls =
  'w-full h-11 rounded-[10px] bg-card border border-line-strong px-3 text-[15px] text-ink placeholder:text-ink-3 outline-none transition-[border-color,box-shadow] duration-150 focus:border-ember focus:ring-3 focus:ring-ember/15'

export function Input({ error, className, suffix, ...p }: InputHTMLAttributes<HTMLInputElement> & { error?: string; suffix?: string }) {
  return (
    <div>
      <div className="relative">
        <input className={cx(inputCls, error && 'border-bad! focus:border-bad! focus:ring-bad/15', suffix && 'pr-12', className)} aria-invalid={!!error} {...p} />
        {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-ink-3 font-mono pointer-events-none">{suffix}</span>}
      </div>
      {error && <p className="mt-1.5 text-[13px] text-bad">{error}</p>}
    </div>
  )
}

export function Select({ className, ...p }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cx(inputCls, 'appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%237b7266%27 stroke-width=%271.5%27%3E%3Cpath d=%27m4 6 4 4 4-4%27/%3E%3C/svg%3E")] bg-no-repeat bg-[right_12px_center] pr-9', className)} {...p} />
}

export function Textarea(p: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...p} className={cx(inputCls, 'h-auto min-h-24 py-2.5 leading-relaxed', p.className)} />
}

/** Selectable tile used for design mode, key type, etc. */
export function Choice({ selected, disabled, onClick, title, sub, aside, children, className }: { selected: boolean; disabled?: boolean; onClick: () => void; title: ReactNode; sub?: ReactNode; aside?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cx(
        'text-left rounded-xl border p-3 transition-[border-color,background-color] duration-150 w-full',
        selected ? 'border-ember bg-ember-soft/60 ring-1 ring-ember' : 'border-line-strong bg-card hover:border-ink-3',
        disabled && 'opacity-50 cursor-not-allowed hover:border-line-strong',
        className,
      )}
    >
      {children}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-medium text-ink">{title}</div>
          {sub && <div className="text-[13px] text-ink-2 mt-0.5">{sub}</div>}
        </div>
        {aside && <div className="text-[12px] font-mono text-ink-3 shrink-0 num">{aside}</div>}
      </div>
    </button>
  )
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; disabled?: boolean }[] }) {
  return (
    <div className="inline-flex p-1 rounded-[12px] bg-raised border border-line w-full">
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          disabled={o.disabled}
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={cx(
            'flex-1 h-9 rounded-lg text-sm font-medium transition-[background-color,color] duration-150 disabled:opacity-40',
            value === o.value ? 'bg-card text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)]' : 'text-ink-2 hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ checked, onChange, label, sub }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; sub?: ReactNode }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex items-start gap-3 text-left w-full" role="switch" aria-checked={checked}>
      <span className={cx('mt-0.5 relative w-10 h-6 rounded-full shrink-0 transition-colors duration-150', checked ? 'bg-ember' : 'bg-line-strong')}>
        <span className={cx('absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[var(--ease-out)]', checked && 'translate-x-4')} />
      </span>
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        {sub && <span className="block text-[13px] text-ink-2 mt-0.5">{sub}</span>}
      </span>
    </button>
  )
}

export function Stepper({ value, onChange, min = 1, max = 99 }: { value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <div className="inline-flex items-center rounded-[10px] border border-line-strong bg-card h-11">
      <button type="button" aria-label="Decrease" className="size-11 grid place-items-center text-ink-2 hover:text-ink disabled:opacity-30" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        <Minus size={16} strokeWidth={1.5} />
      </button>
      <input
        className="w-12 text-center bg-transparent outline-none font-medium num"
        value={value}
        inputMode="numeric"
        aria-label="Quantity"
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/\D/g, ''), 10)
          onChange(Number.isNaN(n) ? min : Math.min(max, Math.max(min, n)))
        }}
      />
      <button type="button" aria-label="Increase" className="size-11 grid place-items-center text-ink-2 hover:text-ink disabled:opacity-30" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
        <Plus size={16} strokeWidth={1.5} />
      </button>
    </div>
  )
}

export function Row({ label, value, muted, strong }: { label: ReactNode; value: ReactNode; muted?: boolean; strong?: boolean }) {
  return (
    <div className={cx('flex items-baseline justify-between gap-4 py-1.5', strong && 'pt-3')}>
      <span className={cx('text-sm', muted ? 'text-ink-3' : 'text-ink-2', strong && 'text-ink font-medium')}>{label}</span>
      <span className={cx('num text-right whitespace-nowrap', strong ? 'text-lg font-medium text-ink' : 'text-sm text-ink', muted && 'text-ink-3')}>{value}</span>
    </div>
  )
}

export function PriceTable({ p, compact }: { p: PriceBreakdown; compact?: boolean }) {
  const optionAdj = p.sizeAdj + p.thicknessAdj + p.colorAdj + p.keyAdj + p.designAdj + p.glassAdj
  return (
    <div>
      <Row label="Base price" value={etb(p.unitBase)} />
      {!compact ? (
        <>
          {p.sizeAdj !== 0 && <Row label="Size adjustment" value={signed(p.sizeAdj)} muted />}
          {p.thicknessAdj !== 0 && <Row label="Thickness" value={signed(p.thicknessAdj)} muted />}
          {p.colorAdj !== 0 && <Row label="Color finish" value={signed(p.colorAdj)} muted />}
          {p.designAdj !== 0 && <Row label="Predefined design" value={signed(p.designAdj)} muted />}
          {p.keyAdj !== 0 && <Row label="Lock and key" value={signed(p.keyAdj)} muted />}
          {p.glassAdj !== 0 && <Row label="Custom glass" value={signed(p.glassAdj)} muted />}
        </>
      ) : (
        optionAdj !== 0 && <Row label="Options" value={signed(optionAdj)} muted />
      )}
      <Row label={`Unit price × ${p.quantity}`} value={etb(p.productTotal)} />
      {p.quantityDiscount !== 0 && <Row label="Quantity discount" value={signed(p.quantityDiscount)} />}
      {p.customization !== 0 && <Row label="Custom design fee" value={signed(p.customization)} />}
      <Row
        label={
          <span>
            Transport <span className="text-ink-3">· {p.transportNote}</span>
          </span>
        }
        value={p.transport === 0 ? <span className="text-ok">Free</span> : etb(p.transport)}
      />
      {p.installation !== 0 && <Row label="Installation (separate service)" value={etb(p.installation)} />}
      <div className="border-t border-line mt-2" />
      <Row label="Total" value={etb(p.total)} strong />
    </div>
  )
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center bg-ink/40 p-0 sm:p-6" onClick={onClose}>
      <div className="enter w-full sm:max-w-md bg-card rounded-t-2xl sm:rounded-2xl border border-line shadow-[0_8px_24px_rgba(0,0,0,0.12)]" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="flex items-center justify-between px-5 h-14 border-b border-line">
          <h2 className="font-medium">{title}</h2>
          <button onClick={onClose} className="size-8 grid place-items-center rounded-lg text-ink-3 hover:bg-raised" aria-label="Close">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export function Empty({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="text-center py-16 px-6">
      <div className="mx-auto mb-4 w-14 h-20 rounded border-2 border-dashed border-line-strong" />
      <p className="font-medium">{title}</p>
      {sub && <p className="text-sm text-ink-2 mt-1">{sub}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function PageHeader({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="text-[26px] sm:text-[30px] leading-tight font-medium tracking-[-0.01em]">{title}</h1>
        {sub && <p className="text-ink-2 mt-1">{sub}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  )
}
