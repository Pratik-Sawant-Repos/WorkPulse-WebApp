import { Banknote, Download, FileText, Landmark, Receipt, Users } from 'lucide-react'
import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { toast } from 'sonner'
import {
  LoadingGrid,
  Page,
  PageHeader,
  StaggerGrid,
  StaggerItem,
  StatCard,
  Table,
  Td,
  Tr,
} from '@/components/common'
import { Avatar } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { usePayroll } from '@/hooks/queries'
import { compactMoney, fmtDate, fmtMonth, money } from '@/lib/utils'
import { useAuthStore, useRole } from '@/store/auth'
import { statusColors } from '@/theme/palette'
import type { Payslip } from '@/types'

function PayslipDialog({ slip, onClose }: { slip: Payslip | null; onClose: () => void }) {
  const user = useAuthStore((s) => s.user)
  return (
    <Dialog open={!!slip} onOpenChange={(o) => !o && onClose()}>
      {slip && (
        <DialogContent
          title={`Payslip · ${fmtMonth(slip.month)}`}
          description={`${user?.name} · Paid on ${fmtDate(slip.paidOn)}`}
          className="max-w-xl"
        >
          <div className="bg-brand-gradient rounded-2xl p-5 text-white">
            <p className="text-sm text-white/75">Net pay</p>
            <p className="font-display text-4xl font-bold">{money(slip.net)}</p>
            <p className="mt-2 text-xs text-white/70">
              {slip.presentDays}/{slip.workingDays} days present{' '}
              {slip.lopDays > 0 && `· ${slip.lopDays} LOP`}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['Earnings', slip.earnings, slip.gross, statusColors.present],
              ['Deductions', slip.deductions, slip.totalDeductions, statusColors.absent],
            ].map(([title, rows, total, color]) => (
              <div key={title as string} className="rounded-xl border p-4">
                <p className="mb-3 text-sm font-semibold" style={{ color: color as string }}>
                  {title as string}
                </p>
                {(rows as Payslip['earnings']).map((r) => (
                  <div key={r.label} className="flex justify-between py-1 text-sm">
                    <span className="text-muted-foreground">{r.label}</span>
                    <span className="tabular-nums">{money(r.amount)}</span>
                  </div>
                ))}
                <div className="mt-2 flex justify-between border-t pt-2 text-sm font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{money(total as number)}</span>
                </div>
              </div>
            ))}
          </div>
          <Button onClick={() => toast.success('Payslip PDF downloaded (demo)')}>
            <Download /> Download PDF
          </Button>
        </DialogContent>
      )}
    </Dialog>
  )
}

export function PayrollPage() {
  const { data, isLoading } = usePayroll()
  const role = useRole()
  const isAdmin = ['SUPER_ADMIN', 'ORG_ADMIN', 'HR'].includes(role)
  const [slip, setSlip] = useState<Payslip | null>(null)

  return (
    <Page>
      <PageHeader
        title="Payroll"
        subtitle={isAdmin ? 'Run payroll, view the register and payslips' : 'Your salary slips'}
        actions={
          isAdmin && (
            <Button onClick={() => toast.success('December payroll draft created (demo)')}>
              <Banknote /> Run payroll
            </Button>
          )
        }
      />
      {isLoading || !data ? (
        <LoadingGrid />
      ) : (
        <>
          {isAdmin && (
            <>
              <StaggerGrid className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: `Gross · ${fmtMonth(data.summary.month)}`,
                    value: compactMoney(data.summary.gross),
                    icon: Landmark,
                    color: 'var(--accent)',
                  },
                  {
                    label: 'Deductions',
                    value: compactMoney(data.summary.deductions),
                    icon: Receipt,
                    color: statusColors.absent,
                  },
                  {
                    label: 'Net payout',
                    value: compactMoney(data.summary.net),
                    icon: Banknote,
                    color: statusColors.present,
                  },
                  {
                    label: 'Employees paid',
                    value: data.summary.employees,
                    icon: Users,
                    color: statusColors.holiday,
                  },
                ].map((c) => (
                  <StaggerItem key={c.label}>
                    <StatCard {...c} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
              <div className="grid gap-4 xl:grid-cols-5">
                <Card className="xl:col-span-2">
                  <CardHeader>
                    <CardTitle>Payroll cost</CardTitle>
                    <CardDescription>Gross vs net, last 6 months</CardDescription>
                  </CardHeader>
                  <CardContent className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={data.monthlyCost.map((m) => ({
                          ...m,
                          label: fmtDate(m.month + '-01', 'MMM'),
                        }))}
                        margin={{ left: 0, right: 8, top: 8 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="var(--border)"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="label"
                          tickLine={false}
                          axisLine={false}
                          fontSize={12}
                          stroke="var(--muted-foreground)"
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          fontSize={11}
                          stroke="var(--muted-foreground)"
                          tickFormatter={(v) => `${v / 1e5}L`}
                        />
                        <Tooltip
                          formatter={(v) => money(Number(v))}
                          contentStyle={{
                            borderRadius: 12,
                            border: '1px solid var(--border)',
                            background: 'var(--card)',
                          }}
                          cursor={{ fill: 'var(--muted)' }}
                        />
                        <Bar
                          dataKey="gross"
                          fill="var(--primary)"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={22}
                        />
                        <Bar
                          dataKey="net"
                          fill="var(--accent)"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={22}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                <Card className="xl:col-span-3">
                  <CardHeader>
                    <CardTitle>Salary register</CardTitle>
                    <CardDescription>{fmtMonth(data.summary.month)}</CardDescription>
                  </CardHeader>
                  <Table head={['Employee', 'Gross', 'Deductions', 'Net', 'Status']}>
                    {data.register.map((r) => (
                      <Tr key={r.employeeId}>
                        <Td>
                          <div className="flex items-center gap-3">
                            <Avatar name={r.name} size="xs" />
                            <span className="font-medium">{r.name}</span>
                          </div>
                        </Td>
                        <Td className="tabular-nums">{money(r.gross)}</Td>
                        <Td className="text-danger tabular-nums">-{money(r.deductions)}</Td>
                        <Td className="font-semibold tabular-nums">{money(r.net)}</Td>
                        <Td>
                          <StatusBadge status="approved" />
                        </Td>
                      </Tr>
                    ))}
                  </Table>
                </Card>
              </div>
            </>
          )}
          <div>
            <h3 className="font-display mb-3 text-lg font-semibold">My payslips</h3>
            <StaggerGrid className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data.payslips.map((p, i) => (
                <StaggerItem key={p.id}>
                  <Card
                    onClick={() => setSlip(p)}
                    className="group hover:border-accent flex cursor-pointer items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <span
                      className={`grid size-12 place-items-center rounded-xl ${i === 0 ? 'bg-brand-gradient text-white' : 'bg-secondary text-primary'}`}
                    >
                      <FileText className="size-5" />
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold">{fmtMonth(p.month)}</p>
                      <p className="text-muted-foreground text-xs">
                        {p.presentDays}/{p.workingDays} days ·{' '}
                        {p.lopDays ? `${p.lopDays} LOP` : 'No LOP'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-lg font-bold tabular-nums">{money(p.net)}</p>
                      <p className="text-muted-foreground text-xs">net pay</p>
                    </div>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </>
      )}
      <PayslipDialog slip={slip} onClose={() => setSlip(null)} />
    </Page>
  )
}
