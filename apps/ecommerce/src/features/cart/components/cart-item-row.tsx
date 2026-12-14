'use client'

import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { QuantitySelector } from '@/components/share/quantity-selector'
import { formatCurrency } from '@/utils/formatters/currency'
import { MetaLine } from '@/components/share/meta-line'
import { type CartLine, lineMetaParts } from '@/features/cart/utils/checkout-utils'

interface CartItemRowProps {
  item: CartLine
  onRemove: () => void
  onQuantityChange: (quantity: number) => void
}

export function CartItemRow({ item, onRemove, onQuantityChange }: CartItemRowProps) {
  const href = item.slug ? `/products/${item.slug}` : undefined

  return (
    <div className="flex gap-4 py-5">
      <a
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="bg-surface border-border aspect-4/5 w-20 shrink-0 self-start overflow-hidden border"
      >
        {item.image && <img src={item.image} alt="" className="size-full object-cover" />}
      </a>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {href ? (
              <a
                href={href}
                className="link-underline focus-ring line-clamp-2 rounded-sm text-[15px] font-medium hover:underline"
              >
                {item.title}
              </a>
            ) : (
              <p className="line-clamp-2 text-[15px] font-medium">{item.title}</p>
            )}
            {item.variant && (
              <p className="text-muted-foreground mt-0.5 text-[13px]">{item.variant}</p>
            )}
            <MetaLine
              parts={lineMetaParts(item)}
              className="text-muted-foreground mt-0.5 text-[13px]"
            />
            <p className="text-muted-foreground mt-0.5 text-[13px] tabular-nums">
              {formatCurrency(item.price)} c/u
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon-lg"
            className="text-muted-foreground hover:text-foreground -mt-1 -mr-1"
            onClick={onRemove}
            aria-label={`Eliminar ${item.title} de la bolsa`}
          >
            <X />
          </Button>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-3">
          <QuantitySelector
            value={item.quantity}
            onChange={onQuantityChange}
            className="w-28 shrink-0"
          />
          <span className="ml-auto shrink-0 text-[15px] font-semibold whitespace-nowrap tabular-nums">
            {formatCurrency(item.price * item.quantity)}
          </span>
        </div>
      </div>
    </div>
  )
}
