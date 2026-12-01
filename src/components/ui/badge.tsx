import type { ComponentProps } from 'react'
import { cn, titleCase } from '@/lib/utils'
import { statusColors } from '@/theme/palette'

/** Badge tinted with any CSS color (defaults to neutral). */
export function Badge({
  className,
  color,
  dot,
  children,
  ...props
}: ComponentProps<'span'> & { color?: string; dot?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        !color && 'bg-muted text-muted-foreground',
        className,
      )}
      style={
        color
          ? { color, backgroundColor: `color-mix(in oklab, ${color} 13%, transparent)` }
          : undefined
      }
      {...props}
    >
      {dot && (
        <span
          className="size-1.5 rounded-full"
          style={{ backgroundColor: color ?? 'currentColor' }}
        />
      )}
      {children}
    </span>
  )
}

const labels: Record<string, string> = { wfh: 'WFH', halfDay: 'Half day', leave: 'On leave' }

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const color = (statusColors as Record<string, string>)[status]
  return (
    <Badge color={color} dot className={className}>
      {labels[status] ?? titleCase(status)}
    </Badge>
  )
}
