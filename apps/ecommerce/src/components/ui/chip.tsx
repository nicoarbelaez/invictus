import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'

import { cn } from '@/lib/utils'

const chipVariants = cva(
  'focus-ring inline-flex shrink-0 items-center rounded-full border border-border bg-background text-sm whitespace-nowrap transition-colors',
  {
    variants: {
      variant: {
        link: 'h-9 px-4 hover:border-gold',
        filter: 'h-9 px-4 hover:border-foreground/40',
        // Expects a 32px round <img> as first child.
        media: 'h-10 gap-2 pr-3.5 pl-1 hover:border-gold',
      },
      selected: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'filter',
        selected: true,
        className: 'border-foreground ring-1 ring-foreground hover:border-foreground',
      },
    ],
    defaultVariants: { variant: 'link', selected: false },
  }
)

function Chip({
  className,
  variant = 'link',
  selected = false,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> & VariantProps<typeof chipVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button'

  return (
    <Comp
      data-slot="chip"
      data-variant={variant}
      className={cn(chipVariants({ variant, selected }), className)}
      {...props}
    />
  )
}

export { Chip, chipVariants }
