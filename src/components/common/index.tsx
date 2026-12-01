import { motion, type HTMLMotionProps } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

/** Wraps every routed page: fade + lift on enter. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn('mx-auto max-w-7xl space-y-6', className)}
    >
      {children}
    </motion.div>
  )
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold sm:text-[28px]">{title}</h1>
        {subtitle && <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

/** Container + item pair for staggered list/grid entrance. */
export const stagger = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.05 } } },
  item: {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  },
} as const

export function StaggerGrid({ className, ...props }: HTMLMotionProps<'div'>) {
  return (
    <motion.div
      variants={stagger.container}
      initial="hidden"
      animate="show"
      className={className}
      {...props}
    />
  )
}
export function StaggerItem(props: HTMLMotionProps<'div'>) {
  return <motion.div variants={stagger.item} {...props} />
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  color,
}: {
  label: string
  value: ReactNode
  hint?: string
  icon: LucideIcon
  color: string
}) {
  return (
    <Card className="group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div
        className="absolute -top-10 -right-10 size-32 rounded-full opacity-10 transition-transform duration-500 group-hover:scale-125"
        style={{ backgroundColor: color }}
      />
      <span
        className="grid size-11 place-items-center rounded-xl"
        style={{ color, backgroundColor: `color-mix(in oklab, ${color} 14%, transparent)` }}
      >
        <Icon className="size-5" />
      </span>
      <p className="font-display mt-4 text-3xl font-bold tabular-nums">{value}</p>
      <p className="text-muted-foreground text-sm">{label}</p>
      {hint && <p className="text-muted-foreground mt-2 text-xs">{hint}</p>}
    </Card>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon
  title: string
  text?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
      <span className="bg-secondary text-primary grid size-12 place-items-center rounded-2xl">
        <Icon className="size-6" />
      </span>
      <p className="font-medium">{title}</p>
      {text && <p className="text-muted-foreground max-w-xs text-sm">{text}</p>}
    </div>
  )
}

export function LoadingGrid({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-xl" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-14 rounded-xl" />
      ))}
    </div>
  )
}

/** Simple responsive table shell. */
export function Table({ head, children }: { head: ReactNode[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-muted-foreground border-b text-left text-xs tracking-wide uppercase">
            {head.map((h, i) => (
              <th key={i} className="px-5 py-3 font-medium whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <motion.tbody variants={stagger.container} initial="hidden" animate="show">
          {children}
        </motion.tbody>
      </table>
    </div>
  )
}

export function Tr({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <motion.tr
      variants={stagger.item}
      onClick={onClick}
      className={cn(
        'hover:bg-muted/50 border-b transition-colors last:border-0',
        onClick && 'cursor-pointer',
      )}
    >
      {children}
    </motion.tr>
  )
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn('px-5 py-3.5 whitespace-nowrap', className)}>{children}</td>
}

export function Progress({ value, color }: { value: number; color?: string }) {
  return (
    <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color ?? 'var(--accent)' }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, value)}%` }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}
