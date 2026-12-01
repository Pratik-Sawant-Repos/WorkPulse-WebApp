import { Briefcase, Building2, CalendarDays, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'
import { Page } from '@/components/common'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useEmployees } from '@/hooks/queries'
import { fmtDate } from '@/lib/utils'
import { roleLabel, useAuthStore } from '@/store/auth'

export function ProfilePage() {
  const user = useAuthStore((s) => s.user)
  const active = useAuthStore((s) => s.activeMembership)
  const { data: employees = [] } = useEmployees()
  const emp = employees.find((e) => e.id === user?.employeeId)
  const manager = employees.find((e) => e.id === emp?.managerId)
  if (!user) return null

  return (
    <Page className="max-w-5xl">
      <Card className="overflow-hidden">
        <div className="bg-brand-gradient relative h-40">
          <div className="animate-blob absolute top-0 right-10 size-48 rounded-full bg-white/10 blur-2xl" />
        </div>
        <div className="flex flex-col items-center gap-4 px-6 pb-6 sm:flex-row sm:items-end">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', bounce: 0.4 }}
            className="-mt-12"
          >
            <Avatar
              name={user.name}
              size="xl"
              ring
              status="online"
              className="[&>span:first-child]:ring-4"
            />
          </motion.div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-muted-foreground">{user.title}</p>
          </div>
          <div className="flex gap-2">
            <Badge color="var(--accent)">
              <ShieldCheck className="size-3.5" /> {roleLabel[active?.role ?? user.role]}
            </Badge>
            {emp && <Badge>{emp.code}</Badge>}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              [Mail, user.email],
              [Phone, emp?.phone ?? '—'],
              [MapPin, emp?.location ?? '—'],
            ].map(([I, v], i) => {
              const Icon = I as typeof Mail
              return (
                <p key={i} className="flex items-center gap-3">
                  <span className="bg-secondary text-primary grid size-9 place-items-center rounded-lg">
                    <Icon className="size-4" />
                  </span>
                  {v as string}
                </p>
              )
            })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Employment</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 text-sm">
            {[
              [Briefcase, 'Department', emp?.department ?? 'Platform'],
              [CalendarDays, 'Joined', emp ? fmtDate(emp.joinDate) : '—'],
              [ShieldCheck, 'Reports to', manager?.name ?? '—'],
              [CalendarDays, 'Shift', emp?.shift ?? '—'],
            ].map(([I, k, v]) => {
              const Icon = I as typeof Mail
              return (
                <div key={k as string} className="bg-muted/60 rounded-xl p-3">
                  <Icon className="text-muted-foreground size-4" />
                  <p className="text-muted-foreground mt-2 text-xs">{k as string}</p>
                  <p className="font-medium">{v as string}</p>
                </div>
              )
            })}
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>My organizations</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {user.memberships.map((m) => (
              <div key={m.id} className="flex items-center gap-3 rounded-xl border p-3">
                <span className="bg-brand-gradient grid size-10 place-items-center rounded-xl text-white">
                  <Building2 className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-medium">{m.orgName}</p>
                  <p className="text-muted-foreground text-xs">{roleLabel[m.role]}</p>
                </div>
                {m.id === active?.id && <Badge color="var(--accent)">Active</Badge>}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </Page>
  )
}
