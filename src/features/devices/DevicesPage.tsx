import { formatDistanceToNow, parseISO } from 'date-fns'
import { Cpu, Fingerprint, Plus, RefreshCw, ScanFace, Tablet, Wifi, WifiOff } from 'lucide-react'
import { toast } from 'sonner'
import { LoadingGrid, Page, PageHeader, StaggerGrid, StaggerItem } from '@/components/common'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useDevices } from '@/hooks/queries'
import { statusColors } from '@/theme/palette'

export function DevicesPage() {
  const { data = [], isLoading } = useDevices()
  const online = data.filter((d) => d.status === 'online').length
  return (
    <Page>
      <PageHeader
        title="Biometric devices"
        subtitle={`${online} of ${data.length} devices online · ADMS push protocol`}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => toast.success('Sync requested on all devices (demo)')}
            >
              <RefreshCw /> Sync all
            </Button>
            <Button onClick={() => toast.info('Register device by serial number — API pending')}>
              <Plus /> Add device
            </Button>
          </>
        }
      />
      {isLoading ? (
        <LoadingGrid />
      ) : (
        <StaggerGrid className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((d) => {
            const on = d.status === 'online'
            const Icon = d.model.includes('Kiosk')
              ? Tablet
              : d.model.includes('eSSL')
                ? Fingerprint
                : ScanFace
            return (
              <StaggerItem key={d.id}>
                <Card className="relative overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                  <div className="flex items-start gap-4">
                    <span className="bg-brand-gradient grid size-12 place-items-center rounded-2xl text-white">
                      <Icon className="size-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{d.name}</p>
                      <p className="text-muted-foreground text-xs">{d.model}</p>
                    </div>
                    <Badge color={on ? statusColors.present : statusColors.absent} dot>
                      {on ? <Wifi className="size-3" /> : <WifiOff className="size-3" />}
                      {on ? 'Online' : 'Offline'}
                    </Badge>
                  </div>
                  <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                    {[
                      ['Users', d.users],
                      ['Punches today', d.punchesToday],
                      [
                        'Last sync',
                        formatDistanceToNow(parseISO(d.lastSync), { addSuffix: false }),
                      ],
                    ].map(([k, v]) => (
                      <div key={k} className="bg-muted/60 rounded-xl px-2 py-2.5">
                        <p className="font-display truncate text-base font-bold">{v}</p>
                        <p className="text-muted-foreground text-[11px]">{k}</p>
                      </div>
                    ))}
                  </div>
                  <div className="text-muted-foreground mt-4 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5">
                      <Cpu className="size-3.5" /> {d.serial}
                    </span>
                    <span>{d.location}</span>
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
