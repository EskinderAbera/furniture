import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Ruler, Truck, ShieldCheck } from 'lucide-react'
import { useStore } from '../../store'
import { categories } from '../../data/catalog'
import { defaultConfig } from '../../data/seed'
import { DoorVisual, ProductVisual } from '../../components/ProductVisual'
import { LinkButton, cx } from '../../components/ui'
import { etb } from '../../lib/format'

export default function Home() {
  const { s } = useStore()
  const hero = s.products.find((p) => p.id === 'bole-interior')!
  const heroColors = s.colors.filter((c) => hero.colorIds.includes(c.id) && c.available)
  const [colorId, setColorId] = useState(heroColors[1]?.id ?? heroColors[0].id)
  const [designIdx, setDesignIdx] = useState(1)
  const heroColor = s.colors.find((c) => c.id === colorId)!
  const heroCfg = { ...defaultConfig(hero), designMode: 'predefined' as const, designId: hero.designIds[designIdx], opening: 'left' as const }
  const featured = s.products.filter((p) => p.featured)

  return (
    <div>
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-12 grid lg:grid-cols-[1fr_1.05fr] gap-10 lg:gap-16 items-center">
        <div className="enter">
          <p className="text-[13px] text-ember-dark font-medium mb-4">Doors, kitchen cabinets and closets · Addis Ababa</p>
          <h1 className="text-[40px] sm:text-[56px] leading-[1.04] tracking-[-0.025em] font-medium max-w-[15ch]">Furniture built to your measurements</h1>
          <p className="text-[18px] leading-[1.55] text-ink-2 mt-5 max-w-[36rem]">
            Choose a design, set the size and finish, and see the price before you order. We measure on site before anything is cut, and you track every step from workshop to installation.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <LinkButton to="/shop" variant="accent" size="lg">
              Browse the catalogue
              <ArrowRight size={18} strokeWidth={1.5} />
            </LinkButton>
            <LinkButton to="/configure/bole-interior" size="lg" variant="secondary">
              Design a door
            </LinkButton>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-4 max-w-md text-sm">
            <div>
              <dt className="text-ink-3 text-[13px]">Doors from</dt>
              <dd className="num font-medium mt-0.5">{etb(14200)}</dd>
            </div>
            <div>
              <dt className="text-ink-3 text-[13px]">Lead time</dt>
              <dd className="num font-medium mt-0.5">10–30 days</dd>
            </div>
            <div>
              <dt className="text-ink-3 text-[13px]">Transport</dt>
              <dd className="font-medium mt-0.5">Free from 6 units</dd>
            </div>
          </dl>
        </div>

        <div className="enter [animation-delay:80ms]">
          <div className="rounded-[20px] border border-line bg-card p-3 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
            <div className="rounded-[12px] overflow-hidden bg-raised">
              <DoorVisual product={hero} config={heroCfg} color={heroColor} className="w-full h-auto max-h-[460px]" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-4 pb-2">
              <div className="flex items-center gap-2" role="radiogroup" aria-label="Finish">
                {heroColors.map((c) => (
                  <button
                    key={c.id}
                    role="radio"
                    aria-checked={c.id === colorId}
                    aria-label={c.name}
                    title={c.name}
                    onClick={() => setColorId(c.id)}
                    className={cx('size-8 rounded-full border-2 transition-[border-color] duration-150', c.id === colorId ? 'border-ink' : 'border-transparent')}
                  >
                    <span className="block size-full rounded-full border border-black/10" style={{ background: c.hex }} />
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                {hero.designIds.slice(0, 4).map((id, i) => (
                  <button
                    key={id}
                    onClick={() => setDesignIdx(i)}
                    className={cx('h-8 px-2.5 rounded-lg text-[13px] transition-colors', designIdx === i ? 'bg-ink text-card' : 'text-ink-2 hover:bg-raised')}
                  >
                    {s.designs.find((d) => d.id === id)?.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between px-2 pb-1 text-[13px] text-ink-3">
              <span>
                {hero.name} · {heroColor.name}
              </span>
              <Link to="/configure/bole-interior" className="text-ember-dark hover:underline">
                Configure this door
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
        <h2 className="text-[22px] font-medium mb-5">Shop by category</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {categories.map((c) => {
            const p = s.products.find((x) => x.category === c.id)!
            const col = s.colors.find((x) => x.id === p.colorIds[0])!
            const count = s.products.filter((x) => x.category === c.id).length
            return (
              <Link key={c.id} to={`/shop?category=${c.id}`} className="group rounded-2xl border border-line bg-card overflow-hidden hover:border-line-strong transition-colors">
                <div className="h-44 bg-raised overflow-hidden">
                  <ProductVisual product={p} config={defaultConfig(p)} color={col} compact className="w-full h-full" />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">{c.name}</h3>
                    <span className="text-[12px] font-mono text-ink-3">{count} products</span>
                  </div>
                  <p className="text-sm text-ink-2 mt-1">{c.blurb}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-[22px] font-medium">Most ordered this month</h2>
          <Link to="/shop" className="text-sm text-ink-2 hover:text-ink">
            View all
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featured.map((p) => (
            <ProductCard key={p.id} id={p.id} />
          ))}
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
        <div className="rounded-2xl border border-line bg-card grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line">
          {[
            { icon: Ruler, t: 'Measured before we build', d: 'Enter your own sizes for a price now. Our team confirms them on site before production starts' },
            { icon: Truck, t: 'Transport by order location', d: 'Priced by your sub-city. Orders of 6 units or more travel free' },
            { icon: ShieldCheck, t: 'Pay when it suits you', d: 'Pay now, pay a booking deposit, or wait for seller confirmation first' },
          ].map((f) => (
            <div key={f.t} className="p-6">
              <f.icon size={18} strokeWidth={1.5} className="text-ink-3" />
              <h3 className="font-medium mt-3">{f.t}</h3>
              <p className="text-sm text-ink-2 mt-1">{f.d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export function ProductCard({ id }: { id: string }) {
  const { s } = useStore()
  const p = s.products.find((x) => x.id === id)!
  const col = s.colors.find((x) => x.id === p.colorIds[0])!
  const cfg = { ...defaultConfig(p), designMode: 'predefined' as const, designId: p.designIds[Math.min(1, p.designIds.length - 1)] }
  return (
    <Link to={`/product/${p.id}`} className={cx('group rounded-2xl border border-line bg-card overflow-hidden hover:border-line-strong transition-colors flex flex-col', !p.available && 'opacity-80')}>
      <div className="aspect-[4/3] bg-raised overflow-hidden relative">
        <ProductVisual product={p} config={cfg} color={col} compact className="w-full h-full" />
        {!p.available && <span className="absolute top-3 left-3 h-6 px-2 rounded-md bg-card text-[12px] font-medium text-ink-2 border border-line grid place-items-center">Not available</span>}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-medium">{p.name}</h3>
        <p className="text-sm text-ink-2 mt-1 line-clamp-2">{p.description}</p>
        <div className="mt-auto pt-4 flex items-baseline justify-between">
          <span className="text-sm">
            <span className="text-ink-3">From </span>
            <span className="num font-medium">{etb(p.basePrice)}</span>
          </span>
          <span className="flex -space-x-1">
            {p.colorIds.slice(0, 5).map((cid) => {
              const c = s.colors.find((x) => x.id === cid)!
              return <span key={cid} className="size-4 rounded-full border-2 border-card" style={{ background: c.hex }} title={c.name} />
            })}
          </span>
        </div>
      </div>
    </Link>
  )
}
