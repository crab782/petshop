import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type {
  MarketingCampaign,
  Coupon,
  MarketingStats,
  CampaignEffectStats,
  ROIAnalysis,
  ConversionFunnel,
  CouponUsageStats,
  CampaignComparison
} from '@/api/admin/crm/marketing'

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

export const useMarketingStore = defineStore('marketing', () => {
  const campaigns = ref<MarketingCampaign[]>([])
  const coupons = ref<Coupon[]>([])
  const stats = ref<MarketingStats | null>(null)
  const effectStats = ref<CampaignEffectStats[]>([])
  const roiAnalysis = ref<ROIAnalysis[]>([])
  const conversionFunnel = ref<ConversionFunnel[]>([])
  const couponUsageStats = ref<CouponUsageStats[]>([])
  const campaignComparison = ref<CampaignComparison[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const totalCampaigns = computed(() => campaigns.value.length)
  const activeCampaigns = computed(() => 
    campaigns.value.filter(c => c.status === 'active').length
  )
  const totalCoupons = computed(() => coupons.value.length)
  const activeCoupons = computed(() => 
    coupons.value.filter(c => c.status === 'active').length
  )

  function setCampaigns(data: MarketingCampaign[]) {
    campaigns.value = data
  }

  function addCampaign(campaign: MarketingCampaign) {
    campaigns.value.push(campaign)
  }

  function updateCampaign(id: number, data: Partial<MarketingCampaign>) {
    const index = campaigns.value.findIndex(c => c.id === id)
    if (index !== -1) {
      campaigns.value[index] = { ...campaigns.value[index], ...data }
    }
  }

  function removeCampaign(id: number) {
    campaigns.value = campaigns.value.filter(c => c.id !== id)
  }

  function setCoupons(data: Coupon[]) {
    coupons.value = data
  }

  function addCoupon(coupon: Coupon) {
    coupons.value.push(coupon)
  }

  function updateCoupon(id: number, data: Partial<Coupon>) {
    const index = coupons.value.findIndex(c => c.id === id)
    if (index !== -1) {
      coupons.value[index] = { ...coupons.value[index], ...data }
    }
  }

  function removeCoupon(id: number) {
    coupons.value = coupons.value.filter(c => c.id !== id)
  }

  function setStats(data: MarketingStats) {
    stats.value = data
  }

  function setEffectStats(data: CampaignEffectStats[]) {
    effectStats.value = data
  }

  function setROIAnalysis(data: ROIAnalysis[]) {
    roiAnalysis.value = data
  }

  function setConversionFunnel(data: ConversionFunnel[]) {
    conversionFunnel.value = data
  }

  function setCouponUsageStats(data: CouponUsageStats[]) {
    couponUsageStats.value = data
  }

  function setCampaignComparison(data: CampaignComparison[]) {
    campaignComparison.value = data
  }

  function setLoading(value: boolean) {
    loading.value = value
  }

  function setError(value: string | null) {
    error.value = value
  }

  function reset() {
    campaigns.value = []
    coupons.value = []
    stats.value = null
    effectStats.value = []
    roiAnalysis.value = []
    conversionFunnel.value = []
    couponUsageStats.value = []
    campaignComparison.value = []
    loading.value = false
    error.value = null
  }

  return {
    campaigns,
    coupons,
    stats,
    effectStats,
    roiAnalysis,
    conversionFunnel,
    couponUsageStats,
    campaignComparison,
    loading,
    error,
    totalCampaigns,
    activeCampaigns,
    totalCoupons,
    activeCoupons,
    setCampaigns,
    addCampaign,
    updateCampaign,
    removeCampaign,
    setCoupons,
    addCoupon,
    updateCoupon,
    removeCoupon,
    setStats,
    setEffectStats,
    setROIAnalysis,
    setConversionFunnel,
    setCouponUsageStats,
    setCampaignComparison,
    setLoading,
    setError,
    reset
  }
})
