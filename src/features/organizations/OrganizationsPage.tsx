import { Building2, MapPin, Plus, Users } from 'lucide-react'
import { toast } from 'sonner'
import {
  LoadingGrid,
  Page,
  PageHeader,
  StaggerGrid,
  StaggerItem,
  StatCard,
} from '@/components/common'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useOrganizations } from '@/hooks/queries'
import { avatarGradient, statusColors } from '@/theme/palette'

export function OrganizationsPage() {
  const { data = [], isLoading } = useOrganizations()
  const total = data.reduce((s, o) => s + o.employees, 0)
  return (
    <Page>
      <PageHeader
        title="Organizations"
        subtitle="Platform view · every tenant's data is isolated"
        actions={
          <Button onClick={() => toast.info('Onboard organization — API pending')}>
            <Plus /> New organization
          </Button>
        }
      />
      {isLoading ? (
        <LoadingGrid />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Organizations"
              value={data.length}
              icon={Building2}
              color="var(--accent)"
            />
            <StatCard
              label="Total employees"
              value={total}
              icon={Users}
              color={statusColors.present}
            />
            <StatCard
              label="On trial"
              value={data.filter((o) => o.status === 'trial').length}
              icon={Building2}
              color={statusColors.late}
            />
          </div>
          <StaggerGrid className="grid gap-4 md:grid-cols-2">
            {data.map((o) => {
              const [a, b] = avatarGradient(o.name)
              return (
                <StaggerItem key={o.id}>
                  <Card className="flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                    <span
                      className="font-display grid size-14 place-items-center rounded-2xl text-xl font-bold text-white"
                      style={{ backgroundImage: `linear-gradient(135deg, ${a}, ${b})` }}
                    >
                      {o.shortName[0]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{o.name}</p>
                      <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
                        <MapPin className="size-3.5" /> {o.city} · {o.industry}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-xl font-bold">{o.employees}</p>
                      <Badge
                        color={o.status === 'trial' ? statusColors.late : statusColors.present}
                      >
                        {o.plan}
                      </Badge>
                    </div>
                  </Card>
                </StaggerItem>
              )
            })}
          </StaggerGrid>
        </>
      )}
    </Page>
  )
}
