import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type TabType = 'todo' | 'parents' | 'parent-management' | 'teachers' | 'courses' | 'enrollments' | 'user-management'

interface UserData {
  username: string
  name: string
  role: 'admin' | 'teacher' | 'parent'
  permissions: TabType[]
}

interface UserStore {
  // State
  user: UserData | null
  activeTab: TabType
  loading: boolean

  // Actions
  setUser: (user: UserData | null) => void
  setActiveTab: (tab: TabType) => void
  setLoading: (loading: boolean) => void
  logout: () => void

  // Computed/Helper
  hasPermission: (tab: TabType) => boolean
  isAdmin: () => boolean
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      activeTab: 'todo',
      loading: false,

      // Actions
      setUser: (user) => set({ user }),

      setActiveTab: (tab) => {
        // 권한 확인 후 탭 변경
        if (get().hasPermission(tab)) {
          set({ activeTab: tab })
        }
      },

      setLoading: (loading) => set({ loading }),

      logout: () => set({ user: null, activeTab: 'todo' }),

      // Helpers
      hasPermission: (tab) => {
        const { user } = get()
        return user?.permissions?.includes(tab) ?? false
      },

      isAdmin: () => {
        const { user } = get()
        return user?.role === 'admin'
      },
    }),
    {
      name: 'user-storage', // LocalStorage 키 이름
      // user 정보만 저장하고, activeTab과 loading은 제외
      partialize: (state) => ({
        user: state.user,
        activeTab: state.activeTab,
      }),
    }
  )
)
