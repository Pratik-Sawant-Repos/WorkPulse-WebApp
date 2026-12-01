import { Check, Database, Languages, Moon, Palette } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Page, PageHeader } from '@/components/common'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/input'
import { env } from '@/config/env'
import { cn } from '@/lib/utils'
import { useThemeStore } from '@/store/theme'
import { palettes, statusColors } from '@/theme/palette'

export function SettingsPage() {
  const { mode, toggleMode, paletteId, setPalette } = useThemeStore()
  const { i18n } = useTranslation()

  return (
    <Page className="max-w-4xl">
      <PageHeader title="Settings" subtitle="Appearance, language and data source" />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="text-primary size-5" /> Color theme
          </CardTitle>
          <CardDescription>
            Palettes come from <code>shared/design/tokens.json</code> — the mobile app uses the same
            file.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {palettes.map((p) => {
            const active = p.id === paletteId
            return (
              <motion.button
                key={p.id}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setPalette(p.id)
                  toast.success(`${p.name} theme applied`)
                }}
                className={cn(
                  'relative overflow-hidden rounded-2xl border-2 text-left transition',
                  active ? 'border-accent shadow-lg' : 'ring-border border-transparent ring-1',
                )}
              >
                <div
                  className="h-20"
                  style={{ backgroundImage: `linear-gradient(135deg, ${p.gradient.join(',')})` }}
                />
                <div className="bg-card flex items-center gap-2 p-3">
                  <span className="size-4 rounded-full" style={{ background: p.primary }} />
                  <span className="size-4 rounded-full" style={{ background: p.accent }} />
                  <span className="size-4 rounded-full" style={{ background: p.sidebar }} />
                  <span className="ml-1 flex-1 text-sm font-medium">{p.name}</span>
                  {active && (
                    <span className="bg-accent grid size-5 place-items-center rounded-full text-white">
                      <Check className="size-3" />
                    </span>
                  )}
                </div>
              </motion.button>
            )
          })}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-center gap-3">
              <span className="bg-secondary text-primary grid size-9 place-items-center rounded-lg">
                <Moon className="size-4" />
              </span>
              <span className="flex-1 text-sm font-medium">Dark mode</span>
              <Switch checked={mode === 'dark'} onCheckedChange={toggleMode} />
            </label>
            <div className="flex items-center gap-3">
              <span className="bg-secondary text-primary grid size-9 place-items-center rounded-lg">
                <Languages className="size-4" />
              </span>
              <span className="flex-1 text-sm font-medium">Language</span>
              <div className="bg-muted flex rounded-lg p-1">
                {[
                  ['en', 'English'],
                  ['hi', 'हिंदी'],
                ].map(([code, label]) => (
                  <button
                    key={code}
                    onClick={() => i18n.changeLanguage(code)}
                    className={cn(
                      'rounded-md px-3 py-1 text-sm transition',
                      i18n.language === code
                        ? 'bg-card font-medium shadow-sm'
                        : 'text-muted-foreground',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="bg-secondary text-primary grid size-9 place-items-center rounded-lg">
                <Database className="size-4" />
              </span>
              <span className="flex-1 text-sm font-medium">Data source</span>
              <Badge color={env.useMock ? statusColors.late : statusColors.present} dot>
                {env.useMock ? 'Dummy JSON' : 'Live API'}
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription>Avatars, status colors and buttons</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex -space-x-2">
              {[
                'Aarav Sharma',
                'Priya Verma',
                'Rohan Gupta',
                'Neha Patel',
                'Vikram Singh',
                'Ananya Iyer',
                'Karan Mehta',
              ].map((n) => (
                <Avatar key={n} name={n} ring />
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(statusColors)
                .slice(0, 8)
                .map(([k, c]) => (
                  <Badge key={k} color={c} dot>
                    {k}
                  </Badge>
                ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm">Primary</Button>
              <Button size="sm" variant="accent">
                Accent
              </Button>
              <Button size="sm" variant="outline">
                Outline
              </Button>
              <Button size="sm" className="bg-brand-gradient">
                Gradient
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Page>
  )
}
