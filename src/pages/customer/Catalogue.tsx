import { useMemo, useState } from 'react'
import { useSearchParams, useParams, useNavigate, Link } from 'react-router-dom'
import { Search, ChevronLeft, Check } from 'lucide-react'
import { useStore } from '../../store'
import { categories } from '../../data/catalog'
import { defaultConfig } from '../../data/seed'
import { ProductCard } from './Home'
import { Button, Empty, Input, Select, cx, Badge } from '../../components/ui'
import { ProductVisual } from '../../components/ProductVisual'
import { etb } from '../../lib/format'

export function Catalogue() {
  const { s } = useStore()
  const [params, setParams] = useSearchParams()
  const cat = params.get('category') ?? 'all'
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('popular')
  const [onlyAvailable, setOnlyAvailable] = useState(false)

  const list = useMemo(() => {
    let l = s.products.filter((p) => (cat === 'all' || p.category === cat) && (!onlyAvailable || p.available))
    if (q.trim()) {
      const t = q.toLowerCase()
      l = l.filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(t))
    }
    if (sort === 'low') l = [...l].sort((a, b) => a.basePrice - b.basePrice)
    if (sort === 'high') l = [...l].sort((a, b) => b.basePrice - a.basePrice)
    return l
  }, [s.products, cat, q, sort, onlyAvailable])

  const tabs = [{ id: 'all', name: 'All' }, ...categories]
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <h1 className="text-[30px] font-medium tracking-[-0.01em]">Catalogue</h1>
      <p className="text-ink-2 mt-1">Every product is made to order. Prices shown are for the standard size</p>

      <div className="mt-6 flex flex-col lg:flex-row gap-3 lg:items-center">
        <div className="flex gap-1 overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setParams(t.id === 'all' ? {} : { category: t.id })}
              className={cx('h-9 px-3.5 rounded-lg text-sm whitespace-nowrap transition-colors border', cat === t.id ? 'bg-ink text-card border-ink' : 'border-line-strong text-ink-2 hover:text-ink bg-card')}
            >
              {t.name}
            </button>
          ))}
        </div>
        <div className="flex gap-2 lg:ml-auto">
          <div className="relative flex-1 lg:w-64">
            <Search size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none z-10" />
            <Input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9 h-10" aria-label="Search products" />
          </div>
          <Select value={sort} onChange={(e) => setSort(e.target.value)} className="h-10 w-40" aria-label="Sort">
            <option value="popular">Most ordered</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </Select>
        </div>
      </div>
      <label className="mt-3 inline-flex items-center gap-2 text-sm text-ink-2 cursor-pointer">
        <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} className="accent-[#a8481a] size-4" />
        Available to order only
      </label>

      {list.length ? (
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((p) => (
            <ProductCard key={p.id} id={p.id} />
          ))}
        </div>
      ) : (
        <Empty title="No products match" sub="Try another category or clear the search" action={<Button onClick={() => { setQ(''); setParams({}) }}>Clear filters</Button>} />
      )}
    </div>
  )
}

export function ProductDetail() {
  const { id } = useParams()
  const { s, d } = useStore()
  const nav = useNavigate()
  const p = s.products.find((x) => x.id === id)
  const [view, setView] = useState(0)
  const [asked, setAsked] = useState(false)
  if (!p) return <Empty title="Product not found" action={<Link to="/shop" className="text-ember-dark">Back to catalogue</Link>} />

  const cols = p.colorIds.map((cid) => s.colors.find((c) => c.id === cid)!)
  const dsg = p.designIds.map((did) => s.designs.find((x) => x.id === did)!).filter((x) => x.enabled)
  const gallery = dsg.slice(0, 4).map((dd, i) => ({ design: dd, color: cols[i % cols.length] }))
  const g = gallery[view] ?? gallery[0]
  const cfg = { ...defaultConfig(p), designMode: 'predefined' as const, designId: g.design.id, colorId: g.color.id }
  const cat = categories.find((c) => c.id === p.category)!

  const features = [
    p.options.dimensions && 'Made to your height and width',
    p.options.thickness && 'Choice of 4, 5 or 6 cm leaf',
    p.options.opening && 'Left or right-hand opening',
    p.options.key && 'With or without lock, 4 key types',
    p.options.glass && 'Custom glass on request',
    p.options.depth && 'Custom depth',
  ].filter(Boolean) as string[]

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <Link to={`/shop?category=${p.category}`} className="inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink mb-5">
        <ChevronLeft size={16} strokeWidth={1.5} />
        {cat.name}
      </Link>
      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-14">
        <div>
          <div className="rounded-2xl border border-line bg-raised overflow-hidden">
            <ProductVisual product={p} config={cfg} color={g.color} className="w-full h-auto max-h-[520px]" />
          </div>
          <div className="grid grid-cols-4 gap-2 mt-3">
            {gallery.map((it, i) => (
              <button key={i} onClick={() => setView(i)} className={cx('rounded-lg overflow-hidden border-2 bg-raised aspect-square', view === i ? 'border-ink' : 'border-transparent')} aria-label={`${it.design.name} in ${it.color.name}`}>
                <ProductVisual product={p} config={{ ...cfg, designId: it.design.id, colorId: it.color.id }} color={it.color} compact className="w-full h-full" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2">
            {p.available ? <Badge tone="ok">Available</Badge> : <Badge tone="bad">Not available</Badge>}
            <span className="text-[13px] text-ink-3">Made in {p.leadTimeDays} days after measurement</span>
          </div>
          <h1 className="text-[32px] sm:text-[38px] leading-tight font-medium tracking-[-0.02em] mt-3">{p.name}</h1>
          <p className="mt-2 text-lg">
            <span className="text-ink-3">From </span>
            <span className="num font-medium">{etb(p.basePrice)}</span>
            <span className="text-ink-3 text-sm"> · {(p.refHeight / 100).toFixed(2)} × {(p.refWidth / 100).toFixed(2)} m standard</span>
          </p>
          <p className="text-ink-2 mt-4 leading-relaxed">{p.description}</p>

          <div className="mt-6">
            <div className="text-sm font-medium mb-2">Finishes</div>
            <div className="flex flex-wrap gap-2">
              {cols.map((c) => (
                <span key={c.id} className={cx('inline-flex items-center gap-2 h-8 pl-1.5 pr-3 rounded-full border border-line bg-card text-[13px]', !c.available && 'opacity-50 line-through')}>
                  <span className="size-5 rounded-full border border-black/10" style={{ background: c.hex }} />
                  {c.name}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <div className="text-sm font-medium mb-2">Ways to order</div>
            <ul className="text-sm text-ink-2 space-y-1.5">
              <li>As is, in the standard design</li>
              <li>{dsg.length} predefined designs: {dsg.map((x) => x.name).join(', ')}</li>
              <li>Custom design from your reference photos</li>
            </ul>
          </div>

          <ul className="mt-6 grid sm:grid-cols-2 gap-2">
            {features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm">
                <Check size={16} strokeWidth={1.5} className="text-ok mt-0.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Button
              variant="accent"
              size="lg"
              disabled={!p.available}
              onClick={() => {
                d({ type: 'startDraft', productId: p.id })
                nav(`/configure/${p.id}`)
              }}
              className="sm:flex-1"
            >
              {p.available ? 'Configure and order' : 'Not available to order'}
            </Button>
            {!p.available && (
              <Button size="lg" disabled={asked} onClick={() => setAsked(true)}>
                {asked ? 'Seller will call you' : 'Ask seller about availability'}
              </Button>
            )}
          </div>
          <p className="text-[13px] text-ink-3 mt-3">Installation is a separate service and is not included in the product price</p>
        </div>
      </div>
      <div className="mt-14">
        <h2 className="text-[20px] font-medium mb-4">Other {cat.name.toLowerCase()}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {s.products
            .filter((x) => x.category === p.category && x.id !== p.id)
            .map((x) => (
              <ProductCard key={x.id} id={x.id} />
            ))}
        </div>
      </div>
    </div>
  )
}
