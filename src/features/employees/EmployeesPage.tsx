import { LayoutGrid, List, Mail, MapPin, Phone, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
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
import { Select } from '@/components/ui/input'
import { useEmployees } from '@/hooks/queries'
import { cn, fmtDate } from '@/lib/utils'
import { roleLabel } from '@/store/auth'
import type { Employee } from '@/types'

function EmployeeDrawer({
  emp,
  all,
  onClose,
}: {
  emp: Employee | null
  all: Employee[]
  onClose: () => void
}) {
  const manager = all.find((e) => e.id === emp?.managerId)
  return (
    <Dialog open={!!emp} onOpenChange={(o) => !o && onClose()}>
      {emp && (
        <DialogContent title="Employee profile" side="right">
          <div className="bg-brand-gradient -mx-6 -mt-4 px-6 pt-8 pb-16" />
          <div className="-mt-14 flex flex-col items-center text-center">
            <Avatar name={emp.name} size="xl" ring />
            <h3 className="mt-3 text-xl font-bold">{emp.name}</h3>
            <p className="text-muted-foreground text-sm">{emp.designation}</p>
            <div className="mt-3 flex gap-2">
              <Badge>{emp.code}</Badge>
              <StatusBadge status={emp.today.status} />
            </div>
          </div>
          <div className="space-y-2 rounded-xl border p-4 text-sm">
            {[
              [Mail, emp.email],
              [Phone, emp.phone],
              [MapPin, emp.location],
            ].map(([Icon, v], i) => {
              const I = Icon as typeof Mail
              return (
                <p key={i} className="flex items-center gap-3">
                  <I className="text-muted-foreground size-4" /> {v as string}
                </p>
              )
            })}
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {[
              ['Department', emp.department],
              ['Role', roleLabel[emp.role]],
              ['Reports to', manager?.name ?? '—'],
              ['Joined', fmtDate(emp.joinDate)],
              ['Shift', emp.shift],
              ["Today's check-in", emp.today.checkIn ?? '—'],
            ].map(([k, v]) => (
              <div key={k} className="bg-muted/60 rounded-xl p-3">
                <dt className="text-muted-foreground text-xs">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </DialogContent>
      )}
    </Dialog>
  )
}

export function EmployeesPage() {
  const { data = [], isLoading } = useEmployees()
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('all')
  const [selected, setSelected] = useState<Employee | null>(null)
  const depts = [...new Set(data.map((e) => e.department))]
  const list = data.filter(
    (e) =>
      (dept === 'all' || e.department === dept) &&
      (e.name + e.code + e.designation).toLowerCase().includes(q.toLowerCase()),
  )

  return (
    <Page>
      <PageHeader
        title="Employees"
        subtitle={`${data.length} people across ${depts.length} departments`}
        actions={
          <Button onClick={() => toast.info('Add employee form comes with the API')}>
            <Plus /> Add employee
          </Button>
        }
      />
      <Card className="flex flex-wrap items-center gap-3 p-3">
        <div className="relative min-w-56 flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, code or designation"
            className="bg-muted focus:ring-ring/30 h-10 w-full rounded-lg pr-3 pl-9 text-sm outline-none focus:ring-2"
          />
        </div>
        <Select value={dept} onChange={(e) => setDept(e.target.value)} className="w-44">
          <option value="all">All departments</option>
          {depts.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </Select>
        <div className="bg-muted flex rounded-lg p-1">
          {(['grid', 'list'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-label={`${v} view`}
              className={cn(
                'rounded-md p-1.5 transition',
                view === v ? 'bg-card shadow-sm' : 'text-muted-foreground',
              )}
            >
              {v === 'grid' ? <LayoutGrid className="size-4" /> : <List className="size-4" />}
            </button>
          ))}
        </div>
      </Card>

      {isLoading ? (
        <LoadingGrid />
      ) : view === 'grid' ? (
        <StaggerGrid
          key={dept + q}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {list.map((e) => (
            <StaggerItem key={e.id}>
              <Card
                onClick={() => setSelected(e)}
                className="group cursor-pointer overflow-hidden text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="bg-brand-gradient h-16 opacity-90 transition-opacity group-hover:opacity-100" />
                <div className="-mt-9 px-5 pb-5">
                  <Avatar
                    name={e.name}
                    size="lg"
                    ring
                    status={
                      ['present', 'late', 'wfh'].includes(e.today.status) ? 'online' : 'offline'
                    }
                  />
                  <p className="mt-2 font-semibold">{e.name}</p>
                  <p className="text-muted-foreground truncate text-sm">{e.designation}</p>
                  <div className="mt-3 flex justify-center gap-2">
                    <Badge>{e.department}</Badge>
                    <StatusBadge status={e.today.status} />
                  </div>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGrid>
      ) : (
        <Card>
          <Table head={['Employee', 'Code', 'Department', 'Role', 'Location', 'Joined', 'Today']}>
            {list.map((e) => (
              <Tr key={e.id + dept + q} onClick={() => setSelected(e)}>
                <Td>
                  <div className="flex items-center gap-3">
                    <Avatar name={e.name} />
                    <div>
                      <p className="font-medium">{e.name}</p>
                      <p className="text-muted-foreground text-xs">{e.designation}</p>
                    </div>
                  </div>
                </Td>
                <Td className="text-muted-foreground">{e.code}</Td>
                <Td>{e.department}</Td>
                <Td>{roleLabel[e.role]}</Td>
                <Td className="text-muted-foreground">{e.location}</Td>
                <Td className="text-muted-foreground">{fmtDate(e.joinDate, 'MMM yyyy')}</Td>
                <Td>
                  <StatusBadge status={e.today.status} />
                </Td>
              </Tr>
            ))}
          </Table>
        </Card>
      )}
      <EmployeeDrawer emp={selected} all={data} onClose={() => setSelected(null)} />
    </Page>
  )
}
