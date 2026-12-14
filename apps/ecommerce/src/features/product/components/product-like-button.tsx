'use client'

import { type ComponentProps } from 'react'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

import { useProductCard } from '@/features/product/context'
import { useWishlistStore } from '@/features/product/store'
import { useHydrated } from './use-hydrated'

type ButtonProps = ComponentProps<typeof Button>

interface Props extends Omit<ButtonProps, 'children'> {
  ariaLabel?: string
}

export function ProductLikeButton({ ariaLabel, className, ...rest }: Props) {
  const { product } = useProductCard()
  const toggle = useWishlistStore((state) => state.toggle)
  const storedLiked = useWishlistStore((state) => state.ids.includes(product.id))

  // The wishlist lives in localStorage: render "not liked" until hydrated so server and client markup match.
  const liked = useHydrated() && storedLiked

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-lg"
      className={cn(
        'bg-background/90 hover:bg-background dark:hover:bg-background rounded-full',
        className
      )}
      onClick={() => toggle(product.id)}
      aria-label={ariaLabel ?? `Guardar ${product.title} en favoritos`}
      aria-pressed={liked}
      {...rest}
    >
      <Heart
        className={cn(
          'size-4 transition-colors motion-reduce:transition-none',
          liked ? 'fill-gold text-gold' : 'text-foreground fill-transparent'
        )}
      />
    </Button>
  )
}
