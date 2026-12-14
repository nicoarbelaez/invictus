import { cn } from '@/lib/utils'

/** The home promise (750 hallmark strip), repeated in one line where the order is decided. */
export function BagAssurance({ className }: { className?: string }) {
  return (
    <p className={cn('text-muted-foreground text-[13px] leading-relaxed', className)}>
      Cada pieza con certificado de ley 18K y garantía de por vida.
    </p>
  )
}
