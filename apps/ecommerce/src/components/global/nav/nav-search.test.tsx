import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NavSearch } from './nav-search'

vi.mock('@/features/search/components/search-panel', () => ({ SearchPanel: () => null }))
vi.mock('@/features/search/hooks/use-search', () => ({ preloadSearch: () => Promise.resolve() }))

const press = (init: KeyboardEventInit) => fireEvent.keyDown(window, { key: 'k', ...init })

describe('NavSearch shortcut', () => {
  it.each([{ ctrlKey: true }, { metaKey: true }])('opens with %o + K', (modifier) => {
    render(<NavSearch shortcut />)
    expect(press(modifier)).toBe(false) // default prevented: the browser search bar stays closed
    expect(screen.getByRole('dialog', { name: 'Buscar' })).toBeInTheDocument()
  })

  it('ignores a plain K and instances without the shortcut', () => {
    render(
      <>
        <NavSearch shortcut />
        <NavSearch />
      </>
    )
    press({})
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    press({ ctrlKey: true })
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
  })
})
