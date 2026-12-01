export type Role = 'SUPER_ADMIN' | 'ORG_ADMIN' | 'HR' | 'TEAM_LEAD' | 'EMPLOYEE'

export type AttendanceStatus =
  'present' | 'late' | 'absent' | 'leave' | 'halfDay' | 'holiday' | 'weekend' | 'wfh'

export type RequestStatus = 'pending' | 'approved' | 'rejected'

export interface Membership {
  id: string
  orgId: string
  orgName: string
  role: Role
  employeeId: string | null
}

export interface User {
  id: string
  name: string
  email: string
  title: string
  role: Role
  employeeId: string | null
  memberships: Membership[]
}

export interface Organization {
  id: string
  name: string
  shortName: string
  industry: string
  city: string
  employees: number
  plan: string
  status: string
}

export interface Employee {
  id: string
  code: string
  name: string
  email: string
  phone: string
  department: string
  designation: string
  role: Role
  managerId: string | null
  joinDate: string
  location: string
  shift: string
  status: string
  today: {
    status: AttendanceStatus
    checkIn: string | null
    checkOut: string | null
    mode: string | null
  }
}

export interface DayRecord {
  date: string
  status: AttendanceStatus
  checkIn?: string | null
  checkOut?: string | null
  hours?: number | null
  mode?: string
  note?: string
}

export interface AttendanceData {
  date: string
  summary: {
    total: number
    present: number
    late: number
    absent: number
    onLeave: number
    wfh: number
    avgCheckIn: string
    avgHours: number
  }
  weeklyTrend: { day: string; present: number; late: number; absent: number }[]
  departmentToday: { department: string; total: number; present: number }[]
  myRecords: DayRecord[]
  geoFence: { name: string; lat: number; lng: number; radiusMeters: number }
  shift: { name: string; start: string; end: string; graceMinutes: number }
}

export interface LeaveType {
  code: string
  name: string
  color: string
  total: number
}

export interface LeaveBalance {
  type: string
  total: number
  used: number
  pending: number
  available: number
}

export interface LeaveRequest {
  id: string
  employeeId: string
  employeeName: string
  department: string
  type: string
  from: string
  to: string
  days: number
  halfDay: boolean
  reason: string
  status: RequestStatus
  appliedOn: string
  approver: string | null
  remark: string | null
}

export interface LeaveData {
  types: LeaveType[]
  balances: LeaveBalance[]
  requests: LeaveRequest[]
}

export interface DwrItem {
  task: string
  quantity: number
  unit: string
  hours: number
}

export interface DwrEntry {
  id: string
  employeeId: string
  employeeName: string
  department: string
  date: string
  items: DwrItem[]
  totalHours: number
  status: 'submitted' | 'reviewed'
  reviewer: string | null
  comment: string | null
}

export interface Payslip {
  id: string
  employeeId: string
  month: string
  workingDays: number
  presentDays: number
  lopDays: number
  earnings: { label: string; amount: number }[]
  deductions: { label: string; amount: number }[]
  gross: number
  totalDeductions: number
  net: number
  paidOn: string
  status: string
}

export interface PayrollData {
  summary: {
    month: string
    employees: number
    gross: number
    deductions: number
    net: number
    status: string
  }
  monthlyCost: { month: string; net: number; gross: number }[]
  payslips: Payslip[]
  register: {
    employeeId: string
    name: string
    department: string
    gross: number
    deductions: number
    net: number
    status: string
  }[]
}

export interface Device {
  id: string
  name: string
  model: string
  serial: string
  location: string
  status: 'online' | 'offline'
  lastSync: string
  users: number
  punchesToday: number
}

export interface Holiday {
  date: string
  name: string
  type: 'national' | 'festival' | 'optional'
}

export interface AppNotification {
  id: string
  type: string
  title: string
  body: string
  time: string
  read: boolean
}

export interface ReportsData {
  monthlyAttendance: { month: string; rate: number; late: number; absent: number }[]
  leaveByType: { type: string; code: string; days: number; color: string }[]
  topLate: { employeeId: string; name: string; department: string; count: number }[]
  departmentRate: { department: string; rate: number }[]
  overtime: { week: string; hours: number }[]
}
