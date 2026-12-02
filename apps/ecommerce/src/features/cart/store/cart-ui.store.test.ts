import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('sonner', () => ({ toast: { dismiss: vi.fn() } }))

import { toast } from 'sonner'
import { useCartStore } from './cart.store'
import { useCartUIStore } from './cart-ui.store'

const dismiss = vi.mocked(toast.dismiss)
const item = { productId: 'p1', title: 'Anillo', price: 10 }

beforeEach(() => {
  dismiss.mockClear()
  useCartUIStore.setState({ open: false, toastIds: [] })
  useCartStore.setState({ items: [] })
})

describe('cart toasts', () => {
  it('opening the cart dismisses every tracked toast and leaks no ids', () => {
    const { trackToast, openSheet } = useCartUIStore.getState()
    trackToast('a')
    trackToast('b')
    trackToast('c')

    openSheet()

    expect(dismiss.mock.calls.map(([id]) => id)).toEqual(['a', 'b', 'c'])
    expect(useCartUIStore.getState().toastIds).toEqual([])
    expect(useCartUIStore.getState().open).toBe(true)
  })

  it('any trigger uses the same action (nav, menu, toast button)', () => {
    useCartUIStore.getState().trackToast(1)
    useCartUIStore.getState().trackToast(2)
    const trigger = useCartUIStore.getState().openSheet // what nav/menu/toast pass as onClick

    trigger()

    expect(dismiss).toHaveBeenCalledTimes(2)
  })

  it('does not dismiss toasts already gone', () => {
    const s = useCartUIStore.getState()
    s.trackToast('a')
    s.trackToast('b')
    s.untrackToast('a')

    s.openSheet()

    expect(dismiss.mock.calls.map(([id]) => id)).toEqual(['b'])
  })

  it('emptying the cart dismisses them', () => {
    useCartStore.getState().add(item)
    useCartUIStore.getState().trackToast('a')

    useCartStore.getState().remove('p1')

    expect(dismiss).toHaveBeenCalledWith('a')
    expect(useCartUIStore.getState().toastIds).toEqual([])
  })
})
