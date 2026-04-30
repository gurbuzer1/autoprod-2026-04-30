import { create } from 'zustand'

interface UIState {
  activeEvalId: number | null
  setActiveEvalId: (id: number | null) => void
}

export const useUIStore = create<UIState>((set) => ({
  activeEvalId: null,
  setActiveEvalId: (id) => set({ activeEvalId: id }),
}))
