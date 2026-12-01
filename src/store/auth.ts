import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Membership, Role, User } from '@/types'

interface AuthState {
  token: string | null
  user: User | null
  activeMembership: Membership | null
  login: (token: string, user: User, membership?: Membership) => void
  switchOrg: (m: Membership) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      activeMembership: null,
      login: (token, user, membership) =>
        set({ token, user, activeMembership: membership ?? user.memberships[0] ?? null }),
      switchOrg: (m) => set({ activeMembership: m }),
      logout: () => set({ token: null, user: null, activeMembership: null }),
    }),
    { name: 'workpulse-auth-v2' },
  ),
)

export const useRole = (): Role => useAuthStore((s) => s.activeMembership?.role ?? 'EMPLOYEE')

export const roleLabel: Record<Role, string> = {
  SUPER_ADMIN: 'Super Admin',
  ORG_ADMIN: 'Org Admin',
  HR: 'HR',
  TEAM_LEAD: 'Team Lead',
  EMPLOYEE: 'Employee',
}
