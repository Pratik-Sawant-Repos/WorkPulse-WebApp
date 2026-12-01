import { formatDistanceToNow, parseISO } from 'date-fns'
import { Bell, CalendarCheck2, ClipboardList, Cpu, Megaphone, Palmtree, Wallet } from 'lucide-react'
import { LoadingGrid, Page, PageHeader, StaggerGrid, StaggerItem } from '@/components/common'
import { Card } from '@/components/ui/card'
import { useNotifications } from '@/hooks/queries'
import { cn } from '@/lib/utils'
import { statusColors } from '@/theme/palette'

const meta: Record<string, { icon: typeof Bell; color: string }> = {
  leave: { icon: Palmtree, color: statusColors.leave },
  attendance: { icon: CalendarCheck2, color: statusColors.present },
  payroll: { icon: Wallet, color: statusColors.holiday },
  dwr: { icon: ClipboardList, color: statusColors.wfh },
  announcement: { icon: Megaphone, color: statusColors.late },
  device: { icon: Cpu, color: statusColors.absent },
}

export function NotificationsPage() {
  const { data = [], isLoading } = useNotifications()
  return (
    <Page className="max-w-3xl">
      <PageHeader title="Notifications" subtitle={`${data.filter((n) => !n.read).length} unread`} />
      {isLoading ? (
        <LoadingGrid rows={6} />
      ) : (
        <StaggerGrid className="space-y-3">
          {data.map((n) => {
            const m = meta[n.type] ?? { icon: Bell, color: 'var(--accent)' }
            return (
              <StaggerItem key={n.id}>
                <Card
                  className={cn(
                    'flex gap-4 p-4 transition hover:shadow-md',
                    !n.read && 'border-l-accent border-l-4',
                  )}
                >
                  <span
                    className="grid size-11 shrink-0 place-items-center rounded-xl"
                    style={{
                      color: m.color,
                      background: `color-mix(in oklab, ${m.color} 14%, transparent)`,
                    }}
                  >
                    <m.icon className="size-5" />
                  </span>
                  <div className="flex-1">
                    <p className="font-medium">{n.title}</p>
                    <p className="text-muted-foreground text-sm">{n.body}</p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {formatDistanceToNow(parseISO(n.time), { addSuffix: true })}
                    </p>
                  </div>
                </Card>
              </StaggerItem>
            )
          })}
        </StaggerGrid>
      )}
    </Page>
  )
}
