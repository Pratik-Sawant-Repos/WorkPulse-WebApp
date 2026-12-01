import * as DM from '@radix-ui/react-dropdown-menu'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const Dropdown = DM.Root
export const DropdownTrigger = DM.Trigger

export function DropdownContent({
  children,
  className,
  align = 'end',
}: {
  children: ReactNode
  className?: string
  align?: 'start' | 'end' | 'center'
}) {
  return (
    <DM.Portal>
      <DM.Content
        align={align}
        sideOffset={8}
        className={cn(
          'bg-card text-card-foreground data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 z-50 min-w-52 overflow-hidden rounded-xl border p-1.5 shadow-xl',
          className,
        )}
      >
        {children}
      </DM.Content>
    </DM.Portal>
  )
}

export function DropdownItem({ className, ...props }: ComponentProps<typeof DM.Item>) {
  return (
    <DM.Item
      className={cn(
        'data-[highlighted]:bg-muted [&_svg]:text-muted-foreground flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none select-none [&_svg]:size-4',
        className,
      )}
      {...props}
    />
  )
}

export const DropdownLabel = ({ className, ...props }: ComponentProps<typeof DM.Label>) => (
  <DM.Label
    className={cn('text-muted-foreground px-2.5 py-1.5 text-xs font-medium', className)}
    {...props}
  />
)
export const DropdownSeparator = () => <DM.Separator className="bg-border my-1 h-px" />
