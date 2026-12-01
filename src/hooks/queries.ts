import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { hrms } from '@/services/hrms'
import type { DwrEntry, LeaveData } from '@/types'

export const qk = {
  employees: ['employees'],
  attendance: ['attendance'],
  leave: ['leave'],
  dwr: ['dwr'],
  payroll: ['payroll'],
  devices: ['devices'],
  holidays: ['holidays'],
  notifications: ['notifications'],
  organizations: ['organizations'],
  reports: ['reports'],
} as const

export const useEmployees = () => useQuery({ queryKey: qk.employees, queryFn: hrms.employees })
export const useAttendance = () => useQuery({ queryKey: qk.attendance, queryFn: hrms.attendance })
export const useLeave = () => useQuery({ queryKey: qk.leave, queryFn: hrms.leave })
export const useDwr = () => useQuery({ queryKey: qk.dwr, queryFn: hrms.dwr })
export const usePayroll = () => useQuery({ queryKey: qk.payroll, queryFn: hrms.payroll })
export const useDevices = () => useQuery({ queryKey: qk.devices, queryFn: hrms.devices })
export const useHolidays = () => useQuery({ queryKey: qk.holidays, queryFn: hrms.holidays })
export const useNotifications = () =>
  useQuery({ queryKey: qk.notifications, queryFn: hrms.notifications })
export const useOrganizations = () =>
  useQuery({ queryKey: qk.organizations, queryFn: hrms.organizations })
export const useReports = () => useQuery({ queryKey: qk.reports, queryFn: hrms.reports })

// Mutations update the cache locally so the UI reacts instantly in mock mode.
export function useApplyLeave() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: hrms.applyLeave,
    onSuccess: (req) =>
      qc.setQueryData<LeaveData>(qk.leave, (old) =>
        old ? { ...old, requests: [req, ...old.requests] } : old,
      ),
  })
}

export function useDecideLeave() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'approved' | 'rejected' }) =>
      hrms.decideLeave(id, status),
    onSuccess: (_, { id, status }) =>
      qc.setQueryData<LeaveData>(qk.leave, (old) =>
        old
          ? {
              ...old,
              requests: old.requests.map((r) =>
                r.id === id ? { ...r, status, approver: 'You' } : r,
              ),
            }
          : old,
      ),
  })
}

export function useSubmitDwr() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: hrms.submitDwr,
    onSuccess: (entry) => qc.setQueryData<DwrEntry[]>(qk.dwr, (old) => [entry, ...(old ?? [])]),
  })
}
