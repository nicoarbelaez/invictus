import { ProductThumbnail } from '@/components/ui/product-thumbnail'
import { priceDisplay } from '@/features/product/components/product-meta'
import { formatCurrency } from '@/utils/formatters/currency'
import type { SearchDoc } from '@/features/search/domain/search-doc'
import { MetaLine } from '@/components/share/meta-line'
import { Highlight } from './highlight'

/** Compact preview: 48px image, name with matches marked, category, meta and price. No cart action. */
export function SearchProductRow({ doc, terms }: { doc: SearchDoc; terms: string[] }) {
  const price = priceDisplay(doc)
  return (
    <div className="flex w-full max-w-2xl items-center gap-3">
      <ProductThumbnail src={doc.image} alt="" size="sm" className="bg-surface" />
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-sm">
          <Highlight text={doc.title} terms={terms} />
        </p>
        <MetaLine
          parts={[doc.categoryLabel, ...doc.meta]}
          className="text-muted-foreground flex-nowrap text-xs [&>span]:min-w-0 [&>span]:truncate"
        />
      </div>
      <p
        data-testid="search-price"
        className="flex shrink-0 flex-col items-end text-sm tabular-nums"
      >
        <span className="font-semibold">{formatCurrency(price.final)}</span>
        {price.original && (
          <s className="text-muted-foreground text-xs">
            <span className="sr-only">Precio anterior </span>
            {formatCurrency(price.original)}
          </s>
        )}
      </p>
    </div>
  )
}
