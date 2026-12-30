import { create } from 'zustand'
import type {
  MemberLevel,
  Member,
  MemberComplaint,
  MemberStats,
  ComplaintStats,
} from '../api/admin/crm'
import {
  getMemberLevels as getMemberLevelsApi,
  createMemberLevel as createMemberLevelApi,
  updateMemberLevel as updateMemberLevelApi,
  deleteMemberLevel as deleteMemberLevelApi,
  updateMemberLevelStatus as updateMemberLevelStatusApi,
  getMembers as getMembersApi,
  getMemberStats as getMemberStatsApi,
  getComplaints as getComplaintsApi,
  getComplaintStats as getComplaintStatsApi,
  updateComplaint as updateComplaintApi,
  assignComplaintHandler as assignApi,
  recordComplaintResponse as recordApi,
} from '../api/admin/crm'

/** request 已解包后端 data.data，兼容 wrapped / unwrapped 两种响应形态 */
const unwrap = (res: any): any =>
  res && typeof res === 'object' && 'data' in res && !Array.isArray(res) ? res.data : res

/** 对应 Pinia useMemberStore('member')，会员等级 / 会员 / 投诉管理 */
export const useMemberStore = create<MemberManagementState>()((set, get) => ({
  memberLevels: [],
  loadingLevels: false,
  getMemberLevels: async (params?: any) => {
    void params
    set({ loadingLevels: true })
    try {
      const response = await getMemberLevelsApi()
      const payload = unwrap(response)
      set({ memberLevels: (Array.isArray(payload) ? payload : payload?.data) || [] })
      return response
    } catch (error) {
      console.error('获取会员等级列表失败:', error)
      throw error
    } finally {
      set({ loadingLevels: false })
    }
  },
  createMemberLevel: async (data: Partial<MemberLevel>) => {
    try {
      const response = await createMemberLevelApi(
        data as Omit<MemberLevel, 'id' | 'createTime' | 'updateTime'>
      )
      await get().getMemberLevels()
      return response
    } catch (error) {
      console.error('创建会员等级失败:', error)
      throw error
    }
  },
  updateMemberLevel: async (id: number, data: Partial<MemberLevel>) => {
    try {
      const response = await updateMemberLevelApi(id, data)
      await get().getMemberLevels()
      return response
    } catch (error) {
      console.error('更新会员等级失败:', error)
      throw error
    }
  },
  deleteMemberLevel: async (id: number) => {
    try {
      const response = await deleteMemberLevelApi(id)
      await get().getMemberLevels()
      return response
    } catch (error) {
      console.error('删除会员等级失败:', error)
      throw error
    }
  },
  updateMemberLevelStatus: async (id: number, status: 'enabled' | 'disabled') => {
    try {
      const response = await updateMemberLevelStatusApi(
        id,
        status === 'enabled' ? 'active' : 'inactive'
      )
      await get().getMemberLevels()
      return response
    } catch (error) {
      console.error('更新会员等级状态失败:', error)
      throw error
    }
  },

  members: [],
  totalMembers: 0,
  loadingMembers: false,
  memberStats: null,
  getMembers: async (params?: any) => {
    set({ loadingMembers: true })
    try {
      const response = await getMembersApi(params)
      const payload = unwrap(response)
      set({
        members: payload?.data || (Array.isArray(payload) ? payload : []),
        totalMembers: payload?.total || 0,
      })
      return response
    } catch (error) {
      console.error('获取会员列表失败:', error)
      throw error
    } finally {
      set({ loadingMembers: false })
    }
  },
  getMemberStats: async () => {
    try {
      const response = await getMemberStatsApi()
      set({ memberStats: unwrap(response) || null })
      return response
    } catch (error) {
      console.error('获取会员统计失败:', error)
      throw error
    }
  },

  complaints: [],
  totalComplaints: 0,
  loadingComplaints: false,
  complaintStats: null,
  getComplaints: async (params?: any) => {
    set({ loadingComplaints: true })
    try {
      const response = await getComplaintsApi(params)
      const payload = unwrap(response)
      set({
        complaints: payload?.data || (Array.isArray(payload) ? payload : []),
        totalComplaints: payload?.total || 0,
      })
      return response
    } catch (error) {
      console.error('获取投诉列表失败:', error)
      throw error
    } finally {
      set({ loadingComplaints: false })
    }
  },
  getComplaintStats: async () => {
    try {
      const response = await getComplaintStatsApi()
      set({ complaintStats: unwrap(response) || null })
      return response
    } catch (error) {
      console.error('获取投诉统计失败:', error)
      throw error
    }
  },
  updateComplaint: async (id: number, data: Partial<MemberComplaint>) => {
    try {
      const response = await updateComplaintApi(id, data)
      await get().getComplaints()
      return response
    } catch (error) {
      console.error('更新投诉失败:', error)
      throw error
    }
  },
  assignComplaintHandler: async (complaintId: number, handlerId: number) => {
    try {
      const response = await assignApi(complaintId, handlerId)
      await get().getComplaints()
      return response
    } catch (error) {
      console.error('分配投诉处理人失败:', error)
      throw error
    }
  },
  recordComplaintResponse: async (
    complaintId: number,
    data: { response: string; satisfaction?: number }
  ) => {
    try {
      const response = await recordApi(complaintId, data)
      await get().getComplaints()
      return response
    } catch (error) {
      console.error('记录投诉处理结果失败:', error)
      throw error
    }
  },
}))

export interface MemberManagementState {
  memberLevels: MemberLevel[]
  loadingLevels: boolean
  getMemberLevels: (params?: any) => Promise<any>
  createMemberLevel: (data: Partial<MemberLevel>) => Promise<any>
  updateMemberLevel: (id: number, data: Partial<MemberLevel>) => Promise<any>
  deleteMemberLevel: (id: number) => Promise<any>
  updateMemberLevelStatus: (id: number, status: 'enabled' | 'disabled') => Promise<any>

  members: Member[]
  totalMembers: number
  loadingMembers: boolean
  memberStats: MemberStats | null
  getMembers: (params?: any) => Promise<any>
  getMemberStats: () => Promise<any>

  complaints: MemberComplaint[]
  totalComplaints: number
  loadingComplaints: boolean
  complaintStats: ComplaintStats | null
  getComplaints: (params?: any) => Promise<any>
  getComplaintStats: () => Promise<any>
  updateComplaint: (id: number, data: Partial<MemberComplaint>) => Promise<any>
  assignComplaintHandler: (complaintId: number, handlerId: number) => Promise<any>
  recordComplaintResponse: (
    complaintId: number,
    data: { response: string; satisfaction?: number }
  ) => Promise<any>
}
