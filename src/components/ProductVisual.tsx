import { useId } from 'react'
import type { ColorOption, Config, Product } from '../types'

interface Props {
  product: Product
  config: Config
  color: ColorOption
  /** compact = catalogue thumbnail: no dimension lines or plan view */
  compact?: boolean
  className?: string
}

const INK = '#3d362e'
const DIM = '#a8481a'

/** Shop-drawing style dimension line with end ticks and a label */
function DimLine({ x1, y1, x2, y2, label, vertical }: { x1: number; y1: number; x2: number; y2: number; label: string; vertical?: boolean }) {
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const t = 5
  return (
    <g stroke={DIM} strokeWidth={1} fill="none">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {vertical ? (
        <>
          <line x1={x1 - t} y1={y1} x2={x1 + t} y2={y1} />
          <line x1={x2 - t} y1={y2} x2={x2 + t} y2={y2} />
        </>
      ) : (
        <>
          <line x1={x1} y1={y1 - t} x2={x1} y2={y1 + t} />
          <line x1={x2} y1={y2 - t} x2={x2} y2={y2 + t} />
        </>
      )}
      <g transform={vertical ? `translate(${mx} ${my}) rotate(-90)` : `translate(${mx} ${my})`}>
        <rect x={-30} y={-9} width={60} height={18} rx={4} fill="#fdfbf7" stroke="none" />
        <text x={0} y={4} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize={11} fill={DIM} stroke="none">
          {label}
        </text>
      </g>
    </g>
  )
}

function Grain({ id, color }: { id: string; color: ColorOption }) {
  return (
    <defs>
      <pattern id={id} width="60" height="240" patternUnits="userSpaceOnUse">
        <rect width="60" height="240" fill={color.hex} />
        <path d="M6 0 C 10 60, 2 120, 8 240" stroke={color.grain} strokeWidth="1.2" fill="none" opacity="0.55" />
        <path d="M22 0 C 18 80, 28 150, 20 240" stroke={color.grain} strokeWidth="0.8" fill="none" opacity="0.45" />
        <path d="M37 0 C 40 50, 33 110, 39 240" stroke={color.grain} strokeWidth="1" fill="none" opacity="0.5" />
        <path d="M51 0 C 48 90, 56 170, 50 240" stroke={color.grain} strokeWidth="0.7" fill="none" opacity="0.4" />
        <ellipse cx="30" cy="150" rx="3" ry="11" fill="none" stroke={color.grain} strokeWidth="0.8" opacity="0.4" />
      </pattern>
      <linearGradient id={`${id}-shade`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.08" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0.06" />
        <stop offset="1" stopColor="#000" stopOpacity="0.12" />
      </linearGradient>
      <linearGradient id={`${id}-glass`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#dfe8ea" />
        <stop offset="1" stopColor="#b9c9cd" />
      </linearGradient>
    </defs>
  )
}

/** Raised panel with a light top-left bevel and dark bottom-right bevel */
function Panel({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#000" strokeOpacity={0.28} strokeWidth={1.5} />
      <path d={`M${x + 4} ${y + h - 4} V${y + 4} H${x + w - 4}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={1.5} fill="none" />
      <path d={`M${x + 4} ${y + h - 4} H${x + w - 4} V${y + 4}`} stroke="#000" strokeOpacity={0.22} strokeWidth={1.5} fill="none" />
    </g>
  )
}

function Glass({ x, y, w, h, gid }: { x: number; y: number; w: number; h: number; gid: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${gid}-glass)`} stroke="#000" strokeOpacity={0.3} strokeWidth={1.5} />
      <path d={`M${x + w * 0.2} ${y + h * 0.85} L${x + w * 0.75} ${y + h * 0.1}`} stroke="#fff" strokeOpacity={0.7} strokeWidth={2} />
      <path d={`M${x + w * 0.35} ${y + h * 0.9} L${x + w * 0.85} ${y + h * 0.25}`} stroke="#fff" strokeOpacity={0.4} strokeWidth={1} />
    </g>
  )
}

function DoorDesign({ design, x, y, w, h, gid }: { design: string; x: number; y: number; w: number; h: number; gid: string }) {
  const m = Math.max(12, w * 0.14)
  switch (design) {
    case 'four-panel': {
      const pw = (w - m * 3) / 2
      const ph1 = h * 0.36
      const ph2 = h - m * 3 - ph1
      return (
        <g>
          <Panel x={x + m} y={y + m} w={pw} h={ph1} />
          <Panel x={x + m * 2 + pw} y={y + m} w={pw} h={ph1} />
          <Panel x={x + m} y={y + m * 2 + ph1} w={pw} h={ph2} />
          <Panel x={x + m * 2 + pw} y={y + m * 2 + ph1} w={pw} h={ph2} />
        </g>
      )
    }
    case 'grooves': {
      const n = Math.max(4, Math.round(w / 22))
      const step = w / (n + 1)
      return (
        <g stroke="#000" strokeOpacity={0.3} strokeWidth={1.6}>
          {Array.from({ length: n }, (_, i) => (
            <line key={i} x1={x + step * (i + 1)} y1={y + m} x2={x + step * (i + 1)} y2={y + h - m} />
          ))}
        </g>
      )
    }
    case 'half-glass': {
      const gh = h * 0.42
      const pw = (w - m * 3) / 2
      return (
        <g>
          <Glass x={x + m} y={y + m} w={w - m * 2} h={gh} gid={gid} />
          <line x1={x + w / 2} y1={y + m} x2={x + w / 2} y2={y + m + gh} stroke={INK} strokeOpacity={0.5} strokeWidth={3} />
          <Panel x={x + m} y={y + m * 2 + gh} w={pw} h={h - gh - m * 3} />
          <Panel x={x + m * 2 + pw} y={y + m * 2 + gh} w={pw} h={h - gh - m * 3} />
        </g>
      )
    }
    case 'diamond': {
      const cx = x + w / 2
      const cy = y + h * 0.45
      const dx = w * 0.3
      const dy = h * 0.2
      return (
        <g>
          <Panel x={x + m} y={y + m} w={w - m * 2} h={h - m * 2} />
          <path d={`M${cx} ${cy - dy} L${cx + dx} ${cy} L${cx} ${cy + dy} L${cx - dx} ${cy} Z`} fill="#000" fillOpacity={0.1} stroke="#000" strokeOpacity={0.3} strokeWidth={1.5} />
          <path d={`M${cx} ${cy - dy * 0.55} L${cx + dx * 0.55} ${cy} L${cx} ${cy + dy * 0.55} L${cx - dx * 0.55} ${cy} Z`} fill="#fff" fillOpacity={0.12} stroke="#000" strokeOpacity={0.25} />
        </g>
      )
    }
    case 'shaker':
      return <Panel x={x + m} y={y + m} w={w - m * 2} h={h - m * 2} />
    default:
      return null
  }
}

function Hardware({ cfg, hx, hy, side, product }: { cfg: Config; hx: number; hy: number; side: 1 | -1; product: Product }) {
  const metal = '#b9b2a6'
  const metalDark = '#6f685e'
  const showKey = product.options.key && cfg.withKey
  const lever = (
    <g>
      <rect x={hx - 5} y={hy - 22} width={10} height={44} rx={3} fill={metal} stroke={metalDark} strokeWidth={0.8} />
      <rect x={side === 1 ? hx - 30 : hx} y={hy - 4} width={30} height={8} rx={4} fill={metal} stroke={metalDark} strokeWidth={0.8} />
    </g>
  )
  if (!showKey) return <g>{lever}</g>
  switch (cfg.keyTypeId) {
    case 'cylinder':
      return (
        <g>
          {lever}
          <circle cx={hx} cy={hy + 14} r={4} fill={metalDark} />
          <rect x={hx - 1} y={hy + 11} width={2} height={6} fill={metal} />
        </g>
      )
    case 'lever':
      return (
        <g>
          <rect x={hx - 6} y={hy - 30} width={12} height={64} rx={3} fill={metal} stroke={metalDark} strokeWidth={0.8} />
          <rect x={side === 1 ? hx - 34 : hx} y={hy - 18} width={34} height={8} rx={4} fill={metal} stroke={metalDark} strokeWidth={0.8} />
          <path d={`M${hx} ${hy + 14} m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M${hx - 1.5} ${hy + 16} h3 l1 8 h-5 z`} fill={metalDark} />
        </g>
      )
    case 'deadbolt':
      return (
        <g>
          {lever}
          <circle cx={hx} cy={hy - 46} r={9} fill={metal} stroke={metalDark} strokeWidth={0.8} />
          <rect x={hx - 1.5} y={hy - 52} width={3} height={12} fill={metalDark} />
        </g>
      )
    case 'digital':
      return (
        <g>
          <rect x={hx - 9} y={hy - 62} width={18} height={92} rx={4} fill="#26221d" stroke="#000" strokeWidth={0.8} />
          <rect x={hx - 6} y={hy - 56} width={12} height={8} rx={1.5} fill="#7dd3a8" opacity={0.85} />
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={hx - 4 + (i % 3) * 4} cy={hy - 40 + Math.floor(i / 3) * 5} r={1.2} fill="#d6d0c4" />
          ))}
          <rect x={side === 1 ? hx - 30 : hx} y={hy + 6} width={30} height={8} rx={4} fill={metal} stroke={metalDark} strokeWidth={0.8} />
        </g>
      )
  }
  return lever
}

export function DoorVisual({ product, config, color, compact, className }: Props) {
  const gid = useId().replace(/:/g, '')
  const k = 1.45 // px per cm
  const W = 360
  const H = compact ? 380 : 464
  const dw = Math.min(260, Math.max(60, config.width * k))
  const dh = Math.min(330, Math.max(120, config.height * k))
  const floor = compact ? 350 : 370
  const x = (W - dw) / 2
  const y = floor - dh
  const frame = 10
  const design = config.designMode === 'asis' ? product.designIds[0] : config.designMode === 'predefined' ? config.designId : product.designIds[0]
  // Left-hand: hinges on the left, handle on the right
  const hingeLeft = config.opening === 'left'
  const hx = hingeLeft ? x + dw - 22 : x + 22
  const hy = y + dh * 0.53
  const side: 1 | -1 = hingeLeft ? 1 : -1
  const glassStrip = product.options.glass && config.glass && design !== 'half-glass'

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={`${product.name} in ${color.name}`}>
      <Grain id={gid} color={color} />
      {/* wall */}
      <rect x={0} y={0} width={W} height={floor} fill="#efe9df" />
      <line x1={0} y1={floor} x2={W} y2={floor} stroke={INK} strokeOpacity={0.35} />
      {/* frame */}
      <rect x={x - frame} y={y - frame} width={dw + frame * 2} height={dh + frame} fill={color.grain} />
      <rect x={x - frame} y={y - frame} width={dw + frame * 2} height={dh + frame} fill={`url(#${gid}-shade)`} />
      {/* leaf */}
      <rect x={x} y={y} width={dw} height={dh} fill={`url(#${gid})`} />
      <DoorDesign design={design} x={x} y={y} w={dw} h={dh} gid={gid} />
      {glassStrip && <Glass x={hingeLeft ? x + dw * 0.56 : x + dw * 0.26} y={y + dh * 0.12} w={dw * 0.18} h={dh * 0.62} gid={gid} />}
      <rect x={x} y={y} width={dw} height={dh} fill={`url(#${gid}-shade)`} />
      <rect x={x} y={y} width={dw} height={dh} fill="none" stroke="#000" strokeOpacity={0.35} />
      {/* hinges */}
      {[0.12, 0.5, 0.86].map((f) => (
        <rect key={f} x={hingeLeft ? x - 2 : x + dw - 3} y={y + dh * f - 9} width={5} height={18} rx={1} fill="#8f877a" />
      ))}
      <Hardware cfg={config} hx={hx} hy={hy} side={side} product={product} />

      {config.designMode === 'custom' && (
        <g>
          <rect x={x + 8} y={y + 8} width={dw - 16} height={dh - 16} fill="none" stroke="#fdfbf7" strokeWidth={1.5} strokeDasharray="6 5" />
          <rect x={W / 2 - 74} y={y + dh * 0.3 - 14} width={148} height={28} rx={6} fill="#1f1b16" fillOpacity={0.82} />
          <text x={W / 2} y={y + dh * 0.3 + 5} textAnchor="middle" fill="#fdfbf7" fontSize={12} fontFamily="Instrument Sans, sans-serif">
            Custom design to follow
          </text>
        </g>
      )}

      {!compact && (
        <>
          <DimLine x1={x} y1={y - frame - 18} x2={x + dw} y2={y - frame - 18} label={`${(config.width / 100).toFixed(2)} m`} />
          <DimLine x1={x - frame - 22} y1={y} x2={x - frame - 22} y2={floor} label={`${(config.height / 100).toFixed(2)} m`} vertical />
          {/* plan view: swing arc */}
          <g transform={`translate(0 ${floor + 14})`} stroke={INK} strokeOpacity={0.55} fill="none">
            <line x1={x - 30} y1={0} x2={x} y2={0} strokeWidth={3} />
            <line x1={x + dw} y1={0} x2={x + dw + 30} y2={0} strokeWidth={3} />
            {hingeLeft ? (
              <>
                <line x1={x} y1={0} x2={x} y2={Math.min(dw, 48)} strokeWidth={2} />
                <path d={`M${x + Math.min(dw, 48)} 0 A${Math.min(dw, 48)} ${Math.min(dw, 48)} 0 0 1 ${x} ${Math.min(dw, 48)}`} strokeDasharray="3 3" />
              </>
            ) : (
              <>
                <line x1={x + dw} y1={0} x2={x + dw} y2={Math.min(dw, 48)} strokeWidth={2} />
                <path d={`M${x + dw - Math.min(dw, 48)} 0 A${Math.min(dw, 48)} ${Math.min(dw, 48)} 0 0 0 ${x + dw} ${Math.min(dw, 48)}`} strokeDasharray="3 3" />
              </>
            )}
          </g>
          <text x={W - 12} y={H - 10} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize={10} fill={INK} opacity={0.55}>
            {hingeLeft ? 'Left-hand' : 'Right-hand'} · {config.thickness} cm leaf
          </text>
        </>
      )}
    </svg>
  )
}

function Front({ x, y, w, h, design, handle, gid, glass }: { x: number; y: number; w: number; h: number; design: string; handle: 'left' | 'right' | 'top' | 'none'; gid: string; glass?: boolean }) {
  const m = Math.max(5, Math.min(w, h) * 0.12)
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${gid})`} stroke="#000" strokeOpacity={0.3} />
      {glass ? <Glass x={x + m} y={y + m} w={w - m * 2} h={h - m * 2} gid={gid} /> : null}
      {!glass && design === 'shaker' && <Panel x={x + m} y={y + m} w={w - m * 2} h={h - m * 2} />}
      {!glass && design === 'grooves' && (
        <g stroke="#000" strokeOpacity={0.25}>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={x + w * f} y1={y + m} x2={x + w * f} y2={y + h - m} />
          ))}
        </g>
      )}
      {handle === 'left' && <rect x={x + 6} y={y + h * 0.35} width={3} height={Math.min(36, h * 0.3)} rx={1.5} fill="#8f877a" />}
      {handle === 'right' && <rect x={x + w - 9} y={y + h * 0.35} width={3} height={Math.min(36, h * 0.3)} rx={1.5} fill="#8f877a" />}
      {handle === 'top' && <rect x={x + w / 2 - 14} y={y + 8} width={28} height={3} rx={1.5} fill="#8f877a" />}
    </g>
  )
}

export function CabinetVisual({ product, config, color, compact, className }: Props) {
  const gid = useId().replace(/:/g, '')
  const W = 360
  const H = compact ? 380 : 440
  const floor = compact ? 350 : 380
  const design = config.designMode === 'predefined' ? config.designId : product.designIds[0]
  const handle = design === 'slab'
  const k = Math.min(300 / Math.max(config.width, 60), 300 / Math.max(config.height, 60), 1.3)
  const w = config.width * k
  const h = config.height * k
  const x = (W - w) / 2
  const y = floor - h

  let body
  if (product.category === 'kitchen') {
    const mods = Math.max(2, Math.round(config.width / 60))
    const mw = w / mods
    const baseH = 86 * k
    const wallH = Math.min(72 * k, h - baseH - 60 * k)
    const top = y
    body = (
      <g>
        {/* worktop */}
        <rect x={x - 4} y={floor - baseH - 6} width={w + 8} height={6} fill="#d9d3c7" stroke="#000" strokeOpacity={0.2} />
        {/* splashback */}
        <rect x={x} y={top + wallH} width={w} height={floor - baseH - 6 - top - wallH} fill="#e6e0d5" />
        {Array.from({ length: mods }, (_, i) => (
          <g key={i}>
            <Front x={x + i * mw + 1} y={top} w={mw - 2} h={wallH} design={design} handle={handle ? 'none' : i % 2 ? 'left' : 'right'} gid={gid} glass={config.glass && (i === 0 || i === mods - 1)} />
            {i % 3 === 0 ? (
              [0, 1, 2].map((r) => (
                <Front key={r} x={x + i * mw + 1} y={floor - baseH + (r * baseH) / 3 + 1} w={mw - 2} h={baseH / 3 - 2} design="flush" handle={handle ? 'none' : 'top'} gid={gid} />
              ))
            ) : (
              <Front x={x + i * mw + 1} y={floor - baseH + 1} w={mw - 2} h={baseH - 2} design={design} handle={handle ? 'none' : i % 2 ? 'left' : 'right'} gid={gid} />
            )}
          </g>
        ))}
      </g>
    )
  } else {
    const doors = Math.max(2, Math.round(config.width / 50))
    const dw = w / doors
    body = (
      <g>
        <rect x={x - 4} y={y - 4} width={w + 8} height={h + 4} fill={color.grain} />
        {Array.from({ length: doors }, (_, i) => (
          <Front key={i} x={x + i * dw + 1} y={y + 1} w={dw - 2} h={h - 2} design={design} handle={handle ? 'none' : i % 2 ? 'left' : 'right'} gid={gid} />
        ))}
        {product.options.key && config.withKey && <circle cx={x + dw * Math.floor(doors / 2)} cy={y + h * 0.5} r={2.5} fill="#5d564c" />}
      </g>
    )
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={`${product.name} in ${color.name}`}>
      <Grain id={gid} color={color} />
      <rect x={0} y={0} width={W} height={floor} fill="#efe9df" />
      <line x1={0} y1={floor} x2={W} y2={floor} stroke={INK} strokeOpacity={0.35} />
      {body}
      <rect x={x} y={y} width={w} height={h} fill={`url(#${gid}-shade)`} pointerEvents="none" />
      {config.designMode === 'custom' && (
        <g>
          <rect x={W / 2 - 74} y={y + h * 0.4 - 14} width={148} height={28} rx={6} fill="#1f1b16" fillOpacity={0.82} />
          <text x={W / 2} y={y + h * 0.4 + 5} textAnchor="middle" fill="#fdfbf7" fontSize={12} fontFamily="Instrument Sans, sans-serif">
            Custom design to follow
          </text>
        </g>
      )}
      {!compact && (
        <>
          <DimLine x1={x} y1={y - 22} x2={x + w} y2={y - 22} label={`${(config.width / 100).toFixed(2)} m`} />
          <DimLine x1={x - 22} y1={y} x2={x - 22} y2={floor} label={`${(config.height / 100).toFixed(2)} m`} vertical />
          <text x={W - 12} y={H - 10} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize={10} fill={INK} opacity={0.55}>
            depth {config.depth} cm
          </text>
        </>
      )}
    </svg>
  )
}

export function ProductVisual(props: Props) {
  return props.product.category === 'doors' ? <DoorVisual {...props} /> : <CabinetVisual {...props} />
}
