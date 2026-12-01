import type { ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AttendancePage } from '@/features/attendance/AttendancePage'
import { LoginPage } from '@/features/auth/LoginPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { DevicesPage } from '@/features/devices/DevicesPage'
import { DwrPage } from '@/features/dwr/DwrPage'
import { EmployeesPage } from '@/features/employees/EmployeesPage'
import { HolidaysPage } from '@/features/holidays/HolidaysPage'
import { LeavePage } from '@/features/leave/LeavePage'
import { NotificationsPage } from '@/features/notifications/NotificationsPage'
import { OrganizationsPage } from '@/features/organizations/OrganizationsPage'
import { PayrollPage } from '@/features/payroll/PayrollPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { ReportsPage } from '@/features/reports/ReportsPage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { useAuthStore } from '@/store/auth'

function RequireAuth({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token)
  return token ? children : <Navigate to="/login" replace />
}

function GuestOnly({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token)
  return token ? <Navigate to="/" replace /> : children
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <GuestOnly>
        <LoginPage />
      </GuestOnly>
    ),
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'attendance', element: <AttendancePage /> },
      { path: 'leave', element: <LeavePage /> },
      { path: 'dwr', element: <DwrPage /> },
      { path: 'employees', element: <EmployeesPage /> },
      { path: 'payroll', element: <PayrollPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'devices', element: <DevicesPage /> },
      { path: 'holidays', element: <HolidaysPage /> },
      { path: 'organizations', element: <OrganizationsPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
