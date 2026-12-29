import { create } from 'zustand'
import type {
  MarketingCampaign,
  Coupon,
  MarketingStats,
  CampaignEffectStats,
  ROIAnalysis,
  ConversionFunnel,
  CouponUsageStats,
  CampaignComparison,
} from '../../api/admin/crm/marketing'

export interface MarketingState {
  campaigns: MarketingCampaign[]
  coupons: Coupon[]
  stats: MarketingStats | null
  effectStats: CampaignEffectStats[]
  roiAnalysis: ROIAnalysis[]
  conversionFunnel: ConversionFunnel[]
  couponUsageStats: CouponUsageStats[]
  campaignComparison: CampaignComparison[]
  loading: boolean
  error: string | null
}

export interface MarketingStore extends MarketingState {
  totalCampaigns: number
  activeCampaigns: number
  totalCoupons: number
  activeCoupons: number
  setCampaigns: (data: MarketingCampaign[]) => void
  addCampaign: (campaign: MarketingCampaign) => void
  updateCampaign: (id: number, data: Partial<MarketingCampaign>) => void
  removeCampaign: (id: number) => void
  setCoupons: (data: Coupon[]) => void
  addCoupon: (coupon: Coupon) => void
  updateCoupon: (id: number, data: Partial<Coupon>) => void
  removeCoupon: (id: number) => void
  setStats: (data: MarketingStats) => void
  setEffectStats: (data: CampaignEffectStats[]) => void
  setROIAnalysis: (data: ROIAnalysis[]) => void
  setConversionFunnel: (data: ConversionFunnel[]) => void
  setCouponUsageStats: (data: CouponUsageStats[]) => void
  setCampaignComparison: (data: CampaignComparison[]) => void
  setLoading: (value: boolean) => void
  setError: (value: string | null) => void
  reset: () => void
}

const derive = (state: MarketingState) => ({
  ...state,
  totalCampaigns: state.campaigns.length,
  activeCampaigns: state.campaigns.filter((c) => c.status === 'active').length,
  totalCoupons: state.coupons.length,
  activeCoupons: state.coupons.filter((c) => c.status === 'active').length,
})

/** 对应 Pinia useMarketingStore('marketing') */
export const useMarketingStore = create<MarketingStore>()((set, get) => {
  const update = (patch: Partial<MarketingState>) => set(derive({ ...get(), ...patch }))

  return {
    ...derive({
      campaigns: [],
      coupons: [],
      stats: null,
      effectStats: [],
      roiAnalysis: [],
      conversionFunnel: [],
      couponUsageStats: [],
      campaignComparison: [],
      loading: false,
      error: null,
    }),
    setCampaigns: (data) => update({ campaigns: data }),
    addCampaign: (campaign) => update({ campaigns: [...get().campaigns, campaign] }),
    updateCampaign: (id, data) =>
      update({
        campaigns: get().campaigns.map((c) => (c.id === id ? { ...c, ...data } : c)),
      }),
    removeCampaign: (id) =>
      update({ campaigns: get().campaigns.filter((c) => c.id !== id) }),
    setCoupons: (data) => update({ coupons: data }),
    addCoupon: (coupon) => update({ coupons: [...get().coupons, coupon] }),
    updateCoupon: (id, data) =>
      update({ coupons: get().coupons.map((c) => (c.id === id ? { ...c, ...data } : c)) }),
    removeCoupon: (id) =>
      update({ coupons: get().coupons.filter((c) => c.id !== id) }),
    setStats: (data) => update({ stats: data }),
    setEffectStats: (data) => update({ effectStats: data }),
    setROIAnalysis: (data) => update({ roiAnalysis: data }),
    setConversionFunnel: (data) => update({ conversionFunnel: data }),
    setCouponUsageStats: (data) => update({ couponUsageStats: data }),
    setCampaignComparison: (data) => update({ campaignComparison: data }),
    setLoading: (value) => update({ loading: value }),
    setError: (value) => update({ error: value }),
    reset: () =>
      update({
        campaigns: [],
        coupons: [],
        stats: null,
        effectStats: [],
        roiAnalysis: [],
        conversionFunnel: [],
        couponUsageStats: [],
        campaignComparison: [],
        loading: false,
        error: null,
      }),
  }
})
