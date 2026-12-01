import { ClipboardList, Clock, MessageSquareText, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  EmptyState,
  LoadingGrid,
  Page,
  PageHeader,
  StaggerGrid,
  StaggerItem,
} from '@/components/common'
import { Avatar } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/input'
import { Tabs, TabsList } from '@/components/ui/tabs'
import { useDwr, useEmployees, useSubmitDwr } from '@/hooks/queries'
import { fmtDate } from '@/lib/utils'
import { useAuthStore, useRole } from '@/store/auth'
import type { DwrItem } from '@/types'

function SubmitDwrDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const user = useAuthStore((s) => s.user)
  const { data: employees = [] } = useEmployees()
  const submit = useSubmitDwr()
  const { register, control, handleSubmit, reset, watch } = useForm<{ items: DwrItem[] }>({
    defaultValues: { items: [{ task: '', quantity: 1, unit: 'tasks', hours: 1 }] },
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const total = watch('items').reduce((s, i) => s + Number(i.hours || 0), 0)

  const onSubmit = ({ items }: { items: DwrItem[] }) => {
    const clean = items
      .filter((i) => i.task.trim())
      .map((i) => ({ ...i, quantity: Number(i.quantity), hours: Number(i.hours) }))
    if (!clean.length) return toast.error('Add at least one task')
    const me = employees.find((e) => e.id === user?.employeeId)
    submit.mutate(
      {
        employeeId: me?.id ?? 'me',
        employeeName: user?.name ?? 'Me',
        department: me?.department ?? '',
        date: new Date().toISOString().slice(0, 10),
        items: clean,
        totalHours: clean.reduce((s, i) => s + i.hours, 0),
      },
      {
        onSuccess: () => {
          toast.success("Today's work report submitted")
          reset()
          onOpenChange(false)
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Daily work report"
        description="What did you complete today and how long did it take?"
        className="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="text-muted-foreground hidden grid-cols-[1fr_80px_100px_70px_36px] gap-2 text-xs font-medium sm:grid">
            <Label>Task</Label>
            <Label>Qty</Label>
            <Label>Unit</Label>
            <Label>Hours</Label>
          </div>
          {fields.map((f, i) => (
            <div key={f.id} className="grid grid-cols-[1fr_80px_100px_70px_36px] gap-2">
              <Input placeholder="e.g. Bug fixes" {...register(`items.${i}.task`)} />
              <Input type="number" min={0} {...register(`items.${i}.quantity`)} />
              <Input placeholder="tickets" {...register(`items.${i}.unit`)} />
              <Input type="number" min={0} step={0.5} {...register(`items.${i}.hours`)} />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(i)}
                disabled={fields.length === 1}
                aria-label="Remove row"
              >
                <Trash2 />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ task: '', quantity: 1, unit: 'tasks', hours: 1 })}
          >
            <Plus /> Add task
          </Button>
          <div className="flex items-center justify-between border-t pt-4">
            <span className="text-muted-foreground text-sm">
              Total <b className="text-foreground">{total}h</b>
            </span>
            <Button type="submit" disabled={submit.isPending}>
              Submit report
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function DwrPage() {
  const { data = [], isLoading } = useDwr()
  const role = useRole()
  const user = useAuthStore((s) => s.user)
  const [tab, setTab] = useState(role === 'EMPLOYEE' ? 'mine' : 'team')
  const [open, setOpen] = useState(false)
  const list =
    tab === 'mine'
      ? data.filter((d) => d.employeeId === user?.employeeId || d.employeeId === 'me')
      : data

  return (
    <Page>
      <PageHeader
        title="Daily Work Reports"
        subtitle="What got done, how much and how long — reviewed by Team Leads"
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus /> Submit today's report
          </Button>
        }
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList
          layoutId="dwr-tabs"
          value={tab}
          items={[
            { value: 'mine', label: 'My reports' },
            ...(role !== 'EMPLOYEE' ? [{ value: 'team', label: 'Team reports' }] : []),
          ]}
        />
      </Tabs>
      {isLoading ? (
        <LoadingGrid />
      ) : list.length === 0 ? (
        <Card>
          <EmptyState
            icon={ClipboardList}
            title="No reports yet"
            text="Submit your first daily work report."
          />
        </Card>
      ) : (
        <StaggerGrid key={tab} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((d) => (
            <StaggerItem key={d.id}>
              <Card className="flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                <div className="flex items-center gap-3">
                  <Avatar name={d.employeeName} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{d.employeeName}</p>
                    <p className="text-muted-foreground text-xs">
                      {fmtDate(d.date, 'EEE, d MMM')} · {d.department}
                    </p>
                  </div>
                  <StatusBadge status={d.status === 'reviewed' ? 'approved' : 'pending'} />
                </div>
                <ul className="mt-4 flex-1 space-y-2">
                  {d.items.map((it, i) => (
                    <li
                      key={i}
                      className="bg-muted/60 flex items-center gap-3 rounded-lg px-3 py-2 text-sm"
                    >
                      <span className="flex-1 truncate">{it.task}</span>
                      <span className="font-semibold tabular-nums">
                        {it.quantity}{' '}
                        <span className="text-muted-foreground font-normal">{it.unit}</span>
                      </span>
                      <span className="text-muted-foreground w-10 text-right text-xs">
                        {it.hours}h
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center justify-between border-t pt-3 text-sm">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <Clock className="size-4" /> {d.totalHours}h total
                  </span>
                  {d.comment && (
                    <span
                      className="text-muted-foreground flex max-w-[60%] items-center gap-1.5 truncate text-xs"
                      title={`${d.reviewer}: ${d.comment}`}
                    >
                      <MessageSquareText className="size-3.5 shrink-0" /> {d.comment}
                    </span>
                  )}
                </div>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}
      <SubmitDwrDialog open={open} onOpenChange={setOpen} />
    </Page>
  )
}
