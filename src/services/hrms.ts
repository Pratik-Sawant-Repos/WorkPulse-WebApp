/**
 * Data access layer. Every screen gets data only through these functions.
 * Mock mode (VITE_USE_MOCK=true) reads ../../shared/mock-data/*.json;
 * switch it off and the same functions call the NestJS API instead.
 */
import attendanceJson from '@shared/mock-data/attendance.json'
import authJson from '@shared/mock-data/auth.json'
import devicesJson from '@shared/mock-data/devices.json'
import dwrJson from '@shared/mock-data/dwr.json'
import employeesJson from '@shared/mock-data/employees.json'
import holidaysJson from '@shared/mock-data/holidays.json'
import leaveJson from '@shared/mock-data/leave.json'
import notificationsJson from '@shared/mock-data/notifications.json'
import organizationsJson from '@shared/mock-data/organizations.json'
import payrollJson from '@shared/mock-data/payroll.json'
import reportsJson from '@shared/mock-data/reports.json'
import { env } from '@/config/env'
import { api } from '@/lib/api'
import type {
  AppNotification,
  AttendanceData,
  Device,
  DwrEntry,
  Employee,
  Holiday,
  LeaveData,
  LeaveRequest,
  Organization,
  PayrollData,
  ReportsData,
  User,
} from '@/types'

const clone = <T>(v: unknown) => structuredClone(v) as T
const mock = <T>(data: unknown) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(clone<T>(data)), env.mockDelayMs))
const get = <T>(url: string, fallback: unknown) =>
  env.useMock ? mock<T>(fallback) : api.get<T>(url).then((r) => r.data)

export const MOCK_PASSWORD = 'demo123'
export const demoUsers = authJson.demoUsers as User[]

export const hrms = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    if (!env.useMock) return (await api.post('/auth/login', { email, password })).data
    await mock(null)
    const user = demoUsers.find((u) => u.email.toLowerCase() === email.toLowerCase())
    if (!user || password !== MOCK_PASSWORD) throw new Error('Invalid email or password')
    return { token: `mock-${user.id}`, user: clone<User>(user) }
  },

  employees: () => get<Employee[]>('/employees', employeesJson),
  attendance: () => get<AttendanceData>('/attendance/overview', attendanceJson),
  leave: () => get<LeaveData>('/leave', leaveJson),
  dwr: () => get<DwrEntry[]>('/dwr', dwrJson),
  payroll: () => get<PayrollData>('/payroll', payrollJson),
  devices: () => get<Device[]>('/devices', devicesJson),
  holidays: () => get<Holiday[]>('/holidays', holidaysJson),
  notifications: () => get<AppNotification[]>('/notifications', notificationsJson),
  organizations: () => get<Organization[]>('/platform/organizations', organizationsJson),
  reports: () => get<ReportsData>('/reports/overview', reportsJson),

  async applyLeave(
    input: Omit<LeaveRequest, 'id' | 'status' | 'appliedOn' | 'approver' | 'remark'>,
  ) {
    if (!env.useMock) return (await api.post<LeaveRequest>('/leave/requests', input)).data
    return mock<LeaveRequest>({
      ...input,
      id: 'lr' + Date.now(),
      status: 'pending',
      appliedOn: new Date().toISOString().slice(0, 10),
      approver: null,
      remark: null,
    })
  },

  async decideLeave(id: string, status: 'approved' | 'rejected') {
    if (!env.useMock)
      return (
        await api.post(`/leave/requests/${id}/${status === 'approved' ? 'approve' : 'reject'}`)
      ).data
    return mock<{ id: string; status: string }>({ id, status })
  },

  async submitDwr(entry: Omit<DwrEntry, 'id' | 'status' | 'reviewer' | 'comment'>) {
    if (!env.useMock) return (await api.post<DwrEntry>('/dwr', entry)).data
    return mock<DwrEntry>({
      ...entry,
      id: 'dwr' + Date.now(),
      status: 'submitted',
      reviewer: null,
      comment: null,
    })
  },
}
