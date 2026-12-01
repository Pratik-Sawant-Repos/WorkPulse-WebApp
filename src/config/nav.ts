import {
  BarChart3,
  Building2,
  CalendarCheck2,
  CalendarHeart,
  ClipboardList,
  Cpu,
  LayoutDashboard,
  Palmtree,
  Settings,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '@/types'

export interface NavItem {
  to: string
  key: string
  icon: LucideIcon
  roles?: Role[] // omitted = everyone
}

const ADMINS: Role[] = ['SUPER_ADMIN', 'ORG_ADMIN', 'HR']
const MANAGERS: Role[] = [...ADMINS, 'TEAM_LEAD']

export const navSections: { title: string; items: NavItem[] }[] = [
  {
    title: 'main',
    items: [
      { to: '/', key: 'dashboard', icon: LayoutDashboard },
      { to: '/attendance', key: 'attendance', icon: CalendarCheck2 },
      { to: '/leave', key: 'leave', icon: Palmtree },
      { to: '/dwr', key: 'dwr', icon: ClipboardList },
    ],
  },
  {
    title: 'workforce',
    items: [
      { to: '/employees', key: 'employees', icon: Users, roles: MANAGERS },
      { to: '/payroll', key: 'payroll', icon: Wallet },
      { to: '/reports', key: 'reports', icon: BarChart3, roles: MANAGERS },
    ],
  },
  {
    title: 'admin',
    items: [
      { to: '/devices', key: 'devices', icon: Cpu, roles: ADMINS },
      { to: '/holidays', key: 'holidays', icon: CalendarHeart },
      { to: '/organizations', key: 'organizations', icon: Building2, roles: ['SUPER_ADMIN'] },
    ],
  },
  {
    title: 'account',
    items: [
      { to: '/profile', key: 'profile', icon: UserRound },
      { to: '/settings', key: 'settings', icon: Settings },
    ],
  },
]

export const visibleSections = (role: Role) =>
  navSections
    .map((s) => ({ ...s, items: s.items.filter((i) => !i.roles || i.roles.includes(role)) }))
    .filter((s) => s.items.length)
