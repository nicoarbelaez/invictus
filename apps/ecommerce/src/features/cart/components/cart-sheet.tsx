'use client'

import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatCurrency } from '@/utils/formatters/currency'
import { useCartStore, useCartUIStore } from '@/features/cart/store'
import { CartItemRow } from './cart-item-row'

export function CartSheet() {
  const { open, closeSheet } = useCartUIStore()
  const { items, remove, updateQuantity } = useCartStore()

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const pieces = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <Sheet open={open} onOpenChange={(value) => !value && closeSheet()}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="bg-surface flex h-full w-full flex-col gap-0 p-0 sm:max-w-md"
      >
        <SheetHeader className="border-border flex-row items-center justify-between gap-4 border-b px-6 py-5">
          <div className="flex items-baseline gap-3">
            <SheetTitle className="text-2xl font-normal">Tu carrito</SheetTitle>
            <SheetDescription className="text-[13px] tabular-nums">
              {pieces === 1 ? '1 pieza' : `${pieces} piezas`}
            </SheetDescription>
          </div>
          <SheetClose asChild>
            <Button variant="ghost" size="icon-lg" className="-mr-2" aria-label="Cerrar carrito">
              <X />
            </Button>
          </SheetClose>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
            <p className="font-heading text-2xl">Tu carrito está vacío</p>
            <p className="text-muted-foreground max-w-xs text-[15px] leading-relaxed">
              Cuando agregues una pieza, la verás aquí con su peso y precio.
            </p>
            <SheetClose asChild>
              <Button variant="outline" className="mt-3" asChild>
                <a href="/">Ver colección</a>
              </Button>
            </SheetClose>
          </div>
        ) : (
          <>
            <ScrollArea className="min-h-0 flex-1">
              <div className="divide-border divide-y px-6">
                {items.map((item) => (
                  <CartItemRow
                    key={item.productId}
                    item={item}
                    onRemove={() => remove(item.productId)}
                    onQuantityChange={(qty) => updateQuantity(item.productId, qty)}
                  />
                ))}
              </div>
            </ScrollArea>

            <div className="border-border shrink-0 border-t px-6 pt-5 pb-6">
              <div className="flex items-baseline justify-between">
                <span className="text-[15px]">Subtotal</span>
                <span className="text-lg font-semibold tabular-nums">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <p className="text-muted-foreground mt-1 text-[13px]">
                El envío se confirma contigo por WhatsApp.
              </p>

              <SheetClose asChild>
                <Button asChild size="lg" className="mt-5 w-full">
                  <a href="/cart">Finalizar pedido</a>
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <Button variant="link" className="mx-auto mt-3 flex">
                  Seguir comprando
                </Button>
              </SheetClose>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
