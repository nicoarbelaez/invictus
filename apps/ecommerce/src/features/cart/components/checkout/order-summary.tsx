'use client'

import { formatCurrency } from '@/utils/formatters/currency'
import { useCartStore } from '@/features/cart/store'
import { CartItemRow } from '@/features/cart/components/cart-item-row'
import { BagAssurance } from '@/features/cart/components/bag-assurance'

export function OrderSummary() {
  const { items, remove, updateQuantity } = useCartStore()
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <section aria-labelledby="order-summary-title" className="flex flex-col">
      <h2 id="order-summary-title" className="font-heading text-2xl font-medium">
        Tu pedido
      </h2>

      <div className="divide-border border-border mt-2 divide-y border-b">
        {items.map((item) => (
          <CartItemRow
            key={item.productId}
            item={item}
            onRemove={() => remove(item.productId)}
            onQuantityChange={(qty) => updateQuantity(item.productId, qty)}
          />
        ))}
      </div>

      <dl className="mt-5 grid gap-2 text-[15px]">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="tabular-nums">{formatCurrency(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Envío</dt>
          <dd className="text-muted-foreground">Se confirma por WhatsApp</dd>
        </div>
        <div className="border-border mt-3 flex items-baseline justify-between border-t pt-4">
          <dt className="font-medium">Total estimado</dt>
          <dd className="type-price">{formatCurrency(subtotal)}</dd>
        </div>
      </dl>
      <BagAssurance className="border-border mt-5 border-t pt-4" />
    </section>
  )
}
