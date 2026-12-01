import { zodResolver } from '@hookform/resolvers/zod'
import { differenceInCalendarDays, parseISO } from 'date-fns'
import { Check, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import {
  LoadingGrid,
  Page,
  PageHeader,
  StaggerGrid,
  StaggerItem,
  Table,
  Td,
  Tr,
} from '@/components/common'
import { Avatar } from '@/components/ui/avatar'
import { Badge, StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { FieldError, Input, Label, Select, Textarea } from '@/components/ui/input'
import { Tabs, TabsList } from '@/components/ui/tabs'
import { useApplyLeave, useDecideLeave, useEmployees, useLeave } from '@/hooks/queries'
import { fmtDate } from '@/lib/utils'
import { useAuthStore, useRole } from '@/store/auth'

const schema = z
  .object({
    type: z.string().min(1, 'Choose a leave type'),
    from: z.string().min(1, 'Start date is required'),
    to: z.string().min(1, 'End date is required'),
    reason: z.string().trim().min(10, 'Please give a reason (min 10 characters)'),
  })
  .refine((v) => v.to >= v.from, { path: ['to'], message: 'End date must be after start date' })
type FormValues = z.infer<typeof schema>

function ApplyLeaveDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const { data } = useLeave()
  const { data: employees = [] } = useEmployees()
  const user = useAuthStore((s) => s.user)
  const apply = useApplyLeave()
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'CL', from: '', to: '', reason: '' },
  })
  const [from, to, type] = watch(['from', 'to', 'type'])
  const days =
    from && to && to >= from ? differenceInCalendarDays(parseISO(to), parseISO(from)) + 1 : 0
  const bal = data?.balances.find((b) => b.type === type)

  const onSubmit = (v: FormValues) => {
    const me = employees.find((e) => e.id === user?.employeeId)
    apply.mutate(
      {
        ...v,
        days,
        halfDay: false,
        employeeId: me?.id ?? 'me',
        employeeName: user?.name ?? 'Me',
        department: me?.department ?? '',
      },
      {
        onSuccess: () => {
          toast.success('Leave request sent to your Team Lead')
          reset()
          onOpenChange(false)
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Apply for leave"
        description="Your Team Lead will be notified for approval."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Leave type</Label>
            <Select {...register('type')}>
              {data?.types.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.name}
                </option>
              ))}
            </Select>
            {bal && (
              <p className="text-muted-foreground text-xs">
                {bal.available} of {bal.total} days available
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>From</Label>
              <Input type="date" {...register('from')} />
              <FieldError message={errors.from?.message} />
            </div>
            <div className="space-y-2">
              <Label>To</Label>
              <Input type="date" {...register('to')} />
              <FieldError message={errors.to?.message} />
            </div>
          </div>
          {days > 0 && (
            <div className="bg-secondary text-secondary-foreground rounded-xl px-4 py-3 text-sm">
              You are applying for <b>{days}</b> day{days > 1 && 's'}.
            </div>
          )}
          <div className="space-y-2">
            <Label>Reason (required)</Label>
            <Textarea placeholder="e.g. Family function in hometown" {...register('reason')} />
            <FieldError message={errors.reason?.message} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={apply.isPending}>
              Submit request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function LeavePage() {
  const { data, isLoading } = useLeave()
  const decide = useDecideLeave()
  const role = useRole()
  const user = useAuthStore((s) => s.user)
  const isManager = role !== 'EMPLOYEE'
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('all')

  const mine =
    data?.requests.filter((r) => r.employeeId === user?.employeeId || r.employeeId === 'me') ?? []
  const base = isManager ? (data?.requests ?? []) : mine
  const list = tab === 'all' ? base : base.filter((r) => r.status === tab)
  const typeOf = (code: string) => data?.types.find((t) => t.code === code)

  return (
    <Page>
      <PageHeader
        title="Leave"
        subtitle={isManager ? 'Balances, requests and approvals' : 'Your balance and leave history'}
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus /> Apply leave
          </Button>
        }
      />
      {isLoading || !data ? (
        <LoadingGrid />
      ) : (
        <>
          <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {data.balances.map((b) => {
              const t = typeOf(b.type)!
              const pct = (b.available / b.total) * 100
              return (
                <StaggerItem key={b.type}>
                  <Card className="relative overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="flex items-center justify-between">
                      <Badge color={t.color}>{t.code}</Badge>
                      <svg viewBox="0 0 36 36" className="size-12 -rotate-90">
                        <circle
                          cx="18"
                          cy="18"
                          r="15"
                          fill="none"
                          stroke="var(--muted)"
                          strokeWidth="4"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="15"
                          fill="none"
                          stroke={t.color}
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray={`${(pct / 100) * 94.2} 94.2`}
                          className="transition-all duration-700"
                        />
                      </svg>
                    </div>
                    <p className="font-display mt-3 text-3xl font-bold">
                      {b.available}
                      <span className="text-muted-foreground text-base font-medium">
                        /{b.total}
                      </span>
                    </p>
                    <p className="text-muted-foreground text-sm">{t.name}</p>
                    <p className="text-muted-foreground mt-2 text-xs">
                      {b.used} used · {b.pending} pending
                    </p>
                  </Card>
                </StaggerItem>
              )
            })}
          </StaggerGrid>

          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
              <h3 className="font-semibold">{isManager ? 'All requests' : 'My requests'}</h3>
              <Tabs value={tab} onValueChange={setTab}>
                <TabsList
                  layoutId="leave-tabs"
                  value={tab}
                  items={['all', 'pending', 'approved', 'rejected'].map((s) => ({
                    value: s,
                    label: s[0].toUpperCase() + s.slice(1),
                    count: s === 'all' ? base.length : base.filter((r) => r.status === s).length,
                  }))}
                />
              </Tabs>
            </div>
            <Table
              head={[
                'Employee',
                'Type',
                'Dates',
                'Days',
                'Reason',
                'Status',
                isManager ? 'Action' : 'Approver',
              ]}
            >
              {list.map((r) => {
                const t = typeOf(r.type)
                return (
                  <Tr key={r.id + tab}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Avatar name={r.employeeName} />
                        <div>
                          <p className="font-medium">{r.employeeName}</p>
                          <p className="text-muted-foreground text-xs">
                            Applied {fmtDate(r.appliedOn, 'd MMM')}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <Badge color={t?.color}>{t?.name ?? r.type}</Badge>
                    </Td>
                    <Td className="tabular-nums">
                      {fmtDate(r.from, 'd MMM')} – {fmtDate(r.to, 'd MMM')}
                    </Td>
                    <Td className="tabular-nums">{r.days}</Td>
                    <Td className="text-muted-foreground max-w-56 truncate">{r.reason}</Td>
                    <Td>
                      <StatusBadge status={r.status} />
                    </Td>
                    <Td>
                      {isManager && r.status === 'pending' ? (
                        <div className="flex gap-1.5">
                          <Button
                            size="icon"
                            className="bg-success hover:bg-success/90 size-8"
                            aria-label="Approve"
                            onClick={() =>
                              decide.mutate(
                                { id: r.id, status: 'approved' },
                                {
                                  onSuccess: () =>
                                    toast.success(`Approved ${r.employeeName}'s leave`),
                                },
                              )
                            }
                          >
                            <Check />
                          </Button>
                          <Button
                            size="icon"
                            variant="outline"
                            className="size-8"
                            aria-label="Reject"
                            onClick={() =>
                              decide.mutate(
                                { id: r.id, status: 'rejected' },
                                { onSuccess: () => toast(`Rejected ${r.employeeName}'s leave`) },
                              )
                            }
                          >
                            <X />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">{r.approver ?? '—'}</span>
                      )}
                    </Td>
                  </Tr>
                )
              })}
            </Table>
            {list.length === 0 && (
              <p className="text-muted-foreground py-12 text-center text-sm">No requests here.</p>
            )}
          </Card>
        </>
      )}
      <ApplyLeaveDialog open={open} onOpenChange={setOpen} />
    </Page>
  )
}
