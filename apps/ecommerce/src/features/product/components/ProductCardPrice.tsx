import { cn } from '@/lib/utils'
import { formatCurrency } from '@/utils/formatters/currency'
import { computeFinalPrice } from '@/features/product/domain'
import { useProductCard } from '@/features/product/context'

/** Final price only: no struck-through price or discount badge (DESIGN.md §2.3). */
export function ProductCardPrice({ className }: { className?: string }) {
  const { product } = useProductCard()

  return (
    <p className={cn('text-[15px] font-semibold tabular-nums md:text-base', className)}>
      {formatCurrency(computeFinalPrice(product))}
    </p>
  )
}
