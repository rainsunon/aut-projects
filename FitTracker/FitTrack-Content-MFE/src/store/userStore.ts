import { create } from 'zustand'

interface UserStore {
    userId: number | null;
    setUserId: (userId: number | null) => void;
}

export const useUserStore = create<UserStore>((set) => ({
  userId: null,
  setUserId: (userId: number | null) => set({ userId }),
}))