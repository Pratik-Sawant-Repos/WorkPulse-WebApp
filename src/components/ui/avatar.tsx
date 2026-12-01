import * as AvatarPrimitive from '@radix-ui/react-avatar'
import { cn, initials } from '@/lib/utils'
import { avatarGradient } from '@/theme/palette'

const sizes = {
  xs: 'size-7 text-[10px]',
  sm: 'size-9 text-xs',
  md: 'size-11 text-sm',
  lg: 'size-16 text-lg',
  xl: 'size-24 text-2xl',
}

export function Avatar({
  name,
  src,
  size = 'sm',
  ring,
  status,
  className,
}: {
  name: string
  src?: string
  size?: keyof typeof sizes
  ring?: boolean
  status?: 'online' | 'away' | 'offline'
  className?: string
}) {
  const [from, to] = avatarGradient(name)
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <AvatarPrimitive.Root
        className={cn(
          'flex overflow-hidden rounded-full',
          sizes[size],
          ring && 'ring-card ring-2 ring-offset-0',
        )}
      >
        {src && <AvatarPrimitive.Image src={src} alt={name} className="size-full object-cover" />}
        <AvatarPrimitive.Fallback
          className="flex size-full items-center justify-center font-semibold text-white"
          style={{ backgroundImage: `linear-gradient(135deg, ${from}, ${to})` }}
        >
          {initials(name)}
        </AvatarPrimitive.Fallback>
      </AvatarPrimitive.Root>
      {status && (
        <span
          className={cn(
            'ring-card absolute right-0 bottom-0 size-2.5 rounded-full ring-2',
            status === 'online' && 'bg-success',
            status === 'away' && 'bg-warning',
            status === 'offline' && 'bg-muted-foreground',
          )}
        />
      )}
    </span>
  )
}

export function AvatarStack({ names, max = 4 }: { names: string[]; max?: number }) {
  return (
    <div className="flex -space-x-2">
      {names.slice(0, max).map((n, i) => (
        <Avatar key={i} name={n} size="xs" ring />
      ))}
      {names.length > max && (
        <span className="bg-muted ring-card grid size-7 place-items-center rounded-full text-[10px] font-semibold ring-2">
          +{names.length - max}
        </span>
      )}
    </div>
  )
}
