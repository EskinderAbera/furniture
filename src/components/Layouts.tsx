import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { Bell, ClipboardList, Factory, Hammer, LayoutGrid, LogOut, Menu, PenTool, Ruler, Settings2, ShoppingBag, User, Users, Wrench, FileBarChart, History, X, Store } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { cx } from './ui'
import type { Role } from '../types'
import { roleLabel } from '../lib/workflow'
import { staff } from '../data/catalog'

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 shrink-0">
      <svg width="22" height="28" viewBox="0 0 22 28" aria-hidden>
        <rect x="1" y="1" width="20" height="26" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="5" y="5" width="12" height="7" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
        <circle cx="16" cy="16" r="1.6" fill="#a8481a" />
      </svg>
      <span className="text-[17px] font-semibold tracking-[-0.01em]">Furniture House</span>
    </Link>
  )
}

/** Demo control: switch which role is "logged in". Lives in both shells. */
export function RoleSwitcher({ compact }: { compact?: boolean }) {
  const { s, d } = useStore()
  const nav = useNavigate()
  const roles: Role[] = ['customer', 'seller', 'designer', 'measurement', 'production', 'installer', 'admin']
  return (
    <label className={cx('flex items-center gap-2 text-[13px] text-ink-2', compact && 'w-full')}>
      <span className="shrink-0">View as</span>
      <select
        value={s.role}
        onChange={(e) => {
          const r = e.target.value as Role
          d({ type: 'role', role: r })
          nav(r === 'customer' ? '/' : r === 'admin' ? '/portal' : r === 'seller' ? '/portal' : '/portal/queue')
        }}
        className="h-8 rounded-lg border border-line-strong bg-card px-2 text-ink text-[13px] w-full"
      >
        {roles.map((r) => (
          <option key={r} value={r}>
            {roleLabel[r]}
            {r !== 'customer' ? ` — ${r === 'admin' ? staff.admin : staff[r]}` : ''}
          </option>
        ))}
      </select>
    </label>
  )
}

function DemoBar() {
  const { d } = useStore()
  return (
    <div className="bg-ink text-[#e9e2d6] text-[12px]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
        <span className="truncate">Proof of concept · sample data, no backend · changes are saved in this browser</span>
        <button onClick={() => confirm('Reset all demo data?') && d({ type: 'reset' })} className="shrink-0 underline underline-offset-2 decoration-white/30 hover:decoration-white">
          Reset demo
        </button>
      </div>
    </div>
  )
}

export function CustomerLayout() {
  const { s, d } = useStore()
  // the storefront is the customer's view: coming back from the portal resets the role
  useEffect(() => {
    if (s.role !== 'customer') d({ type: 'role', role: 'customer' })
  }, [s.role, d])
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => {
    setOpen(false)
  }, [loc.pathname])
  const unread = s.notices.filter((n) => !n.read).length
  const link = ({ isActive }: { isActive: boolean }) => cx('h-9 px-3 rounded-lg inline-flex items-center text-sm transition-colors', isActive ? 'text-ink bg-raised' : 'text-ink-2 hover:text-ink')

  return (
    <div className="min-h-dvh flex flex-col">
      <DemoBar />
      <header className="sticky top-0 z-30 bg-page/90 backdrop-blur border-b border-line">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center gap-6">
          <Logo />
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/shop" className={link}>
              Shop
            </NavLink>
            <NavLink to="/account" className={link}>
              My orders
            </NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden lg:block w-[260px]">
              <RoleSwitcher />
            </div>
            <Link to="/notifications" className="relative size-10 grid place-items-center rounded-lg text-ink-2 hover:bg-raised" aria-label={`Notifications, ${unread} unread`}>
              <Bell size={18} strokeWidth={1.5} />
              {unread > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-ember" />}
            </Link>
            {s.signedIn ? (
              <Link to="/account" className="hidden sm:flex items-center gap-2 h-10 pl-1.5 pr-3 rounded-lg hover:bg-raised">
                <span className="size-7 rounded-full bg-raised border border-line grid place-items-center text-[12px] font-medium">ST</span>
                <span className="text-sm">Selamawit</span>
              </Link>
            ) : (
              <Link to="/login" className="hidden sm:inline-flex h-9 px-3 items-center text-sm text-ink-2 hover:text-ink">
                Sign in
              </Link>
            )}
            <button className="md:hidden size-10 grid place-items-center rounded-lg hover:bg-raised" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="md:hidden border-t border-line px-4 py-3 space-y-1 bg-page">
            <NavLink to="/shop" className={link}>
              Shop
            </NavLink>
            <NavLink to="/account" className={link}>
              My orders
            </NavLink>
            <NavLink to={s.signedIn ? '/account' : '/login'} className={link}>
              {s.signedIn ? 'Account' : 'Sign in'}
            </NavLink>
            <div className="pt-2">
              <RoleSwitcher compact />
            </div>
          </div>
        )}
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 flex flex-wrap gap-x-8 gap-y-2 text-[13px] text-ink-3">
          <span>Furniture House · Addis Ababa</span>
          <span>Workshop: Akaky Kaliti industrial zone</span>
          <span className="num">+251 116 61 20 40</span>
        </div>
      </footer>
    </div>
  )
}

const navByRole: Record<Role, { to: string; label: string; icon: typeof LayoutGrid; end?: boolean }[]> = {
  customer: [],
  seller: [
    { to: '/portal', label: 'Dashboard', icon: LayoutGrid, end: true },
    { to: '/portal/orders', label: 'Orders', icon: ClipboardList },
    { to: '/portal/queue', label: 'Needs my action', icon: Wrench },
  ],
  designer: [{ to: '/portal/queue', label: 'Design queue', icon: PenTool }, { to: '/portal/orders', label: 'All orders', icon: ClipboardList }],
  measurement: [{ to: '/portal/queue', label: 'Measurement visits', icon: Ruler }, { to: '/portal/orders', label: 'All orders', icon: ClipboardList }],
  production: [{ to: '/portal/queue', label: 'Production queue', icon: Factory }, { to: '/portal/orders', label: 'All orders', icon: ClipboardList }],
  installer: [{ to: '/portal/queue', label: 'My installations', icon: Hammer }, { to: '/portal/orders', label: 'All orders', icon: ClipboardList }],
  admin: [
    { to: '/portal', label: 'Overview', icon: LayoutGrid, end: true },
    { to: '/portal/orders', label: 'Orders', icon: ClipboardList },
    { to: '/portal/admin/products', label: 'Products and designs', icon: Store },
    { to: '/portal/admin/pricing', label: 'Pricing and transport', icon: Settings2 },
    { to: '/portal/admin/users', label: 'Users and roles', icon: Users },
    { to: '/portal/admin/notifications', label: 'SMS templates', icon: Bell },
    { to: '/portal/admin/reports', label: 'Reports', icon: FileBarChart },
    { to: '/portal/admin/audit', label: 'Activity log', icon: History },
  ],
}

export function PortalLayout() {
  const { s, d } = useStore()
  const nav = useNavigate()
  const loc = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(false)
  }, [loc.pathname])
  // the portal is staff-only: arriving as a customer drops you in as the seller
  useEffect(() => {
    if (s.role === 'customer') d({ type: 'role', role: 'seller' })
  }, [s.role, d])
  const items = navByRole[s.role] ?? []
  const me = s.role === 'admin' ? staff.admin : s.role === 'customer' ? '' : staff[s.role]

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center border-b border-line">
        <Logo to="/portal" />
      </div>
      <div className="px-4 pt-5 pb-2 text-[12px] text-ink-3">{roleLabel[s.role]} portal</div>
      <nav className="px-3 space-y-0.5">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            className={({ isActive }) => cx('h-9 px-2.5 rounded-lg flex items-center gap-2.5 text-sm transition-colors', isActive ? 'bg-card border border-line text-ink shadow-[0_1px_2px_rgba(0,0,0,0.04)]' : 'text-ink-2 hover:text-ink hover:bg-raised border border-transparent')}
          >
            <it.icon size={16} strokeWidth={1.5} className="shrink-0 text-ink-3" />
            {it.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-4 pt-6 pb-2 text-[12px] text-ink-3">Customer side</div>
      <div className="px-3">
        <button
          onClick={() => {
            d({ type: 'role', role: 'customer' })
            nav('/')
          }}
          className="h-9 w-full px-2.5 rounded-lg flex items-center gap-2.5 text-sm text-ink-2 hover:text-ink hover:bg-raised"
        >
          <ShoppingBag size={16} strokeWidth={1.5} className="text-ink-3" />
          Open storefront
        </button>
      </div>
      <div className="mt-auto p-4 border-t border-line space-y-3">
        <RoleSwitcher compact />
        <div className="flex items-center gap-2.5">
          <span className="size-8 rounded-full bg-raised border border-line grid place-items-center text-ink-3">
            <User size={16} strokeWidth={1.5} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-sm truncate">{me}</div>
            <div className="text-[12px] text-ink-3">{roleLabel[s.role]}</div>
          </div>
          <button
            className="size-8 grid place-items-center rounded-lg text-ink-3 hover:bg-raised"
            aria-label="Back to storefront"
            onClick={() => {
              d({ type: 'role', role: 'customer' })
              nav('/')
            }}
          >
            <LogOut size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh flex flex-col">
      <DemoBar />
      <div className="flex flex-1 min-h-0">
        <aside className="hidden lg:block w-[256px] shrink-0 border-r border-line bg-[#f2eee6] sticky top-0 h-dvh">{sidebar}</aside>
        {open && (
          <div className="lg:hidden fixed inset-0 z-40 bg-ink/40" onClick={() => setOpen(false)}>
            <aside className="w-[280px] h-full bg-[#f2eee6] enter" onClick={(e) => e.stopPropagation()}>
              {sidebar}
            </aside>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="lg:hidden sticky top-0 z-30 h-14 px-4 flex items-center gap-3 bg-page/90 backdrop-blur border-b border-line">
            <button className="size-10 -ml-2 grid place-items-center rounded-lg hover:bg-raised" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu size={20} strokeWidth={1.5} />
            </button>
            <span className="font-medium">{roleLabel[s.role]} portal</span>
          </div>
          <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1440px]">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

