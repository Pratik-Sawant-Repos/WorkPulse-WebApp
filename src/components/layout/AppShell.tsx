import { formatDistanceToNow, parseISO } from 'date-fns'
import {
  Bell,
  Check,
  ChevronsUpDown,
  Fingerprint,
  Languages,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom'
import { toast } from 'sonner'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from '@/components/ui/dropdown'
import { visibleSections } from '@/config/nav'
import { useNotifications } from '@/hooks/queries'
import { cn } from '@/lib/utils'
import { roleLabel, useAuthStore, useRole } from '@/store/auth'
import { useThemeStore } from '@/store/theme'

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-3">
      <div className="bg-brand-gradient grid size-9 place-items-center rounded-xl text-white shadow-lg shadow-black/20">
        <Fingerprint className="size-5" />
      </div>
      <div>
        <p className="font-display text-base leading-none font-bold text-white">WorkPulse</p>
        <p className="text-sidebar-muted mt-1 text-[11px] tracking-wider uppercase">HRMS</p>
      </div>
    </div>
  )
}

function OrgSwitcher() {
  const user = useAuthStore((s) => s.user)
  const active = useAuthStore((s) => s.activeMembership)
  const switchOrg = useAuthStore((s) => s.switchOrg)
  if (!user || !active) return null
  return (
    <Dropdown>
      <DropdownTrigger className="bg-sidebar-active text-sidebar-foreground mx-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:brightness-110">
        <span className="font-display grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-sm font-bold">
          {active.orgName[0]}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{active.orgName}</span>
          <span className="text-sidebar-muted block text-xs">{roleLabel[active.role]}</span>
        </span>
        <ChevronsUpDown className="text-sidebar-muted size-4" />
      </DropdownTrigger>
      <DropdownContent align="start" className="w-60">
        <DropdownLabel>Switch organization</DropdownLabel>
        {user.memberships.map((m) => (
          <DropdownItem
            key={m.id}
            onSelect={() => {
              switchOrg(m)
              toast.success(`Switched to ${m.orgName}`)
            }}
          >
            <span className="bg-secondary text-primary grid size-7 place-items-center rounded-md text-xs font-bold">
              {m.orgName[0]}
            </span>
            <span className="flex-1 truncate">{m.orgName}</span>
            {m.id === active.id && <Check className="!text-primary" />}
          </DropdownItem>
        ))}
      </DropdownContent>
    </Dropdown>
  )
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation()
  const role = useRole()
  return (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-2">
      {visibleSections(role).map((section) => (
        <div key={section.title}>
          <p className="text-sidebar-muted/80 mb-1.5 px-3 text-[11px] font-semibold tracking-wider uppercase">
            {t(`section.${section.title}`)}
          </p>
          <div className="flex flex-col gap-0.5">
            {section.items.map(({ to, key, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group text-sidebar-muted hover:bg-sidebar-active hover:text-sidebar-foreground relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all',
                    isActive && 'bg-sidebar-active font-medium text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'bg-accent absolute top-1/2 left-0 h-5 w-1 -translate-y-1/2 rounded-r-full transition-all',
                        isActive ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <Icon className="size-[18px] transition-transform group-hover:scale-110" />
                    {t(`nav.${key}`)}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const role = useRole()
  const isAdmin = ['SUPER_ADMIN', 'ORG_ADMIN', 'HR'].includes(role)
  return (
    <div className="flex h-full flex-col gap-5 py-5">
      <Brand />
      <OrgSwitcher />
      <SidebarNav onNavigate={onNavigate} />
      {isAdmin && (
        <div className="bg-brand-gradient mx-3 rounded-xl p-4 text-white">
          <p className="text-sm font-semibold">Biometric sync</p>
          <p className="mt-1 text-xs text-white/75">4 of 5 devices online</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
            <div className="h-full w-4/5 rounded-full bg-white" />
          </div>
        </div>
      )}
    </div>
  )
}

function NotificationsMenu() {
  const { data = [] } = useNotifications()
  const unread = data.filter((n) => !n.read).length
  const navigate = useNavigate()
  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
          <Bell />
          {unread > 0 && (
            <span className="bg-danger absolute top-1.5 right-1.5 grid size-4 place-items-center rounded-full text-[10px] font-bold text-white">
              {unread}
            </span>
          )}
        </Button>
      </DropdownTrigger>
      <DropdownContent className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="font-semibold">Notifications</p>
          <span className="text-muted-foreground text-xs">{unread} unread</span>
        </div>
        <div className="max-h-80 overflow-y-auto p-1.5">
          {data.map((n) => (
            <DropdownItem
              key={n.id}
              className="items-start"
              onSelect={() => navigate('/notifications')}
            >
              <span
                className={cn(
                  'mt-1.5 size-2 shrink-0 rounded-full',
                  n.read ? 'bg-transparent' : 'bg-accent',
                )}
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{n.title}</span>
                <span className="text-muted-foreground line-clamp-2 block text-xs">{n.body}</span>
                <span className="text-muted-foreground mt-1 block text-[11px]">
                  {formatDistanceToNow(parseISO(n.time), { addSuffix: true })}
                </span>
              </span>
            </DropdownItem>
          ))}
        </div>
        <button
          onClick={() => navigate('/notifications')}
          className="text-primary hover:bg-muted w-full border-t py-2.5 text-sm font-medium"
        >
          View all
        </button>
      </DropdownContent>
    </Dropdown>
  )
}

function UserMenu() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  if (!user) return null
  return (
    <Dropdown>
      <DropdownTrigger className="hover:bg-muted ml-1 flex items-center gap-2.5 rounded-xl p-1 pr-2 transition">
        <Avatar name={user.name} status="online" />
        <span className="hidden text-left md:block">
          <span className="block text-sm leading-tight font-medium">{user.name}</span>
          <span className="text-muted-foreground block text-xs">{user.title}</span>
        </span>
      </DropdownTrigger>
      <DropdownContent>
        <DropdownLabel>{user.email}</DropdownLabel>
        <DropdownItem onSelect={() => navigate('/profile')}>
          <UserRound /> My profile
        </DropdownItem>
        <DropdownItem onSelect={() => navigate('/settings')}>
          <Settings /> Settings
        </DropdownItem>
        <DropdownSeparator />
        <DropdownItem
          className="text-danger [&_svg]:!text-danger"
          onSelect={() => {
            logout()
            navigate('/login')
          }}
        >
          <LogOut /> Log out
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  )
}

export function AppShell() {
  const { i18n } = useTranslation()
  const { mode, toggleMode } = useThemeStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const outlet = useOutlet()

  return (
    <div className="flex min-h-svh">
      <aside className="bg-sidebar sticky top-0 hidden h-svh w-[264px] shrink-0 lg:block">
        <SidebarContent />
      </aside>

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent title="Navigation" side="left">
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
        </DialogContent>
      </Dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-background/75 sticky top-0 z-20 flex h-16 items-center gap-2 border-b px-4 backdrop-blur-xl sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </Button>
          <div className="relative hidden max-w-md flex-1 sm:block">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <input
              placeholder="Search employees, reports, leave…"
              className="bg-muted focus:border-ring focus:bg-card h-10 w-full rounded-xl border border-transparent pr-14 pl-9 text-sm transition outline-none"
            />
            <kbd className="bg-card text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2 rounded border px-1.5 text-[10px]">
              Ctrl K
            </kbd>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Change language"
              onClick={() => i18n.changeLanguage(i18n.language === 'en' ? 'hi' : 'en')}
              title={i18n.language === 'en' ? 'हिंदी' : 'English'}
            >
              <Languages />
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleMode} aria-label="Toggle theme">
              {mode === 'light' ? <Moon /> : <Sun />}
            </Button>
            <NotificationsMenu />
            <UserMenu />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* keyed so every route re-mounts and plays its entrance animation */}
          <div key={location.pathname}>{outlet}</div>
        </main>
      </div>
    </div>
  )
}
