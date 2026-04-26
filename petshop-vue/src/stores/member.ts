import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { MemberLevel, Member, MemberComplaint, MemberStats, ComplaintStats } from '@/api/admin/crm'
import {
  getMemberLevels as getMemberLevelsApi,
  createMemberLevel as createMemberLevelApi,
  updateMemberLevel as updateMemberLevelApi,
  deleteMemberLevel as deleteMemberLevelApi,
  updateMemberLevelStatus as updateMemberLevelStatusApi,
  getMembers as getMembersApi,
  getMemberStats as getMemberStatsApi,
  getComplaints as getComplaintsApi,
  getComplaintStats as getComplaintStatsApi
} from '@/api/admin/crm'

/**
 * 会员管理 Store
 */
export const useMemberStore = defineStore('member', () => {
  // ==================== 会员等级相关 ====================
  const memberLevels = ref<MemberLevel[]>([])
  const loadingLevels = ref(false)

  /**
   * 获取会员等级列表
   */
  const getMemberLevels = async (params?: any) => {
    loadingLevels.value = true
    try {
      const response = await getMemberLevelsApi(params)
      memberLevels.value = response.data || []
      return response
    } catch (error) {
      console.error('获取会员等级列表失败:', error)
      throw error
    } finally {
      loadingLevels.value = false
    }
  }

  /**
   * 创建会员等级
   */
  const createMemberLevel = async (data: Partial<MemberLevel>) => {
    try {
      const response = await createMemberLevelApi(data)
      await getMemberLevels()
      return response
    } catch (error) {
      console.error('创建会员等级失败:', error)
      throw error
    }
  }

  /**
   * 更新会员等级
   */
  const updateMemberLevel = async (id: number, data: Partial<MemberLevel>) => {
    try {
      const response = await updateMemberLevelApi(id, data)
      await getMemberLevels()
      return response
    } catch (error) {
      console.error('更新会员等级失败:', error)
      throw error
    }
  }

  /**
   * 删除会员等级
   */
  const deleteMemberLevel = async (id: number) => {
    try {
      const response = await deleteMemberLevelApi(id)
      await getMemberLevels()
      return response
    } catch (error) {
      console.error('删除会员等级失败:', error)
      throw error
    }
  }

  /**
   * 更新会员等级状态
   */
  const updateMemberLevelStatus = async (id: number, status: 'enabled' | 'disabled') => {
    try {
      const response = await updateMemberLevelStatusApi(id, status)
      await getMemberLevels()
      return response
    } catch (error) {
      console.error('更新会员等级状态失败:', error)
      throw error
    }
  }

  // ==================== 会员管理相关 ====================
  const members = ref<Member[]>([])
  const totalMembers = ref(0)
  const loadingMembers = ref(false)
  const memberStats = ref<MemberStats | null>(null)

  /**
   * 获取会员列表
   */
  const getMembers = async (params?: any) => {
    loadingMembers.value = true
    try {
      const response = await getMembersApi(params)
      members.value = response.data?.data || []
      totalMembers.value = response.data?.total || 0
      return response
    } catch (error) {
      console.error('获取会员列表失败:', error)
      throw error
    } finally {
      loadingMembers.value = false
    }
  }

  /**
   * 获取会员统计
   */
  const getMemberStats = async () => {
    try {
      const response = await getMemberStatsApi()
      memberStats.value = response.data || null
      return response
    } catch (error) {
      console.error('获取会员统计失败:', error)
      throw error
    }
  }

  // ==================== 投诉管理相关 ====================
  const complaints = ref<MemberComplaint[]>([])
  const totalComplaints = ref(0)
  const loadingComplaints = ref(false)
  const complaintStats = ref<ComplaintStats | null>(null)

  /**
   * 获取投诉列表
   */
  const getComplaints = async (params?: any) => {
    loadingComplaints.value = true
    try {
      const response = await getComplaintsApi(params)
      complaints.value = response.data?.data || []
      totalComplaints.value = response.data?.total || 0
      return response
    } catch (error) {
      console.error('获取投诉列表失败:', error)
      throw error
    } finally {
      loadingComplaints.value = false
    }
  }

  /**
   * 获取投诉统计
   */
  const getComplaintStats = async () => {
    try {
      const response = await getComplaintStatsApi()
      complaintStats.value = response.data || null
      return response
    } catch (error) {
      console.error('获取投诉统计失败:', error)
      throw error
    }
  }

  /**
   * 更新投诉
   */
  const updateComplaint = async (id: number, data: Partial<MemberComplaint>) => {
    try {
      const { updateComplaint: updateComplaintApi } = await import('@/api/admin/crm')
      const response = await updateComplaintApi(id, data)
      await getComplaints()
      return response
    } catch (error) {
      console.error('更新投诉失败:', error)
      throw error
    }
  }

  /**
   * 分配投诉处理人
   */
  const assignComplaintHandler = async (complaintId: number, handlerId: number) => {
    try {
      const { assignComplaintHandler: assignApi } = await import('@/api/admin/crm')
      const response = await assignApi(complaintId, handlerId)
      await getComplaints()
      return response
    } catch (error) {
      console.error('分配投诉处理人失败:', error)
      throw error
    }
  }

  /**
   * 记录投诉处理结果
   */
  const recordComplaintResponse = async (
    complaintId: number,
    data: { response: string; satisfaction?: number }
  ) => {
    try {
      const { recordComplaintResponse: recordApi } = await import('@/api/admin/crm')
      const response = await recordApi(complaintId, data)
      await getComplaints()
      return response
    } catch (error) {
      console.error('记录投诉处理结果失败:', error)
      throw error
    }
  }

  return {
    // 会员等级
    memberLevels,
    loadingLevels,
    getMemberLevels,
    createMemberLevel,
    updateMemberLevel,
    deleteMemberLevel,
    updateMemberLevelStatus,
    // 会员管理
    members,
    totalMembers,
    loadingMembers,
    memberStats,
    getMembers,
    getMemberStats,
    // 投诉管理
    complaints,
    totalComplaints,
    loadingComplaints,
    complaintStats,
    getComplaints,
    getComplaintStats,
    updateComplaint,
    assignComplaintHandler,
    recordComplaintResponse
  }
})
