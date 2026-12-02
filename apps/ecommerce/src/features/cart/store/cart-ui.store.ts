'use client'

import { toast } from 'sonner'
import { create } from 'zustand'
import { useCartStore } from './cart.store'

type ToastId = string | number

interface CartUIStore {
  open: boolean
  /** Ids of the live "added to cart" toasts. */
  toastIds: ToastId[]
  trackToast: (id: ToastId) => void
  untrackToast: (id: ToastId) => void
  dismissToasts: () => void
  /** Single entry point to open the cart: every trigger goes through here. */
  openSheet: () => void
  closeSheet: () => void
}

export const useCartUIStore = create<CartUIStore>()((set, get) => ({
  open: false,
  toastIds: [],
  trackToast: (id) => set((s) => ({ toastIds: [...s.toastIds, id] })),
  untrackToast: (id) => set((s) => ({ toastIds: s.toastIds.filter((t) => t !== id) })),
  dismissToasts: () => {
    get().toastIds.forEach((id) => toast.dismiss(id))
    set({ toastIds: [] })
  },
  openSheet: () => {
    get().dismissToasts()
    set({ open: true })
  },
  closeSheet: () => set({ open: false }),
}))

// An emptied cart leaves no "added" toast worth showing.
useCartStore.subscribe((state, prev) => {
  if (state.items.length === 0 && prev.items.length > 0) useCartUIStore.getState().dismissToasts()
})
