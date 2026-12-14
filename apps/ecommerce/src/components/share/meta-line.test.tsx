import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MetaLine } from './meta-line'

describe('MetaLine', () => {
  it('separates the parts with a dot icon, never a middle-dot character', () => {
    const { container } = render(<MetaLine parts={['Anillos', '3,2 g', undefined, 'Oro 18K']} />)
    expect(container.textContent).not.toContain('·')
    expect(container.querySelectorAll('span[data-part]')).toHaveLength(3)
    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(2)
  })

  it('renders nothing when there are no parts', () => {
    const { container } = render(<MetaLine parts={[undefined, '']} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('keeps equal parts as separate items without a duplicate-key warning', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(<MetaLine parts={['Oro', 'Oro', '3 g']} />)
    expect(container.querySelectorAll('span[data-part]')).toHaveLength(3)
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })
})
