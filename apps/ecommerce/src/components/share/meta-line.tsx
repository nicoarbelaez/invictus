import { Fragment } from 'react'
import { Dot } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Product metadata ("Anillos", "3,2 g", "Oro 18K") separated by a dot icon, never the middle-dot character. */
export function MetaLine({
  parts,
  className,
}: {
  parts: (string | null | undefined)[]
  className?: string
}) {
  const items = parts.filter((p): p is string => Boolean(p))
  if (items.length === 0) return null
  return (
    <p className={cn('flex flex-wrap items-center', className)}>
      {items.map((part, i) => (
        <Fragment key={`${i}-${part}`}>
          {i > 0 && <Dot className="size-4 shrink-0" aria-hidden="true" />}
          <span data-part>{part}</span>
        </Fragment>
      ))}
    </p>
  )
}
