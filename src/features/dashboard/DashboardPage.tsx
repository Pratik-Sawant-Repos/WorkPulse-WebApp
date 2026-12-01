import { differenceInCalendarDays, parseISO } from 'date-fns'
import {
  ArrowRight,
  CalendarHeart,
  Check,
  Clock,
  Download,
  Home,
  LogIn,
  Palmtree,
  Timer,
  UserCheck,
  UserX,
  X,
} from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  LoadingGrid,
  Page,
  PageHeader,
  Progress,
  StaggerGrid,
  StaggerItem,
  StatCard,
} from '@/components/common'
import { Avatar, AvatarStack } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAttendance, useDecideLeave, useEmployees, useHolidays, useLeave } from '@/hooks/queries'
import { fmtDate } from '@/lib/utils'
import { useAuthStore, useRole } from '@/store/auth'
import { statusColors } from '@/theme/palette'
import { toast } from 'sonner'

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid var(--border)',
  background: 'var(--card)',
  color: 'var(--foreground)',
  boxShadow: '0 10px 30px -10px rgba(0,0,0,.2)',
}

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export function DashboardPage() {
  const role = useRole()
  const user = useAuthStore((s) => s.user)
  const isManager = role !== 'EMPLOYEE'
  const { data: att, isLoading } = useAttendance()

  return (
    <Page>
      <PageHeader
        title={`${greeting()}, ${user?.name.split(' ')[0] ?? ''} 👋`}
        subtitle={
          att
            ? `${fmtDate(att.date, 'EEEE, d MMMM yyyy')} · ${att.shift.name} shift ${att.shift.start} – ${att.shift.end}`
            : undefined
        }
        actions={
          isManager ? (
            <>
              <Button variant="outline" onClick={() => toast.success('Report exported (demo)')}>
                <Download /> Export
              </Button>
              <Button asChild>
                <Link to="/attendance">
                  Live attendance <ArrowRight />
                </Link>
              </Button>
            </>
          ) : (
            <Button asChild>
              <Link to="/leave">
                Apply leave <ArrowRight />
              </Link>
            </Button>
          )
        }
      />
      {isLoading || !att ? (
        <LoadingGrid />
      ) : isManager ? (
        <ManagerDashboard />
      ) : (
        <EmployeeDashboard />
      )}
    </Page>
  )
}

function ManagerDashboard() {
  const { data: att } = useAttendance()
  const { data: employees = [] } = useEmployees()
  if (!att) return null
  const s = att.summary
  const punches = employees
    .filter((e) => e.today.checkIn)
    .sort((a, b) => b.today.checkIn!.localeCompare(a.today.checkIn!))

  return (
    <>
      <StaggerGrid className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Present today',
            value: s.present + s.wfh,
            hint: `${s.wfh} working from home`,
            icon: UserCheck,
            color: statusColors.present,
          },
          {
            label: 'Late arrivals',
            value: s.late,
            hint: `Avg check-in ${s.avgCheckIn}`,
            icon: Clock,
            color: statusColors.late,
          },
          {
            label: 'Absent',
            value: s.absent,
            hint: 'No punch recorded',
            icon: UserX,
            color: statusColors.absent,
          },
          {
            label: 'On leave',
            value: s.onLeave,
            hint: 'Approved leave today',
            icon: Palmtree,
            color: statusColors.leave,
          },
        ].map((c) => (
          <StaggerItem key={c.label}>
            <StatCard {...c} />
          </StaggerItem>
        ))}
      </StaggerGrid>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-start justify-between">
            <div>
              <CardTitle>Attendance this week</CardTitle>
              <CardDescription>Present vs late vs absent</CardDescription>
            </div>
            <div className="text-muted-foreground flex gap-3 text-xs">
              {(['present', 'late', 'absent'] as const).map((k) => (
                <span key={k} className="flex items-center gap-1.5 capitalize">
                  <span className="size-2 rounded-full" style={{ background: statusColors[k] }} />{' '}
                  {k}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={att.weeklyTrend} margin={{ left: -20, right: 8, top: 8 }}>
                <defs>
                  {(['present', 'late', 'absent'] as const).map((k) => (
                    <linearGradient key={k} id={`g-${k}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={statusColors[k]} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={statusColors[k]} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="var(--muted-foreground)"
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="var(--muted-foreground)"
                />
                <Tooltip contentStyle={tooltipStyle} />
                {(['present', 'late', 'absent'] as const).map((k) => (
                  <Area
                    key={k}
                    type="monotone"
                    dataKey={k}
                    stroke={statusColors[k]}
                    strokeWidth={2.5}
                    fill={`url(#g-${k})`}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Departments today</CardTitle>
            <CardDescription>Present out of headcount</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {att.departmentToday.map((d) => (
              <div key={d.department}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium">{d.department}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {d.present}/{d.total}
                  </span>
                </div>
                <Progress value={(d.present / d.total) * 100} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Live punches</CardTitle>
              <CardDescription>Latest check-ins across devices</CardDescription>
            </div>
            <span className="relative flex size-2.5">
              <span className="bg-success absolute inline-flex size-full animate-ping rounded-full opacity-75" />
              <span className="bg-success relative inline-flex size-2.5 rounded-full" />
            </span>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {punches.slice(0, 6).map((e, i) => (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="flex items-center gap-3"
              >
                <Avatar name={e.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{e.name}</p>
                  <p className="text-muted-foreground text-xs">{e.today.mode}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums">{e.today.checkIn}</p>
                  <StatusBadge status={e.today.status} />
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
        <PendingApprovals />
        <UpcomingHolidays />
      </div>
    </>
  )
}

function PendingApprovals() {
  const { data } = useLeave()
  const decide = useDecideLeave()
  const pending = data?.requests.filter((r) => r.status === 'pending') ?? []
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>Pending approvals</CardTitle>
          <CardDescription>{pending.length} leave requests waiting</CardDescription>
        </div>
        <AvatarStack names={pending.map((p) => p.employeeName)} />
      </CardHeader>
      <CardContent className="space-y-3">
        {pending.slice(0, 4).map((r) => (
          <div key={r.id} className="rounded-xl border p-3">
            <div className="flex items-center gap-3">
              <Avatar name={r.employeeName} size="xs" />
              <p className="flex-1 truncate text-sm font-medium">{r.employeeName}</p>
              <span className="text-muted-foreground text-xs">
                {r.type} · {r.days}d
              </span>
            </div>
            <p className="text-muted-foreground mt-2 line-clamp-1 text-xs">
              {fmtDate(r.from, 'd MMM')} – {fmtDate(r.to, 'd MMM')} · {r.reason}
            </p>
            <div className="mt-3 flex gap-2">
              <Button
                size="sm"
                className="bg-success hover:bg-success/90 flex-1"
                onClick={() =>
                  decide.mutate(
                    { id: r.id, status: 'approved' },
                    { onSuccess: () => toast.success('Leave approved') },
                  )
                }
              >
                <Check /> Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() =>
                  decide.mutate(
                    { id: r.id, status: 'rejected' },
                    { onSuccess: () => toast('Leave rejected') },
                  )
                }
              >
                <X /> Reject
              </Button>
            </div>
          </div>
        ))}
        {pending.length === 0 && (
          <p className="text-muted-foreground py-8 text-center text-sm">All caught up 🎉</p>
        )}
      </CardContent>
    </Card>
  )
}

function UpcomingHolidays() {
  const { data: holidays = [] } = useHolidays()
  const { data: att } = useAttendance()
  const today = att?.date ?? new Date().toISOString().slice(0, 10)
  const upcoming = holidays.filter((h) => h.date >= today).slice(0, 4)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming holidays</CardTitle>
        <CardDescription>Plan your time off</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {upcoming.map((h) => (
          <div
            key={h.date}
            className="hover:bg-muted flex items-center gap-3 rounded-xl p-2 transition"
          >
            <div className="bg-secondary text-secondary-foreground grid w-12 shrink-0 place-items-center rounded-xl py-1.5">
              <span className="text-[10px] font-semibold uppercase">{fmtDate(h.date, 'MMM')}</span>
              <span className="font-display text-lg leading-none font-bold">
                {fmtDate(h.date, 'd')}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{h.name}</p>
              <p className="text-muted-foreground text-xs capitalize">
                {h.type} · {fmtDate(h.date, 'EEEE')}
              </p>
            </div>
            <span className="text-muted-foreground text-xs">
              in {differenceInCalendarDays(parseISO(h.date), parseISO(today))}d
            </span>
          </div>
        ))}
        <Button asChild variant="ghost" className="w-full">
          <Link to="/holidays">
            <CalendarHeart /> View holiday calendar
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

function EmployeeDashboard() {
  const { data: att } = useAttendance()
  const { data: leave } = useLeave()
  if (!att) return null
  const today = att.myRecords[att.myRecords.length - 1]
  const month = att.date.slice(0, 7)
  const lastMonth = att.myRecords.filter((r) => r.date.slice(0, 7) !== month)
  const prevMonth = lastMonth.length ? lastMonth[lastMonth.length - 1].date.slice(0, 7) : month
  const prev = att.myRecords.filter((r) => r.date.startsWith(prevMonth))
  const c = (s: string) => prev.filter((r) => r.status === s).length
  const hoursData = att.myRecords
    .filter((r) => r.hours)
    .slice(-10)
    .map((r) => ({ day: fmtDate(r.date, 'd MMM'), hours: r.hours }))

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-2"
        >
          <Card className="bg-brand-gradient relative overflow-hidden border-0 p-6 text-white">
            <div className="animate-blob absolute -top-20 -right-20 size-64 rounded-full bg-white/10 blur-2xl" />
            <div className="relative flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-sm text-white/70">
                  Today · {fmtDate(today.date, 'EEEE, d MMM')}
                </p>
                <p className="font-display mt-2 text-5xl font-bold">{today.checkIn ?? '--:--'}</p>
                <p className="mt-1 text-sm text-white/80">
                  Checked in via {today.mode} · {att.geoFence.name}
                </p>
              </div>
              <div className="flex gap-3">
                <div className="glass rounded-2xl px-4 py-3">
                  <p className="text-xs text-white/70">Shift</p>
                  <p className="font-semibold">
                    {att.shift.start} – {att.shift.end}
                  </p>
                </div>
                <Button
                  className="text-primary h-auto rounded-2xl bg-white px-5 hover:bg-white/90"
                  onClick={() => toast.info('Check-out uses the mobile app (selfie + GPS)')}
                >
                  <LogIn /> Check out
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
        <Card className="p-5">
          <p className="text-sm font-medium">{fmtDate(prevMonth + '-01', 'MMMM')} summary</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ['Present', c('present') + c('wfh'), statusColors.present, UserCheck],
              ['Late', c('late'), statusColors.late, Timer],
              ['Leave', c('leave'), statusColors.leave, Palmtree],
              ['WFH', c('wfh'), statusColors.wfh, Home],
            ].map(([label, value, color, Icon]) => {
              const I = Icon as typeof Home
              return (
                <div key={label as string} className="bg-muted/60 rounded-xl p-3">
                  <I className="size-4" style={{ color: color as string }} />
                  <p className="font-display mt-2 text-2xl font-bold">{value as number}</p>
                  <p className="text-muted-foreground text-xs">{label as string}</p>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Working hours</CardTitle>
            <CardDescription>Last 10 working days</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hoursData} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  stroke="var(--muted-foreground)"
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  stroke="var(--muted-foreground)"
                  domain={[0, 10]}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--muted)' }} />
                <Bar dataKey="hours" fill="var(--accent)" radius={[8, 8, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Leave balance</CardTitle>
            <CardDescription>Available this year</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {leave?.balances.map((b) => {
              const t = leave.types.find((x) => x.code === b.type)!
              return (
                <div key={b.type}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="font-medium">{t.name}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {b.available}/{b.total}
                    </span>
                  </div>
                  <Progress value={(b.available / b.total) * 100} color={t.color} />
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <UpcomingHolidays />
        <Card>
          <CardHeader>
            <CardTitle>Recent days</CardTitle>
            <CardDescription>Your last punches</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {att.myRecords
              .slice(-6)
              .reverse()
              .map((r) => (
                <div key={r.date} className="hover:bg-muted flex items-center gap-3 rounded-xl p-2">
                  <span className="w-24 text-sm font-medium">{fmtDate(r.date, 'EEE, d MMM')}</span>
                  <span className="text-muted-foreground flex-1 text-sm tabular-nums">
                    {r.checkIn ? `${r.checkIn} → ${r.checkOut ?? '…'}` : (r.note ?? '—')}
                  </span>
                  <StatusBadge status={r.status} />
                </div>
              ))}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
