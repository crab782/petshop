// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import TierBenefits from '../benefits'
import type { TierBenefit } from '@/api/merchant-tier'

const { mockGetTierBenefits } = vi.hoisted(() => ({ mockGetTierBenefits: vi.fn() }))

vi.mock('@/api/merchant-tier', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/api/merchant-tier')>()
  return { ...actual, getTierBenefits: mockGetTierBenefits }
})

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
}))

const goldBenefits: TierBenefit[] = [
  {
    id: 1,
    tierLevel: 'GOLD',
    benefitName: '优先展示',
    benefitType: 'TRAFFIC',
    benefitTypeName: '流量加权',
    benefitDescription: '搜索结果优先展示',
    benefitValue: '30%',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 2,
    tierLevel: 'GOLD',
    benefitName: '专属客服',
    benefitType: 'SERVICE',
    benefitDescription: '一对一专属客服',
    benefitValue: '1',
    isActive: false,
    sortOrder: 2,
  },
]

const silverBenefits: TierBenefit[] = [
  {
    id: 3,
    tierLevel: 'SILVER',
    benefitName: '优惠券包',
    benefitType: 'COUPON',
    benefitDescription: '每月赠送优惠券',
    benefitValue: '5张',
    isActive: true,
    sortOrder: 1,
  },
]

describe('分层权益页 Vue → React 迁移校验', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('onMounted 等价：默认加载 GOLD 分层权益并渲染表格与状态标签', async () => {
    // 兼容 Vue 原页 response.data 的数据形态
    mockGetTierBenefits.mockResolvedValue({ data: goldBenefits })

    render(<TierBenefits />)

    await waitFor(() => expect(mockGetTierBenefits).toHaveBeenCalledWith('GOLD'))
    expect(screen.getByText('分层权益管理')).toBeTruthy()
    expect(screen.getByText('优先展示')).toBeTruthy()
    expect(screen.getByText('流量加权')).toBeTruthy()
    expect(screen.getByText('专属客服')).toBeTruthy()
    expect(screen.getByText('SERVICE')).toBeTruthy()
    expect(screen.getByText('启用')).toBeTruthy()
    expect(screen.getByText('禁用')).toBeTruthy()
    expect(screen.getByText('30%')).toBeTruthy()
  })

  it('兼容拦截器直接返回数组，无数据时展示「暂无权益数据」', async () => {
    mockGetTierBenefits.mockResolvedValue([])
    render(<TierBenefits />)

    await waitFor(() => expect(mockGetTierBenefits).toHaveBeenCalledWith('GOLD'))
    expect(await screen.findByText('暂无权益数据')).toBeTruthy()
  })

  it('切换分层等级触发重新请求并更新列表', async () => {
    mockGetTierBenefits.mockResolvedValueOnce({ data: goldBenefits })
    mockGetTierBenefits.mockResolvedValueOnce(silverBenefits)

    render(<TierBenefits />)
    await waitFor(() => expect(screen.getByText('优先展示')).toBeTruthy())

    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    fireEvent.click(await screen.findByRole('option', { name: '白银' }))

    await waitFor(() => expect(mockGetTierBenefits).toHaveBeenCalledWith('SILVER'))
    expect(await screen.findByText('优惠券包')).toBeTruthy()
    expect(screen.queryByText('优先展示')).toBeNull()
  })

  it('请求失败时 toast 提示「获取权益列表失败」并展示空态', async () => {
    mockGetTierBenefits.mockRejectedValue(new Error('network error'))
    render(<TierBenefits />)

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('获取权益列表失败'))
    expect(screen.getByText('暂无权益数据')).toBeTruthy()
  })
})
