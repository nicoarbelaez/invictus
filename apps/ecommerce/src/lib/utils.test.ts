import { describe, expect, it } from 'vitest'
import { cn } from './utils'

describe('cn', () => {
  it('lets our type-* utilities override a component default font size (tailwind-merge)', () => {
    expect(cn('p-2 text-sm', 'type-label-sm')).toBe('p-2 type-label-sm')
    expect(cn('text-base', 'type-label')).toBe('type-label')
    expect(cn('type-label', 'text-lg')).toBe('text-lg')
  })

  it('still merges plain Tailwind classes', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4')
  })
})
