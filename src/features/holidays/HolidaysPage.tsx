import { CalendarHeart, PartyPopper, Plus, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { LoadingGrid, Page, PageHeader, StaggerGrid, StaggerItem } from '@/components/common'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAttendance, useHolidays } from '@/hooks/queries'
import { cn, fmtDate } from '@/lib/utils'
import { useRole } from '@/store/auth'

const typeStyle = {
  national: { color: '#2563EB', icon: CalendarHeart },
  festival: { color: '#EA580C', icon: PartyPopper },
  optional: { color: '#8B5CF6', icon: Sparkles },
}

export function HolidaysPage() {
  const { data = [], isLoading } = useHolidays()
  const { data: att } = useAttendance()
  const role = useRole()
  const today = att?.date ?? new Date().toISOString().slice(0, 10)

  return (
    <Page>
      <PageHeader
        title="Holiday calendar"
        subtitle="Company holidays for 2026 – 2027"
        actions={
          ['SUPER_ADMIN', 'ORG_ADMIN', 'HR'].includes(role) && (
            <Button onClick={() => toast.info('Add holiday — API pending')}>
              <Plus /> Add holiday
            </Button>
          )
        }
      />
      {isLoading ? (
        <LoadingGrid />
      ) : (
        <StaggerGrid className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((h) => {
            const past = h.date < today
            const s = typeStyle[h.type]
            return (
              <StaggerItem key={h.date}>
                <Card
                  className={cn(
                    'flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-lg',
                    past && 'opacity-55',
                  )}
                >
                  <div
                    className="grid w-16 shrink-0 place-items-center rounded-2xl py-2 text-white"
                    style={{
                      backgroundImage: `linear-gradient(135deg, ${s.color}, color-mix(in oklab, ${s.color} 60%, black))`,
                    }}
                  >
                    <span className="text-[11px] font-semibold uppercase">
                      {fmtDate(h.date, 'MMM')}
                    </span>
                    <span className="font-display text-2xl leading-none font-bold">
                      {fmtDate(h.date, 'd')}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{h.name}</p>
                    <p className="text-muted-foreground text-sm">{fmtDate(h.date, 'EEEE, yyyy')}</p>
                  </div>
                  <Badge color={s.color} className="capitalize">
                    {past ? 'Past' : h.type}
                  </Badge>
                </Card>
              </StaggerItem>
            )
          })}
        </StaggerGrid>
      )}
    </Page>
  )
}
