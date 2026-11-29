export const etb = (n: number) => `ETB ${Math.round(n).toLocaleString('en-US')}`

export const signed = (n: number) => (n === 0 ? '—' : `${n > 0 ? '+' : '−'} ETB ${Math.abs(Math.round(n)).toLocaleString('en-US')}`)

export const m = (cm: number) => `${(cm / 100).toFixed(2)} m`

export function fmtDate(iso: string, withTime = false) {
  const d = new Date(iso)
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  if (!withTime) return date
  return `${date}, ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
}

export function relDays(iso: string) {
  const diff = Math.round((Date.now() - new Date(iso).getTime()) / 86400000)
  if (diff <= 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return `${diff} days ago`
}

export const daysAgo = (n: number, h = 10) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(h, (n * 17) % 60, 0, 0)
  return d.toISOString()
}

export const daysAhead = (n: number) => daysAgo(-n)
