import tokens from '@shared/design/tokens.json'
import type { AttendanceStatus, RequestStatus } from '@/types'

export type Palette = (typeof tokens.palettes)[number]
export type Mode = 'light' | 'dark'

export const palettes: Palette[] = tokens.palettes
export const statusColors = tokens.status as Record<AttendanceStatus | RequestStatus, string>
export const defaultPaletteId = tokens.defaultPalette

export function getPalette(id: string): Palette {
  return palettes.find((p) => p.id === id) ?? palettes[0]
}

/** Pushes the chosen palette + light/dark neutrals into CSS variables used by Tailwind. */
export function applyTheme(paletteId: string, mode: Mode) {
  const p = getPalette(paletteId)
  const n = tokens.neutrals[mode]
  const root = document.documentElement
  root.classList.toggle('dark', mode === 'dark')
  root.style.colorScheme = mode
  const vars: Record<string, string> = {
    '--background': n.background,
    '--card': n.surface,
    '--muted': n.muted,
    '--border': n.border,
    '--input': n.border,
    '--foreground': n.text,
    '--card-foreground': n.text,
    '--muted-foreground': n.textMuted,
    '--primary': mode === 'dark' ? p.accent : p.primary,
    '--accent': p.accent,
    '--ring': p.accent,
    '--brand-1': p.gradient[0],
    '--brand-2': p.gradient[1],
    '--brand-3': p.gradient[2],
    '--sidebar': mode === 'dark' ? shade(p.sidebar, -0.25) : p.sidebar,
  }
  for (const [k, v] of Object.entries(statusColors)) vars[`--status-${k}`] = v
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v)
}

/** Same name always gets the same gradient — used by every avatar in the app. */
export function avatarGradient(seed: string): [string, string] {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  const g = tokens.avatarGradients[h % tokens.avatarGradients.length]
  return [g[0], g[1]]
}

function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + amount))))
  const r = f(n >> 16)
  const g = f((n >> 8) & 255)
  const b = f(n & 255)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}
