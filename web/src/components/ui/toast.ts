import { create } from 'zustand'

export interface ToastItem {
  id: number
  title: string
  description?: string
  tone?: 'neutral' | 'success' | 'danger'
}

interface ToastState {
  toasts: ToastItem[]
  push: (toast: Omit<ToastItem, 'id'>) => void
  dismiss: (id: number) => void
}

let nextId = 1

export const useToasts = create<ToastState>((set) => ({
  toasts: [],
  push: (toast) => set((s) => ({ toasts: [...s.toasts.slice(-2), { ...toast, id: nextId++ }] })),
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** Show a short status message. Screen readers hear it through a polite live region. */
export function toast(item: Omit<ToastItem, 'id'>) {
  useToasts.getState().push(item)
}
