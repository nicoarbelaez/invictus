import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/utils/formatters/currency'
import type { Product } from '@/features/product/domain'
import { useProductCard } from '@/features/product/context'
import { priceDisplay } from './product-meta'

interface Props {
  className?: string
  priceClassName?: string
  /** Overrides the context product (e.g. the selected variant on the product page). */
  product?: Pick<Product, 'price' | 'discount'>
}

/** Final price, struck original in muted text and one neutral badge (DESIGN.md §7). */
export function ProductCardPrice({ className, priceClassName, product }: Props) {
  const ctx = useProductCard()
  const { final, original, badge } = priceDisplay(product ?? ctx.product)

  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2', className)}>
      <span className={cn('text-[15px] font-semibold tabular-nums md:text-base', priceClassName)}>
        {formatCurrency(final)}
      </span>
      {original && (
        <>
          <s className="text-muted-foreground text-[13px] tabular-nums">
            <span className="sr-only">Precio anterior </span>
            {formatCurrency(original)}
          </s>
          <Badge variant="outline" className="rounded-full px-2 text-xs font-medium">
            {badge}
          </Badge>
        </>
      )}
    </p>
  )
}
