import * as TabsPrimitive from '@radix-ui/react-tabs'
import { motion } from 'motion/react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export const Tabs = TabsPrimitive.Root
export const TabsContent = TabsPrimitive.Content

/** Pill tabs with an animated sliding indicator. */
export function TabsList({
  items,
  value,
  layoutId = 'tabs',
  className,
}: {
  items: { value: string; label: string; count?: number }[]
  value: string
  layoutId?: string
  className?: string
}) {
  return (
    <TabsPrimitive.List className={cn('bg-muted inline-flex gap-1 rounded-xl p-1', className)}>
      {items.map((it) => (
        <TabsPrimitive.Trigger
          key={it.value}
          value={it.value}
          className="text-muted-foreground data-[state=active]:text-foreground relative rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors"
        >
          {value === it.value && (
            <motion.span
              layoutId={layoutId}
              className="bg-card absolute inset-0 rounded-lg shadow-sm"
              transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
            />
          )}
          <span className="relative flex items-center gap-1.5">
            {it.label}
            {it.count !== undefined && (
              <span className="bg-secondary text-secondary-foreground rounded-full px-1.5 text-[11px]">
                {it.count}
              </span>
            )}
          </span>
        </TabsPrimitive.Trigger>
      ))}
    </TabsPrimitive.List>
  )
}

export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('bg-muted animate-pulse rounded-lg', className)} {...props} />
}
