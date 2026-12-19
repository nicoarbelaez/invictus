import { describe, expect, it } from 'vitest'
import { buttonVariants } from './button'

describe('buttonVariants', () => {
  // Used raw as an <a> class in .astro files: conflicting size padding must not survive.
  it.each(['link', 'subtle'] as const)('%s variant keeps no horizontal padding', (variant) => {
    const classes = buttonVariants({ variant }).split(' ')
    expect(classes).toContain('px-0')
    expect(classes).not.toContain('px-6')
  })

  it('lets className override the size padding', () => {
    expect(buttonVariants({ className: 'px-2' }).split(' ')).not.toContain('px-6')
  })
})
