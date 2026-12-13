'use client'

import { useSyncExternalStore } from 'react'
import { useCartStore } from '@/features/cart/store'
import { CheckoutForm, EmptyCart, OrderSummary } from '@/features/cart/components/checkout'

export function CartCheckoutView({ siteName }: { siteName: string }) {
  const items = useCartStore((state) => state.items)

  // The cart lives in localStorage: the server cannot know it, so render nothing until the client
  // has it instead of flashing the empty state to someone with items.
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  if (!isClient) return <div className="min-h-[60vh]" />
  if (items.length === 0) return <EmptyCart />

  return (
    <div className="py-10 md:py-16">
      <h1 className="font-heading text-[26px] font-medium md:text-[32px]">Finalizar pedido</h1>
      <p className="text-muted-foreground mt-2 max-w-xl text-[15px] leading-relaxed md:text-base">
        Completa tus datos y te enviamos el pedido por WhatsApp para confirmar disponibilidad, envío
        y pago.
      </p>

      <div className="mt-8 grid gap-10 md:mt-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <div className="bg-surface border-border border p-5 md:p-8 lg:sticky lg:top-24">
            <OrderSummary />
          </div>
        </div>

        <div className="lg:col-span-7 lg:row-start-1">
          <CheckoutForm siteName={siteName} />
        </div>
      </div>
    </div>
  )
}
