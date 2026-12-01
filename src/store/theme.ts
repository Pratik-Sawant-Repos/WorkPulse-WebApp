import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { defaultPaletteId, type Mode } from '@/theme/palette'

interface ThemeState {
  mode: Mode
  paletteId: string
  toggleMode: () => void
  setPalette: (id: string) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
      paletteId: defaultPaletteId,
      toggleMode: () => set({ mode: get().mode === 'light' ? 'dark' : 'light' }),
      setPalette: (paletteId) => set({ paletteId }),
    }),
    { name: 'workpulse-theme-v2' },
  ),
)
