import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

import { useProductCard } from '@/features/product/context'
import { ProductGallery, ProductQuickViewInfo } from '@/features/product/components'

/** Desktop-only text trigger on the card image; touch users open the product page instead. */
export function ProductQuickViewDialog() {
  const [open, setOpen] = useState(false)
  const { product } = useProductCard()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={`Vista rápida de ${product.title}`}
          className="bg-background/95 pointer-events-auto absolute inset-x-3 bottom-3 z-20 hidden opacity-0 transition-opacity group-hover/card:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none md:inline-flex"
        >
          Vista rápida
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100dvw-2rem)] max-w-4xl overflow-y-auto rounded-none p-0 sm:max-w-4xl">
        <DialogTitle className="sr-only">{product.title}</DialogTitle>
        <DialogDescription className="sr-only">Vista rápida del producto</DialogDescription>
        <div className="grid md:grid-cols-2">
          <ProductGallery className="p-4 md:p-6" />
          <div className="p-6 md:py-10 md:pr-10">
            <ProductQuickViewInfo mode="dialog" />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
