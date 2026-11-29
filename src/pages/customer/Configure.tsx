import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom'
import { Check, ChevronDown, ChevronLeft, ImagePlus, Info, LocateFixed, Ruler, Trash2, CalendarClock } from 'lucide-react'
import { nextRef, usePriceFor, useStore, type Draft } from '../../store'
import { ProductVisual } from '../../components/ProductVisual'
import { Button, Card, Choice, Input, Label, PriceTable, Segmented, Select, Stepper, Textarea, Toggle, cx } from '../../components/ui'
import { etb, m, signed } from '../../lib/format'
import { subcities } from '../../data/catalog'
import type { Config, Product } from '../../types'

const STEPS = ['Design', 'Measurements', 'Options', 'Details and location', 'Review and pay'] as const

const phoneOk = (p: string) => /^(251)?0?[79]\d{8}$/.test(p.replace(/\D/g, ''))

function useValidation(draft: Draft | null, p: Product | undefined) {
  return useMemo(() => {
    const e: Record<string, string> = {}
    if (!draft || !p) return e
    const c = draft.config
    if (c.designMode === 'custom') {
      if (c.photos.length < 1) e.photos = 'Add at least 1 reference photo'
      if (c.photos.length > 20) e.photos = 'You can upload up to 20 photos'
    }
    if (c.measureMode !== 'visit') {
      if (!c.height) e.height = 'Enter the height'
      else if (c.height > p.maxHeight) e.height = `Maximum height is ${(p.maxHeight / 100).toFixed(2)} m`
      else if (c.height < 60) e.height = 'Minimum height is 0.60 m'
      if (!c.width) e.width = 'Enter the width'
      else if (p.category === 'doors' && (c.width < 40 || c.width > 150)) e.width = 'Door width must be between 0.40 and 1.50 m'
      else if (p.category !== 'doors' && (c.width < 60 || c.width > 600)) e.width = 'Width must be between 0.60 and 6.00 m'
      if (p.options.depth && (c.depth < 30 || c.depth > 80)) e.depth = 'Depth must be between 30 and 80 cm'
    }
    const cu = draft.customer
    if (!cu.name.trim()) e.name = 'Enter your full name'
    if (!phoneOk(cu.phone)) e.phone = 'Enter an Ethiopian mobile number, e.g. 0911 234 567'
    if (cu.email && !/^\S+@\S+\.\S+$/.test(cu.email)) e.email = 'Check the email address'
    if (!cu.address.subcity) e.subcity = 'Choose a sub-city'
    if (!cu.address.area.trim()) e.area = 'Enter the area or street'
    if (!draft.sameAddress) {
      if (!draft.orderAddress.subcity) e.oSubcity = 'Choose a sub-city'
      if (!draft.orderAddress.area.trim()) e.oArea = 'Enter the area or street'
    }
    return e
  }, [draft, p])
}

const stepFields: Record<number, string[]> = {
  0: ['photos'],
  1: ['height', 'width', 'depth'],
  2: [],
  3: ['name', 'phone', 'email', 'subcity', 'area', 'oSubcity', 'oArea'],
  4: [],
}

export default function Configure() {
  const { id } = useParams()
  const { s, d } = useStore()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const step = Math.min(4, Math.max(0, Number(params.get('step') ?? 0)))
  const [touched, setTouched] = useState<Record<number, boolean>>({})
  const [sumOpen, setSumOpen] = useState(false)
  const topRef = useRef<HTMLDivElement>(null)

  const p = s.products.find((x) => x.id === id)
  useEffect(() => {
    if (p && s.draft?.config.productId !== p.id) d({ type: 'startDraft', productId: p.id })
  }, [p, s.draft?.config.productId, d])

  const draft = s.draft?.config.productId === id ? s.draft : null
  const price = usePriceFor(draft)
  const errors = useValidation(draft, p)

  if (!p) return <div className="p-10">Product not found</div>
  if (!draft || !price) return null
  const c = draft.config
  const color = s.colors.find((x) => x.id === c.colorId) ?? s.colors[0]
  const setC = (patch: Partial<Config>) => d({ type: 'config', patch })
  const setD = (patch: Partial<Draft>) => d({ type: 'draft', patch })
  const showErr = (k: string) => (touched[step] ? errors[k] : undefined)

  const go = (n: number) => {
    setParams({ step: String(n) }, { replace: false })
    setSumOpen(false)
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const stepValid = (n: number) => stepFields[n].every((f) => !errors[f])
  const next = () => {
    setTouched((t) => ({ ...t, [step]: true }))
    if (!stepValid(step)) return
    if (step < 4) go(step + 1)
    else {
      const ref = nextRef(s.orders)
      d({ type: 'submit', ref })
      nav(`/submitted/${ref}`)
    }
  }

  const productColors = p.colorIds.map((cid) => s.colors.find((x) => x.id === cid)!)
  const productDesigns = p.designIds.map((did) => s.designs.find((x) => x.id === did)!)
  const bookingAmt = Math.round((price.total * s.rules.bookingPct) / 100)

  return (
    <div ref={topRef} className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-32 lg:pb-12 scroll-mt-20">
      <Link to={`/product/${p.id}`} className="inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink">
        <ChevronLeft size={16} strokeWidth={1.5} />
        {p.name}
      </Link>

      {/* Steps */}
      <ol className="mt-4 mb-6 flex gap-1 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        {STEPS.map((st, i) => {
          const done = i < step
          return (
            <li key={st} className="flex-1 min-w-[120px]">
              <button
                onClick={() => (i <= step || STEPS.slice(0, i).every((_, j) => stepValid(j)) ? go(i) : null)}
                className={cx('w-full text-left pt-2.5 border-t-2 transition-colors', i === step ? 'border-ember' : done ? 'border-ink' : 'border-line-strong')}
              >
                <span className="block text-[12px] font-mono text-ink-3">0{i + 1}</span>
                <span className={cx('block text-sm whitespace-nowrap', i === step ? 'text-ink font-medium' : 'text-ink-2')}>{st}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
        {/* Preview column */}
        <div className="lg:sticky lg:top-24 space-y-4">
          <div className="rounded-2xl border border-line bg-raised overflow-hidden relative">
            <ProductVisual product={p} config={c} color={color} className="w-full h-auto max-h-[300px] sm:max-h-[480px]" />
            <div className="absolute left-3 bottom-3 right-3 flex flex-wrap gap-1.5 pointer-events-none">
              <span className="h-7 px-2.5 rounded-md bg-card/90 backdrop-blur border border-line text-[12px] grid place-items-center">{color.name}</span>
              {p.options.key && (
                <span className="h-7 px-2.5 rounded-md bg-card/90 backdrop-blur border border-line text-[12px] grid place-items-center">
                  {c.withKey ? s.keyTypes.find((k) => k.id === c.keyTypeId)?.name : 'No lock'}
                </span>
              )}
              {c.designMode === 'predefined' && <span className="h-7 px-2.5 rounded-md bg-card/90 backdrop-blur border border-line text-[12px] grid place-items-center">{s.designs.find((x) => x.id === c.designId)?.name}</span>}
            </div>
          </div>
          <Card className="hidden lg:block p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium">Price</h3>
              <span className="text-[12px] text-ink-3">Updates as you choose</span>
            </div>
            <PriceTable p={price} />
          </Card>
        </div>

        {/* Options column */}
        <div key={step} className="enter">
          {step === 0 && (
            <section className="space-y-6">
              <Header n={1} title="How do you want it designed" sub="Pick the standard look, one of our designs, or send us your own idea" />
              <div className="grid sm:grid-cols-3 gap-2">
                <Choice selected={c.designMode === 'asis'} onClick={() => setC({ designMode: 'asis' })} title="Buy as is" sub="Standard design" />
                <Choice selected={c.designMode === 'predefined'} onClick={() => setC({ designMode: 'predefined' })} title="Our designs" sub={`${productDesigns.filter((x) => x.enabled).length} to choose from`} />
                <Choice selected={c.designMode === 'custom'} onClick={() => setC({ designMode: 'custom' })} title="Custom design" sub={`+ ${etb(s.rules.customDesignFee)} design fee`} />
              </div>

              {c.designMode === 'predefined' && (
                <div>
                  <Label hint="Preview updates on the left">Design</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {productDesigns.map((dsg) => (
                      <Choice key={dsg.id} disabled={!dsg.enabled} selected={c.designId === dsg.id} onClick={() => setC({ designId: dsg.id })} title={dsg.name} aside={dsg.enabled ? signed(dsg.surcharge) : 'Not available'} className="p-2">
                        <div className="rounded-lg overflow-hidden bg-raised mb-2 aspect-[4/3]">
                          <ProductVisual product={p} config={{ ...c, designMode: 'predefined', designId: dsg.id }} color={color} compact className="w-full h-full" />
                        </div>
                      </Choice>
                    ))}
                  </div>
                </div>
              )}

              {c.designMode === 'custom' && <CustomUpload c={c} setC={setC} error={showErr('photos')} />}
            </section>
          )}

          {step === 1 && (
            <section className="space-y-6">
              <Header n={2} title="Measurements" sub="Give us your sizes for a price now. Our measurement team confirms the final sizes on site before production" />
              <Segmented
                value={c.measureMode}
                onChange={(v) => setC({ measureMode: v })}
                options={[
                  { value: 'both', label: 'My sizes + visit' },
                  { value: 'self', label: 'My sizes' },
                  { value: 'visit', label: 'Visit only' },
                ]}
              />
              {c.measureMode !== 'visit' ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="h" hint={`max ${m(p.maxHeight)}`}>
                      Height
                    </Label>
                    <Input id="h" type="number" inputMode="decimal" value={c.height || ''} suffix="cm" onChange={(e) => setC({ height: Number(e.target.value) })} error={showErr('height') ?? (c.height > p.maxHeight ? `Maximum height is ${m(p.maxHeight)}` : undefined)} />
                  </div>
                  <div>
                    <Label htmlFor="w" hint={p.category === 'doors' ? '0.40–1.50 m' : '0.60–6.00 m'}>
                      Width
                    </Label>
                    <Input id="w" type="number" inputMode="decimal" value={c.width || ''} suffix="cm" onChange={(e) => setC({ width: Number(e.target.value) })} error={showErr('width')} />
                  </div>
                  {p.options.depth && (
                    <div>
                      <Label htmlFor="dp" hint="30–80 cm">
                        Depth
                      </Label>
                      <Input id="dp" type="number" inputMode="decimal" value={c.depth || ''} suffix="cm" onChange={(e) => setC({ depth: Number(e.target.value) })} error={showErr('depth')} />
                    </div>
                  )}
                </div>
              ) : (
                <Card className="p-4 bg-raised border-line flex gap-3">
                  <Ruler size={18} strokeWidth={1.5} className="text-ink-3 shrink-0 mt-0.5" />
                  <p className="text-sm text-ink-2">We will price your order at the standard size of {m(p.refHeight)} × {m(p.refWidth)}. The final price is recalculated after the visit</p>
                </Card>
              )}
              {c.measureMode !== 'self' && (
                <div className="rounded-xl border border-line bg-card p-4 flex gap-3">
                  <CalendarClock size={18} strokeWidth={1.5} className="text-ink-3 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium">Physical measurement visit</p>
                    <p className="text-ink-2 mt-0.5">After the seller confirms your order, our measurement team calls you to book a time at your order location. The visit is free in Addis Ababa</p>
                  </div>
                </div>
              )}
              <p className="text-[13px] text-ink-3 flex gap-2">
                <Info size={14} strokeWidth={1.5} className="shrink-0 mt-0.5" />
                Physical measurement is required before manufacturing starts, even when you enter your own sizes
              </p>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-7">
              <Header n={3} title="Options" sub="Every choice updates the drawing and the price" />
              <div>
                <Label hint={`${productColors.filter((x) => x.available).length} available`}>Color</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {productColors.map((col) => (
                    <Choice key={col.id} disabled={!col.available} selected={c.colorId === col.id} onClick={() => setC({ colorId: col.id })} title={col.name} aside={col.available ? signed(col.surcharge) : 'Not available'}>
                      <span className="block h-8 rounded-md border border-black/10 mb-2" style={{ background: col.hex }} />
                    </Choice>
                  ))}
                </div>
              </div>

              {p.options.thickness && (
                <div>
                  <Label>Thickness</Label>
                  <Segmented
                    value={String(c.thickness)}
                    onChange={(v) => setC({ thickness: Number(v) })}
                    options={Object.entries(s.rules.thickness).map(([k, v]) => ({ value: k, label: `${k} cm${v ? `  +${(v / 1000).toFixed(1)}k` : ''}` }))}
                  />
                </div>
              )}

              {p.options.opening && (
                <div>
                  <Label hint="Seen from the side the door opens towards">Opening direction</Label>
                  <Segmented
                    value={c.opening}
                    onChange={(v) => setC({ opening: v })}
                    options={[
                      { value: 'left', label: 'Left-hand' },
                      { value: 'right', label: 'Right-hand' },
                    ]}
                  />
                </div>
              )}

              {p.options.key && (
                <div className="space-y-3">
                  <Label>Lock and key</Label>
                  <Segmented
                    value={c.withKey ? 'yes' : 'no'}
                    onChange={(v) => setC({ withKey: v === 'yes' })}
                    options={[
                      { value: 'yes', label: 'With key' },
                      { value: 'no', label: 'Without key' },
                    ]}
                  />
                  {c.withKey && (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {s.keyTypes.map((k) => (
                        <Choice key={k.id} disabled={!k.available} selected={c.keyTypeId === k.id} onClick={() => setC({ keyTypeId: k.id })} title={k.name} sub={k.note} aside={signed(k.price)} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {p.options.glass && (
                <div className="rounded-xl border border-line bg-card p-4">
                  <Toggle checked={c.glass} onChange={(v) => setC({ glass: v })} label={`Custom glass  ·  ${signed(s.rules.glassFee)}`} sub="Frosted or clear glass insert. Subject to seller confirmation of size and glass stock" />
                </div>
              )}

              <div>
                <Label hint={c.quantity >= s.rules.freeTransportFromQty ? 'Free transport applied' : `Transport is free from ${s.rules.freeTransportFromQty} units`}>Quantity</Label>
                <div className="flex items-center gap-4 flex-wrap">
                  <Stepper value={c.quantity} onChange={(n) => setC({ quantity: n })} />
                  <span className="text-sm text-ink-2 num">
                    {etb(price.unitPrice)} each
                    {c.quantity >= s.rules.bulkDiscountQty && <span className="text-ok"> · {s.rules.bulkDiscountPct}% quantity discount</span>}
                  </span>
                </div>
                {c.quantity < s.rules.freeTransportFromQty && c.quantity >= s.rules.freeTransportFromQty - 2 && (
                  <p className="text-[13px] text-ember-dark mt-2">Add {s.rules.freeTransportFromQty - c.quantity} more for free transport</p>
                )}
              </div>
            </section>
          )}

          {step === 3 && <DetailsStep draft={draft} setD={setD} showErr={showErr} signedIn={s.signedIn} onSignIn={() => d({ type: 'signIn' })} />}

          {step === 4 && (
            <section className="space-y-6">
              <Header n={5} title="Review and pay" sub="Check everything before you send the order to the seller" />
              <ReviewBlock title="Design" onEdit={() => go(0)}>
                {c.designMode === 'asis' ? 'Standard design' : c.designMode === 'predefined' ? s.designs.find((x) => x.id === c.designId)?.name : `Custom design · ${c.photos.length} reference ${c.photos.length === 1 ? 'photo' : 'photos'}`}
              </ReviewBlock>
              <ReviewBlock title="Measurements" onEdit={() => go(1)}>
                {c.measureMode === 'visit' ? 'Visit only, priced at standard size' : `${m(c.height)} × ${m(c.width)}${p.options.depth ? ` × ${c.depth} cm` : ''}`}
                {c.measureMode !== 'self' && <span className="text-ink-3"> · site visit requested</span>}
              </ReviewBlock>
              <ReviewBlock title="Options" onEdit={() => go(2)}>
                {[color.name, p.options.thickness && `${c.thickness} cm`, p.options.opening && (c.opening === 'left' ? 'Left-hand' : 'Right-hand'), p.options.key && (c.withKey ? s.keyTypes.find((k) => k.id === c.keyTypeId)?.name : 'No lock'), c.glass && 'Custom glass', `${c.quantity} ${c.quantity > 1 ? 'units' : 'unit'}`].filter(Boolean).join(' · ')}
              </ReviewBlock>
              <ReviewBlock title="Customer and location" onEdit={() => go(3)}>
                <div>
                  {draft.customer.name} · {draft.customer.phone}
                </div>
                <div className="text-ink-2">
                  Order location: {draft.sameAddress ? `${draft.customer.address.area}, ${draft.customer.address.subcity} (same as customer address)` : `${draft.orderAddress.area}, ${draft.orderAddress.subcity}`}
                </div>
                <div className="text-ink-2">{draft.installation ? 'Installation requested' : 'No installation'}</div>
              </ReviewBlock>

              <Card className="p-5 lg:hidden">
                <PriceTable p={price} />
              </Card>

              <div>
                <Label hint="Optional at this stage">Payment</Label>
                <div className="space-y-2">
                  <Choice selected={draft.payment === 'later'} onClick={() => setD({ payment: 'later' })} title="Pay later" sub="Pay after the seller confirms your order and the final measurements" aside="ETB 0 now" />
                  <Choice selected={draft.payment === 'booking'} onClick={() => setD({ payment: 'booking' })} title={`Pay ${s.rules.bookingPct}% booking now`} sub="Reserves your place in the workshop queue" aside={etb(bookingAmt)} />
                  <Choice selected={draft.payment === 'full'} onClick={() => setD({ payment: 'full' })} title="Pay in full now" sub="Any change after measurement is settled at delivery" aside={etb(price.total)} />
                </div>
                {draft.payment !== 'later' && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {['telebirr', 'CBE Birr', 'Bank transfer'].map((mth) => (
                      <Choice key={mth} selected={draft.payMethod === mth} onClick={() => setD({ payMethod: mth })} title={mth} className="py-2.5" />
                    ))}
                  </div>
                )}
              </div>
              <p className="text-[13px] text-ink-3">
                Submitting creates your order reference and sends it to a seller for confirmation. Nothing is manufactured until the design (if custom) and the site measurement are confirmed
              </p>
            </section>
          )}

          {/* Desktop actions */}
          <div className="hidden lg:flex items-center justify-between gap-3 mt-8 pt-6 border-t border-line">
            <Button variant="ghost" onClick={() => go(step - 1)} disabled={step === 0}>
              <ChevronLeft size={16} strokeWidth={1.5} />
              Back
            </Button>
            <div className="flex items-center gap-4">
              <span className="text-sm text-ink-2">
                Total <span className="num font-medium text-ink text-base ml-1">{etb(price.total)}</span>
              </span>
              <Button variant="accent" size="lg" onClick={next}>
                {step === 4 ? (draft.payment === 'later' ? 'Submit order' : `Pay ${etb(draft.payment === 'full' ? price.total : bookingAmt)} and submit`) : `Continue to ${STEPS[step + 1].toLowerCase()}`}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-card/95 backdrop-blur border-t border-line shadow-[0_-4px_16px_rgba(0,0,0,0.05)]">
        {sumOpen && (
          <div className="px-4 pt-4 max-h-[50vh] overflow-y-auto border-b border-line">
            <PriceTable p={price} />
          </div>
        )}
        <div className="px-4 py-3 flex items-center gap-3">
          {step > 0 && (
            <Button variant="secondary" size="lg" className="px-3" onClick={() => go(step - 1)} aria-label="Back">
              <ChevronLeft size={18} strokeWidth={1.5} />
            </Button>
          )}
          <button className="flex-1 text-left min-w-0" onClick={() => setSumOpen(!sumOpen)} aria-expanded={sumOpen}>
            <span className="text-[12px] text-ink-3 flex items-center gap-1">
              Total {sumOpen ? 'breakdown' : '· tap for breakdown'}
              <ChevronDown size={14} strokeWidth={1.5} className={cx('transition-transform', sumOpen && 'rotate-180')} />
            </span>
            <span className="block num font-medium text-[17px]">{etb(price.total)}</span>
          </button>
          <Button variant="accent" size="lg" onClick={next}>
            {step === 4 ? 'Submit order' : 'Continue'}
          </Button>
        </div>
      </div>
    </div>
  )
}

function Header({ n, title, sub }: { n: number; title: string; sub?: string }) {
  return (
    <div>
      <span className="text-[12px] font-mono text-ink-3">Step {n} of 5</span>
      <h1 className="text-[24px] sm:text-[28px] leading-tight font-medium tracking-[-0.01em] mt-1">{title}</h1>
      {sub && <p className="text-ink-2 mt-1.5">{sub}</p>}
    </div>
  )
}

function ReviewBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 border-b border-line">
      <div className="min-w-0">
        <div className="text-[13px] text-ink-3 mb-1">{title}</div>
        <div className="text-sm">{children}</div>
      </div>
      <button onClick={onEdit} className="text-sm text-ember-dark hover:underline shrink-0">
        Edit
      </button>
    </div>
  )
}

function CustomUpload({ c, setC, error }: { c: Config; setC: (p: Partial<Config>) => void; error?: string }) {
  const inp = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [limitMsg, setLimitMsg] = useState('')
  const add = (files: FileList | null) => {
    if (!files) return
    const room = 20 - c.photos.length
    const arr = Array.from(files).filter((f) => f.type.startsWith('image/'))
    setLimitMsg(arr.length > room ? `Only ${room} more ${room === 1 ? 'photo fits' : 'photos fit'}. The limit is 20` : '')
    const added = arr.slice(0, room).map((f) => ({ name: f.name, url: URL.createObjectURL(f) }))
    setC({ photos: [...c.photos, ...added] })
  }
  return (
    <div className="space-y-4">
      <div>
        <Label hint={<span className="num">{c.photos.length} / 20</span>}>Reference photos</Label>
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setOver(false)
            add(e.dataTransfer.files)
          }}
          className={cx('rounded-xl border-2 border-dashed p-6 text-center transition-colors', over ? 'border-ember bg-ember-soft/50' : error ? 'border-bad/60' : 'border-line-strong bg-card')}
        >
          <ImagePlus size={20} strokeWidth={1.5} className="mx-auto text-ink-3" />
          <p className="text-sm mt-2">Drop photos here or</p>
          <Button size="sm" className="mt-2" onClick={() => inp.current?.click()} disabled={c.photos.length >= 20}>
            Choose photos
          </Button>
          <p className="text-[12px] text-ink-3 mt-2">1 to 20 images: doors you like, sketches, your current opening</p>
          <input ref={inp} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
        </div>
        {(error || limitMsg) && <p className="mt-1.5 text-[13px] text-bad">{error ?? limitMsg}</p>}
        {c.photos.length > 0 && (
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mt-3">
            {c.photos.map((ph, i) => (
              <div key={i} className="relative group aspect-square rounded-lg overflow-hidden border border-line bg-raised">
                {ph.url ? <img src={ph.url} alt={ph.name} className="size-full object-cover" /> : <span className="text-[11px] p-1 text-ink-3">{ph.name}</span>}
                <button
                  onClick={() => setC({ photos: c.photos.filter((_, j) => j !== i) })}
                  className="absolute top-1 right-1 size-7 rounded-md bg-card/90 grid place-items-center text-ink-2 hover:text-bad"
                  aria-label={`Remove ${ph.name}`}
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </div>
        )}
        {c.photos.length === 0 && (
          <button
            className="mt-2 text-[13px] text-ember-dark hover:underline"
            onClick={() =>
              setC({
                photos: [
                  { name: 'sample-reference-1.svg', url: sampleRef('#7c3a26') },
                  { name: 'sample-reference-2.svg', url: sampleRef('#3a2c24') },
                ],
              })
            }
          >
            Use 2 sample photos for the demo
          </button>
        )}
      </div>
      <div>
        <Label htmlFor="notes">Describe what you want</Label>
        <Textarea id="notes" placeholder="Carving pattern, panel layout, glass position, anything our designers should know" value={c.customNotes} onChange={(e) => setC({ customNotes: e.target.value })} />
      </div>
      <p className="text-[13px] text-ink-3">Our design team prepares a drawing after the seller confirms your order. You approve it or ask for changes before anything is built</p>
    </div>
  )
}

function sampleRef(hex: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#e9e1d4"/><rect x="28" y="10" width="44" height="84" fill="${hex}"/><path d="M50 22 L62 40 L50 58 L38 40Z" fill="none" stroke="#e9c9a0" stroke-width="2"/><rect x="34" y="64" width="32" height="22" fill="none" stroke="#000" stroke-opacity=".3"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function DetailsStep({ draft, setD, showErr, signedIn, onSignIn }: { draft: Draft; setD: (p: Partial<Draft>) => void; showErr: (k: string) => string | undefined; signedIn: boolean; onSignIn: () => void }) {
  const { s } = useStore()
  const cu = draft.customer
  const setCu = (patch: Partial<typeof cu>) => setD({ customer: { ...cu, ...patch } })
  const setAddr = (patch: Partial<typeof cu.address>) => setCu({ address: { ...cu.address, ...patch } })
  const setO = (patch: Partial<typeof draft.orderAddress>) => setD({ orderAddress: { ...draft.orderAddress, ...patch } })
  const [locating, setLocating] = useState(false)
  const pin = (target: 'customer' | 'order') => {
    setLocating(true)
    const done = (lat: number, lng: number) => {
      setLocating(false)
      if (target === 'customer') setAddr({ pin: { lat, lng } })
      else setO({ pin: { lat, lng } })
    }
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition((p) => done(p.coords.latitude, p.coords.longitude), () => done(8.9806 + Math.random() * 0.03, 38.7578 + Math.random() * 0.04), { timeout: 4000 })
    else done(8.9806, 38.7578)
  }

  return (
    <section className="space-y-7">
      <Header n={4} title="Your details and order location" sub="The order location is where we measure, deliver and install. It can differ from your own address" />
      {!signedIn && (
        <div className="rounded-xl border border-line bg-card p-4 flex items-center justify-between gap-4">
          <p className="text-sm text-ink-2">Have an account? Sign in to use your saved details</p>
          <Button size="sm" onClick={onSignIn}>
            Sign in
          </Button>
        </div>
      )}
      <div className="space-y-4">
        <h3 className="font-medium">Customer</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Label htmlFor="nm">Full name</Label>
            <Input id="nm" value={cu.name} onChange={(e) => setCu({ name: e.target.value })} error={showErr('name')} autoComplete="name" />
          </div>
          <div>
            <Label htmlFor="ph">Phone</Label>
            <Input id="ph" value={cu.phone} onChange={(e) => setCu({ phone: e.target.value })} error={showErr('phone')} inputMode="tel" autoComplete="tel" placeholder="0911 234 567" />
          </div>
          <div>
            <Label htmlFor="em" hint="Optional">
              Email
            </Label>
            <Input id="em" value={cu.email} onChange={(e) => setCu({ email: e.target.value })} error={showErr('email')} inputMode="email" autoComplete="email" />
          </div>
          <div>
            <Label htmlFor="sc">Sub-city</Label>
            <Select id="sc" value={cu.address.subcity} onChange={(e) => setAddr({ subcity: e.target.value })}>
              <option value="">Choose</option>
              {subcities.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
            {showErr('subcity') && <p className="mt-1.5 text-[13px] text-bad">{showErr('subcity')}</p>}
          </div>
          <div>
            <Label htmlFor="ar">Area, woreda or street</Label>
            <Input id="ar" value={cu.address.area} onChange={(e) => setAddr({ area: e.target.value })} error={showErr('area')} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="lm" hint="Helps our team find you">
              Landmark
            </Label>
            <Input id="lm" value={cu.address.landmark} onChange={(e) => setAddr({ landmark: e.target.value })} placeholder="e.g. behind Bole Medhanialem church, blue gate" />
          </div>
          <PinRow pin={cu.address.pin} onPin={() => pin('customer')} locating={locating} />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-medium">Order location</h3>
        <div className="rounded-xl border border-line bg-card p-4">
          <Toggle checked={draft.sameAddress} onChange={(v) => setD({ sameAddress: v })} label="Same as my address" sub="Turn off if the furniture goes to a different site, like a new house or office" />
        </div>
        {!draft.sameAddress && (
          <div className="grid sm:grid-cols-2 gap-4 enter">
            <div>
              <Label htmlFor="osc">Sub-city</Label>
              <Select id="osc" value={draft.orderAddress.subcity} onChange={(e) => setO({ subcity: e.target.value })}>
                <option value="">Choose</option>
                {subcities.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </Select>
              {showErr('oSubcity') && <p className="mt-1.5 text-[13px] text-bad">{showErr('oSubcity')}</p>}
            </div>
            <div>
              <Label htmlFor="oar">Area, woreda or street</Label>
              <Input id="oar" value={draft.orderAddress.area} onChange={(e) => setO({ area: e.target.value })} error={showErr('oArea')} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="olm">Landmark</Label>
              <Input id="olm" value={draft.orderAddress.landmark} onChange={(e) => setO({ landmark: e.target.value })} />
            </div>
            <PinRow pin={draft.orderAddress.pin} onPin={() => pin('order')} locating={locating} />
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="font-medium">Transport</h3>
        <Segmented
          value={draft.transportMode}
          onChange={(v) => setD({ transportMode: v })}
          options={[
            { value: 'company', label: 'Deliver to order location' },
            { value: 'self', label: 'I will arrange pickup' },
          ]}
        />
        {draft.transportMode === 'company' && (
          <div>
            <Label htmlFor="zn" hint={draft.config.quantity >= s.rules.freeTransportFromQty ? 'Free for this order' : undefined}>
              Delivery zone
            </Label>
            <Select id="zn" value={draft.zoneId} onChange={(e) => setD({ zoneId: e.target.value })}>
              {s.zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} · {etb(z.fee)}
                </option>
              ))}
            </Select>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-line bg-card p-4">
        <Toggle checked={draft.installation} onChange={(v) => setD({ installation: v })} label={`Add installation · ${etb(s.rules.installationPerUnit)} per unit`} sub="Separate from the product price. An installer is assigned after delivery" />
      </div>
    </section>
  )
}

function PinRow({ pin, onPin, locating }: { pin?: { lat: number; lng: number }; onPin: () => void; locating: boolean }) {
  return (
    <div className="sm:col-span-2 flex items-center gap-3 flex-wrap">
      <Button size="sm" onClick={onPin} disabled={locating}>
        <LocateFixed size={16} strokeWidth={1.5} />
        {locating ? 'Locating' : pin ? 'Update location pin' : 'Share location pin'}
      </Button>
      {pin ? (
        <span className="text-[13px] text-ink-2 font-mono num inline-flex items-center gap-1.5">
          <Check size={14} strokeWidth={1.5} className="text-ok" />
          {pin.lat.toFixed(4)}, {pin.lng.toFixed(4)}
        </span>
      ) : (
        <span className="text-[13px] text-ink-3">Optional</span>
      )}
    </div>
  )
}
