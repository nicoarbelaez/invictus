'use client'

import { toast as sonnerToast } from 'sonner'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/utils/formatters/currency'
import { useCartUIStore } from '@/features/cart/store'

interface CartToastProps {
  title: string
  price: number
  quantity: number
  image?: string
}

function CartToast({ title, price, quantity, image }: CartToastProps) {
  const openSheet = useCartUIStore((state) => state.openSheet)

  return (
    <div className="bg-surface border-border flex w-full items-center gap-4 border p-3 shadow-lg select-none sm:w-[360px]">
      <div className="bg-background aspect-4/5 w-12 shrink-0 overflow-hidden">
        {image && <img src={image} alt="" className="size-full object-cover" />}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-muted-foreground flex items-center gap-1.5 text-[13px]">
          <Check className="text-gold size-3.5" aria-hidden="true" />
          Agregado al carrito
        </p>
        <p className="truncate text-sm font-medium">{title}</p>
        <p className="text-muted-foreground text-[13px] tabular-nums">
          {quantity > 1 && `${quantity} x `}
          {formatCurrency(price)}
        </p>
      </div>

      <Button variant="outline" size="sm" onClick={openSheet}>
        Ver carrito
      </Button>
    </div>
  )
}

export interface ShowCartToastOptions {
  title: string
  price: number
  quantity: number
  image?: string
}

export function showCartToast(options: ShowCartToastOptions) {
  const { trackToast, untrackToast } = useCartUIStore.getState()
  const id = sonnerToast.custom(() => <CartToast {...options} />, {
    duration: 4000,
    onDismiss: () => untrackToast(id),
    onAutoClose: () => untrackToast(id),
  })
  trackToast(id)
}
