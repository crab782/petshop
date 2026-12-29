import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Member } from '../types'

interface MemberState {
  memberInfo: Member | null
  setMemberInfo: (member: Member | null) => void
  updateMemberInfo: (data: Partial<Member>) => void
  clearMemberInfo: () => void
  updatePoints: (points: number) => void
  updateBalance: (balance: number) => void
}

const STORAGE_KEY = 'petshop_member_info'

/** React 侧用户会员信息 store（与 Vue Pinia member 会员管理 store 区分） */
export const useMemberInfoStore = create<MemberState>()(
  persist(
    (set, get) => ({
      memberInfo: null,
      setMemberInfo: (member) => set({ memberInfo: member }),
      updateMemberInfo: (data) =>
        set((state) => ({
          memberInfo: state.memberInfo ? { ...state.memberInfo, ...data } : null,
        })),
      clearMemberInfo: () => set({ memberInfo: null }),
      updatePoints: (points) => {
        const memberInfo = get().memberInfo
        if (memberInfo) {
          set({
            memberInfo: { ...memberInfo, points: memberInfo.points + points },
          })
        }
      },
      updateBalance: (balance) => {
        const memberInfo = get().memberInfo
        if (memberInfo) {
          set({
            memberInfo: { ...memberInfo, balance: memberInfo.balance + balance },
          })
        }
      },
    }),
    {
      name: STORAGE_KEY,
    }
  )
)
