import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useLayoutEffect, type ReactNode } from 'react'
import { Toaster } from 'sonner'
import { useThemeStore } from '@/store/theme'
import { applyTheme } from '@/theme/palette'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60_000, retry: 1, refetchOnWindowFocus: false } },
})

export function Providers({ children }: { children: ReactNode }) {
  const mode = useThemeStore((s) => s.mode)
  const paletteId = useThemeStore((s) => s.paletteId)

  useLayoutEffect(() => applyTheme(paletteId, mode), [paletteId, mode])

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster richColors position="top-right" theme={mode} closeButton />
    </QueryClientProvider>
  )
}
