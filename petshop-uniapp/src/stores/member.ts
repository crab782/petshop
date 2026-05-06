import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

/**
 * 会员等级信息
 */
export interface MemberLevel {
  id: number
  name: string
  icon?: string
  minPoints: number
  maxPoints?: number
  discountRate: number
  benefits: string[]
  description?: string
  [key: string]: any
}

/**
 * 会员信息接口
 */
export interface MemberInfo {
  id: number
  userId: number
  levelId: number
  points: number
  totalPoints: number
  usedPoints: number
  frozenPoints: number
  levelName?: string
  nextLevelName?: string
  nextLevelPoints?: number
  growthValue?: number
  nextGrowthValue?: number
  birthday?: string
  memberSince?: string
  [key: string]: any
}

/**
 * 会员权益
 */
export interface MemberBenefit {
  id: number
  name: string
  description: string
  icon?: string
  type: 'discount' | 'coupon' | 'service' | 'other'
  [key: string]: any
}

/**
 * 会员状态管理 State
 */
export interface MemberState {
  memberInfo: MemberInfo | null
  level: MemberLevel | null
  points: number
  benefits: MemberBenefit[]
}

const MEMBER_INFO_KEY = 'member_info'
const MEMBER_LEVEL_KEY = 'member_level'
const MEMBER_POINTS_KEY = 'member_points'

export const useMemberStore = defineStore('member', () => {
  const memberInfo = ref<MemberInfo | null>(
    uni.getStorageSync(MEMBER_INFO_KEY) || null
  )
  const level = ref<MemberLevel | null>(
    uni.getStorageSync(MEMBER_LEVEL_KEY) || null
  )
  const points = ref<number>(
    uni.getStorageSync(MEMBER_POINTS_KEY) || 0
  )
  const benefits = ref<MemberBenefit[]>([])

  /**
   * 获取会员等级名称
   */
  const levelName = computed(() => {
    if (level.value) {
      return level.value.name
    }
    if (memberInfo.value?.levelName) {
      return memberInfo.value.levelName
    }
    return '普通会员'
  })

  /**
   * 获取当前等级折扣率
   */
  const discountRate = computed(() => {
    return level.value?.discountRate || memberInfo.value?.levelId ? 1 : 0
  })

  /**
   * 获取下一级所需积分
   */
  const nextLevelPoints = computed(() => {
    if (memberInfo.value?.nextLevelPoints !== undefined) {
      return memberInfo.value.nextLevelPoints
    }
    if (level.value?.maxPoints !== undefined) {
      return level.value.maxPoints
    }
    return null
  })

  /**
   * 获取距离下一级的进度
   */
  const levelProgress = computed(() => {
    if (!memberInfo.value || !nextLevelPoints.value) {
      return 0
    }
    const currentPoints = memberInfo.value.points || 0
    const targetPoints = nextLevelPoints.value
    return Math.min((currentPoints / targetPoints) * 100, 100)
  })

  /**
   * 获取会员等级列表
   * @description 实际使用时需要调用 API 获取等级列表
   */
  async function fetchMemberLevels() {
    try {
      const { getMemberLevels } = await import('@/api/user')
      const response = await getMemberLevels()
      return response.data
    } catch (error) {
      console.error('获取会员等级列表失败:', error)
      throw error
    }
  }

  /**
   * 获取会员信息
   * @description 实际使用时需要调用 API 获取会员信息
   */
  async function fetchMemberInfo() {
    try {
      const { getMemberInfo } = await import('@/api/user')
      const response = await getMemberInfo()
      
      if (response.data) {
        updateMemberInfo(response.data)
      }
      
      return response
    } catch (error) {
      console.error('获取会员信息失败:', error)
      throw error
    }
  }

  /**
   * 更新会员信息
   * @param info - 会员信息
   */
  function updateMemberInfo(info: MemberInfo) {
    memberInfo.value = info
    uni.setStorageSync(MEMBER_INFO_KEY, info)
    
    if (info.points !== undefined) {
      points.value = info.points
      uni.setStorageSync(MEMBER_POINTS_KEY, info.points)
    }
  }

  /**
   * 更新积分
   * @param newPoints - 新积分
   * @param changeType - 积分变更类型 (add: 增加，subtract: 减少，set: 设置)
   */
  function updatePoints(newPoints: number, changeType: 'add' | 'subtract' | 'set' = 'set') {
    let updatedPoints = points.value
    
    switch (changeType) {
      case 'add':
        updatedPoints += newPoints
        break
      case 'subtract':
        updatedPoints = Math.max(0, updatedPoints - newPoints)
        break
      case 'set':
        updatedPoints = newPoints
        break
    }
    
    points.value = updatedPoints
    uni.setStorageSync(MEMBER_POINTS_KEY, updatedPoints)
    
    if (memberInfo.value) {
      memberInfo.value.points = updatedPoints
      uni.setStorageSync(MEMBER_INFO_KEY, memberInfo.value)
    }
  }

  /**
   * 更新会员等级
   * @param newLevel - 新等级信息
   */
  function updateLevel(newLevel: MemberLevel) {
    level.value = newLevel
    uni.setStorageSync(MEMBER_LEVEL_KEY, newLevel)
    
    if (memberInfo.value) {
      memberInfo.value.levelId = newLevel.id
      memberInfo.value.levelName = newLevel.name
      uni.setStorageSync(MEMBER_INFO_KEY, memberInfo.value)
    }
  }

  /**
   * 获取会员权益
   * @description 实际使用时需要调用 API 获取权益列表
   */
  async function getBenefits() {
    try {
      const { getMemberBenefits } = await import('@/api/user')
      const response = await getMemberBenefits()
      
      if (response.data) {
        benefits.value = response.data
      }
      
      return response.data || []
    } catch (error) {
      console.error('获取会员权益失败:', error)
      throw error
    }
  }

  /**
   * 检查是否达到下一等级
   */
  function checkLevelUp(): boolean {
    if (!memberInfo.value || !level.value) {
      return false
    }
    
    const currentPoints = memberInfo.value.points
    const maxPoints = level.value.maxPoints
    
    if (maxPoints !== undefined && currentPoints >= maxPoints) {
      return true
    }
    
    return false
  }

  /**
   * 设置会员权益
   * @param benefitList - 权益列表
   */
  function setBenefits(benefitList: MemberBenefit[]) {
    benefits.value = benefitList
  }

  /**
   * 清空会员数据
   */
  function clearAll() {
    memberInfo.value = null
    level.value = null
    points.value = 0
    benefits.value = []
    uni.removeStorageSync(MEMBER_INFO_KEY)
    uni.removeStorageSync(MEMBER_LEVEL_KEY)
    uni.removeStorageSync(MEMBER_POINTS_KEY)
  }

  return {
    memberInfo,
    level,
    points,
    benefits,
    levelName,
    discountRate,
    nextLevelPoints,
    levelProgress,
    fetchMemberLevels,
    fetchMemberInfo,
    updateMemberInfo,
    updatePoints,
    updateLevel,
    getBenefits,
    checkLevelUp,
    setBenefits,
    clearAll
  }
})
