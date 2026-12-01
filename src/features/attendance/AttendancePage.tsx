import { eachDayOfInterval, endOfMonth, format, getDay, parseISO, startOfMonth } from 'date-fns'
import { ChevronLeft, ChevronRight, Download, Search } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { LoadingGrid, Page, PageHeader, Table, Td, Tr } from '@/components/common'
import { Avatar } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList } from '@/components/ui/tabs'
import { useAttendance, useEmployees } from '@/hooks/queries'
import { cn, titleCase } from '@/lib/utils'
import { useRole } from '@/store/auth'
import { statusColors } from '@/theme/palette'
import type { AttendanceStatus, DayRecord } from '@/types'

export function AttendancePage() {
  const role = useRole()
  const isManager = role !== 'EMPLOYEE'
  const [tab, setTab] = useState(isManager ? 'today' : 'calendar')
  const { isLoading } = useAttendance()

  return (
    <Page>
      <PageHeader
        title="Attendance"
        subtitle="Biometric and mobile punches, processed into daily attendance"
        actions={
          <Button
            variant="outline"
            onClick={() => toast.success('Attendance exported to Excel (demo)')}
          >
            <Download /> Export
          </Button>
        }
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList
          layoutId="att-tabs"
          value={tab}
          items={[
            ...(isManager ? [{ value: 'today', label: "Today's board" }] : []),
            { value: 'calendar', label: 'My calendar' },
            { value: 'log', label: 'My punch log' },
          ]}
        />
        {isLoading ? (
          <div className="mt-6">
            <LoadingGrid />
          </div>
        ) : (
          <>
            {isManager && (
              <TabsContent value="today" className="mt-6">
                <TodayBoard />
              </TabsContent>
            )}
            <TabsContent value="calendar" className="mt-6">
              <MyCalendar />
            </TabsContent>
            <TabsContent value="log" className="mt-6">
              <PunchLog />
            </TabsContent>
          </>
        )}
      </Tabs>
    </Page>
  )
}

const filters: ('all' | AttendanceStatus)[] = ['all', 'present', 'late', 'wfh', 'leave', 'absent']

function TodayBoard() {
  const { data: employees = [] } = useEmployees()
  const [filter, setFilter] = useState<(typeof filters)[number]>('all')
  const [q, setQ] = useState('')
  const list = employees.filter(
    (e) =>
      (filter === 'all' || e.today.status === filter) &&
      e.name.toLowerCase().includes(q.toLowerCase()),
  )
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 border-b p-4">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const count =
              f === 'all' ? employees.length : employees.filter((e) => e.today.status === f).length
            const color = f === 'all' ? undefined : statusColors[f]
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                  filter === f
                    ? 'bg-primary text-primary-foreground border-transparent shadow'
                    : 'hover:bg-muted',
                )}
              >
                {color && <span className="size-2 rounded-full" style={{ background: color }} />}
                {f === 'wfh' ? 'WFH' : titleCase(f)}
                <span className="opacity-70">{count}</span>
              </button>
            )
          })}
        </div>
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search employee"
            className="bg-muted focus:ring-ring/30 h-9 w-full rounded-lg pr-3 pl-9 text-sm outline-none focus:ring-2"
          />
        </div>
      </div>
      <Table head={['Employee', 'Department', 'Status', 'Check in', 'Source', 'Location']}>
        {list.map((e) => (
          <Tr key={e.id + filter}>
            <Td>
              <div className="flex items-center gap-3">
                <Avatar name={e.name} />
                <div>
                  <p className="font-medium">{e.name}</p>
                  <p className="text-muted-foreground text-xs">{e.code}</p>
                </div>
              </div>
            </Td>
            <Td className="text-muted-foreground">{e.department}</Td>
            <Td>
              <StatusBadge status={e.today.status} />
            </Td>
            <Td className="font-medium tabular-nums">{e.today.checkIn ?? '—'}</Td>
            <Td className="text-muted-foreground">{e.today.mode ?? '—'}</Td>
            <Td className="text-muted-foreground">{e.location}</Td>
          </Tr>
        ))}
      </Table>
    </Card>
  )
}

function useMonths(records: DayRecord[]) {
  return useMemo(() => [...new Set(records.map((r) => r.date.slice(0, 7)))], [records])
}

function MyCalendar() {
  const { data } = useAttendance()
  const records = data?.myRecords ?? []
  const months = useMonths(records)
  const [idx, setIdx] = useState(Math.max(0, months.length - 2)) // last full month
  const month = months[idx] ?? format(new Date(), 'yyyy-MM')
  const start = startOfMonth(parseISO(month + '-01'))
  const days = eachDayOfInterval({ start, end: endOfMonth(start) })
  const byDate = new Map(records.map((r) => [r.date, r]))
  const monthRecs = records.filter((r) => r.date.startsWith(month))
  const counts = (Object.keys(statusColors) as AttendanceStatus[])
    .filter((k) =>
      ['present', 'late', 'wfh', 'halfDay', 'leave', 'absent', 'holiday', 'weekend'].includes(k),
    )
    .map((k) => ({ k, n: monthRecs.filter((r) => r.status === k).length }))
  const hours = monthRecs.reduce((s, r) => s + (r.hours ?? 0), 0)
  const offset = (getDay(start) + 6) % 7 // Monday first

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-lg">{format(start, 'MMMM yyyy')}</CardTitle>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="icon"
              disabled={idx === 0}
              onClick={() => setIdx(idx - 1)}
              aria-label="Previous month"
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              disabled={idx >= months.length - 1}
              onClick={() => setIdx(idx + 1)}
              aria-label="Next month"
            >
              <ChevronRight />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground grid grid-cols-7 gap-1.5 text-center text-xs font-medium sm:gap-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={month}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="mt-1 grid grid-cols-7 gap-1.5 sm:gap-2"
            >
              {Array.from({ length: offset }).map((_, i) => (
                <div key={'e' + i} />
              ))}
              {days.map((d) => {
                const key = format(d, 'yyyy-MM-dd')
                const r = byDate.get(key)
                const color = r ? statusColors[r.status] : undefined
                return (
                  <div
                    key={key}
                    title={
                      r
                        ? `${titleCase(r.status)}${r.checkIn ? ` · ${r.checkIn}–${r.checkOut ?? '…'}` : ''}${r.note ? ` · ${r.note}` : ''}`
                        : ''
                    }
                    className="group flex aspect-square flex-col rounded-xl border p-1.5 transition hover:-translate-y-0.5 hover:shadow-md sm:p-2"
                    style={
                      color
                        ? {
                            backgroundColor: `color-mix(in oklab, ${color} 11%, var(--card))`,
                            borderColor: `color-mix(in oklab, ${color} 30%, transparent)`,
                          }
                        : undefined
                    }
                  >
                    <span className="text-xs font-semibold sm:text-sm">{format(d, 'd')}</span>
                    {r && (
                      <span
                        className="mt-auto hidden truncate text-[10px] font-medium sm:block"
                        style={{ color }}
                      >
                        {r.checkIn ?? (r.status === 'wfh' ? 'WFH' : titleCase(r.status))}
                      </span>
                    )}
                    {r && (
                      <span
                        className="mt-auto size-1.5 rounded-full sm:hidden"
                        style={{ background: color }}
                      />
                    )}
                  </div>
                )
              })}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Month summary</CardTitle>
          <CardDescription>{hours.toFixed(1)} hours worked</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {counts.map(({ k, n }) => (
            <div key={k} className="hover:bg-muted flex items-center gap-3 rounded-lg px-2 py-1.5">
              <span className="size-3 rounded" style={{ background: statusColors[k] }} />
              <span className="flex-1 text-sm">
                {k === 'wfh' ? 'Work from home' : titleCase(k)}
              </span>
              <span className="font-display font-bold tabular-nums">{n}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function PunchLog() {
  const { data } = useAttendance()
  const recs = [...(data?.myRecords ?? [])].reverse().filter((r) => r.status !== 'weekend')
  return (
    <Card>
      <Table head={['Date', 'Status', 'Check in', 'Check out', 'Hours', 'Source']}>
        {recs.slice(0, 30).map((r) => (
          <Tr key={r.date}>
            <Td className="font-medium">{format(parseISO(r.date), 'EEE, d MMM yyyy')}</Td>
            <Td>
              <StatusBadge status={r.status} />
            </Td>
            <Td className="tabular-nums">{r.checkIn ?? '—'}</Td>
            <Td className="tabular-nums">{r.checkOut ?? '—'}</Td>
            <Td className="tabular-nums">{r.hours ? `${r.hours}h` : '—'}</Td>
            <Td className="text-muted-foreground">{r.mode ?? r.note ?? '—'}</Td>
          </Tr>
        ))}
      </Table>
    </Card>
  )
}
