import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Chip } from './chip'

describe('Chip', () => {
  it.each([
    ['link', 'h-9'],
    ['filter', 'h-9'],
    ['media', 'h-10'],
  ] as const)('renders the %s variant', (variant, height) => {
    render(<Chip variant={variant}>label</Chip>)
    const chip = screen.getByRole('button', { name: 'label' })
    expect(chip.className).toContain(height)
    expect(chip.className).toContain('focus-ring')
  })

  it('renders an anchor with asChild', () => {
    render(
      <Chip asChild>
        <a href="/x">go</a>
      </Chip>
    )
    expect(screen.getByRole('link', { name: 'go' }).className).toContain('rounded-full')
  })

  it('adds the selected classes to a selected filter', () => {
    render(
      <Chip variant="filter" selected>
        on
      </Chip>
    )
    expect(screen.getByRole('button').className).toContain('border-foreground ring-1')
  })
})
