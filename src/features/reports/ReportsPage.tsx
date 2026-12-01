import { FileSpreadsheet, FileText } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { LoadingGrid, Page, PageHeader } from '@/components/common'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useReports } from '@/hooks/queries'
import { statusColors } from '@/theme/palette'

const tip = {
  borderRadius: 12,
  border: '1px solid var(--border)',
  background: 'var(--card)',
  color: 'var(--foreground)',
}
const axis = { tickLine: false, axisLine: false, fontSize: 12, stroke: 'var(--muted-foreground)' }

export function ReportsPage() {
  const { data, isLoading } = useReports()
  return (
    <Page>
      <PageHeader
        title="Reports & analytics"
        subtitle="Attendance, leave and late-coming trends"
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success('Excel export ready (demo)')}>
              <FileSpreadsheet /> Excel
            </Button>
            <Button variant="outline" onClick={() => toast.success('PDF export ready (demo)')}>
              <FileText /> PDF
            </Button>
          </>
        }
      />
      {isLoading || !data ? (
        <LoadingGrid />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Attendance rate</CardTitle>
              <CardDescription>Monthly organization-wide %</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer>
                <LineChart data={data.monthlyAttendance} margin={{ left: -20, right: 12, top: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" {...axis} />
                  <YAxis domain={[80, 100]} {...axis} />
                  <Tooltip contentStyle={tip} />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="var(--accent)"
                    strokeWidth={3}
                    dot={{ r: 4, fill: 'var(--card)', strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Leave by type</CardTitle>
              <CardDescription>Days taken this year</CardDescription>
            </CardHeader>
            <CardContent className="flex h-72 items-center gap-4">
              <ResponsiveContainer width="55%">
                <PieChart>
                  <Pie
                    data={data.leaveByType}
                    dataKey="days"
                    nameKey="type"
                    innerRadius="58%"
                    outerRadius="90%"
                    paddingAngle={3}
                    cornerRadius={6}
                  >
                    {data.leaveByType.map((l) => (
                      <Cell key={l.code} fill={l.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tip} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="flex-1 space-y-2.5">
                {data.leaveByType.map((l) => (
                  <li key={l.code} className="flex items-center gap-2 text-sm">
                    <span className="size-2.5 rounded-full" style={{ background: l.color }} />
                    <span className="flex-1">{l.type}</span>
                    <span className="font-semibold tabular-nums">{l.days}d</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Late arrivals & absences</CardTitle>
              <CardDescription>Count per month</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer>
                <BarChart data={data.monthlyAttendance} margin={{ left: -20, right: 12, top: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" {...axis} />
                  <YAxis {...axis} />
                  <Tooltip contentStyle={tip} cursor={{ fill: 'var(--muted)' }} />
                  <Bar dataKey="late" stackId="a" fill={statusColors.late} maxBarSize={34} />
                  <Bar
                    dataKey="absent"
                    stackId="a"
                    fill={statusColors.absent}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={34}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Department attendance</CardTitle>
              <CardDescription>Average % this month</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer>
                <RadialBarChart
                  data={data.departmentRate.map((d, i) => ({
                    ...d,
                    fill: `color-mix(in oklab, var(--accent) ${100 - i * 12}%, var(--primary))`,
                  }))}
                  innerRadius="20%"
                  outerRadius="100%"
                  startAngle={90}
                  endAngle={-270}
                  barSize={12}
                >
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar
                    dataKey="rate"
                    background={{ fill: 'var(--muted)' }}
                    cornerRadius={8}
                  />
                  <Tooltip
                    contentStyle={tip}
                    formatter={(v, _n, p) => [
                      `${v}%`,
                      (p.payload as { department: string }).department,
                    ]}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Most late arrivals</CardTitle>
              <CardDescription>This month</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {data.topLate.map((p, i) => (
                <div
                  key={p.employeeId}
                  className="flex items-center gap-3 rounded-xl border p-3 transition hover:shadow-md"
                >
                  <span className="font-display text-muted-foreground text-lg font-bold">
                    #{i + 1}
                  </span>
                  <Avatar name={p.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-muted-foreground text-xs">{p.count} late days</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </Page>
  )
}
