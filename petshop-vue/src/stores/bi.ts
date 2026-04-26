import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type {
  Recommendation,
  Insight,
  OptimizationSuggestion
} from '@/api/bi/recommendations'
import type {
  PredictionModel,
  PredictionResult,
  RevenueForecast,
  OrderForecast,
  UserGrowthForecast
} from '@/api/bi/predictions'

export interface BIState {
  // 推荐相关
  recommendations: Recommendation[]
  currentRecommendation: Recommendation | null
  insights: Insight[]
  optimizationSuggestions: OptimizationSuggestion[]
  
  // 预测相关
  predictionModels: PredictionModel[]
  currentPredictionModel: PredictionModel | null
  revenueForecast: RevenueForecast | null
  orderForecast: OrderForecast | null
  userGrowthForecast: UserGrowthForecast | null
  
  // 加载状态
  loading: boolean
  recommendationsLoading: boolean
  predictionsLoading: boolean
  
  // 筛选条件
  filters: {
    recommendationType?: 'revenue' | 'cost' | 'efficiency' | 'quality' | 'growth' | 'retention'
    recommendationCategory?: 'pricing' | 'inventory' | 'marketing' | 'service' | 'product' | 'customer'
    priority?: 'low' | 'medium' | 'high' | 'critical'
    status?: 'new' | 'reviewing' | 'accepted' | 'rejected' | 'implemented'
    predictionPeriod: number
    predictionType: 'revenue' | 'order' | 'user'
  }
  
  // 分页
  pagination: {
    page: number
    pageSize: number
    total: number
  }
}

const DEFAULT_FILTERS = {
  predictionPeriod: 3
} as BIState['filters']

const DEFAULT_PAGINATION = {
  page: 1,
  pageSize: 20,
  total: 0
}

export const useBIStore = defineStore('bi', () => {
  // 状态
  const recommendations = ref<Recommendation[]>([])
  const currentRecommendation = ref<Recommendation | null>(null)
  const insights = ref<Insight[]>([])
  const optimizationSuggestions = ref<OptimizationSuggestion[]>([])
  
  const predictionModels = ref<PredictionModel[]>([])
  const currentPredictionModel = ref<PredictionModel | null>(null)
  const revenueForecast = ref<RevenueForecast | null>(null)
  const orderForecast = ref<OrderForecast | null>(null)
  const userGrowthForecast = ref<UserGrowthForecast | null>(null)
  
  const loading = ref(false)
  const recommendationsLoading = ref(false)
  const predictionsLoading = ref(false)
  
  const filters = ref<BIState['filters']>({
    ...DEFAULT_FILTERS,
    predictionType: 'revenue'
  })
  
  const pagination = ref<BIState['pagination']>({ ...DEFAULT_PAGINATION })
  
  // 计算属性
  const unreadRecommendationsCount = computed(() => {
    return recommendations.value.filter(r => r.status === 'new').length
  })
  
  const highPriorityRecommendationsCount = computed(() => {
    return recommendations.value.filter(r => 
      r.priority === 'critical' || r.priority === 'high'
    ).length
  })
  
  const activeModelsCount = computed(() => {
    return predictionModels.value.filter(m => m.status === 'active').length
  })
  
  const hasForecastData = computed(() => {
    switch (filters.value.predictionType) {
      case 'revenue':
        return !!revenueForecast.value
      case 'order':
        return !!orderForecast.value
      case 'user':
        return !!userGrowthForecast.value
      default:
        return false
    }
  })
  
  // 方法
  function setRecommendations(list: Recommendation[], total?: number) {
    recommendations.value = list
    if (total !== undefined) {
      pagination.value.total = total
    }
  }
  
  function setCurrentRecommendation(rec: Recommendation | null) {
    currentRecommendation.value = rec
  }
  
  function addRecommendation(rec: Recommendation) {
    const index = recommendations.value.findIndex(r => r.id === rec.id)
    if (index >= 0) {
      recommendations.value[index] = rec
    } else {
      recommendations.value.unshift(rec)
    }
  }
  
  function updateRecommendationStatus(id: number, status: Recommendation['status']) {
    const rec = recommendations.value.find(r => r.id === id)
    if (rec) {
      rec.status = status
    }
    if (currentRecommendation.value?.id === id) {
      currentRecommendation.value.status = status
    }
  }
  
  function setInsights(list: Insight[]) {
    insights.value = list
  }
  
  function setOptimizationSuggestions(list: OptimizationSuggestion[]) {
    optimizationSuggestions.value = list
  }
  
  function setPredictionModels(list: PredictionModel[]) {
    predictionModels.value = list
  }
  
  function setCurrentPredictionModel(model: PredictionModel | null) {
    currentPredictionModel.value = model
  }
  
  function setRevenueForecast(data: RevenueForecast | null) {
    revenueForecast.value = data
  }
  
  function setOrderForecast(data: OrderForecast | null) {
    orderForecast.value = data
  }
  
  function setUserGrowthForecast(data: UserGrowthForecast | null) {
    userGrowthForecast.value = data
  }
  
  function setLoading(value: boolean) {
    loading.value = value
  }
  
  function setRecommendationsLoading(value: boolean) {
    recommendationsLoading.value = value
  }
  
  function setPredictionsLoading(value: boolean) {
    predictionsLoading.value = value
  }
  
  function updateFilters(newFilters: Partial<BIState['filters']>) {
    filters.value = {
      ...filters.value,
      ...newFilters
    }
  }
  
  function updatePagination(newPagination: Partial<BIState['pagination']>) {
    pagination.value = {
      ...pagination.value,
      ...newPagination
    }
  }
  
  function resetFilters() {
    filters.value = {
      ...DEFAULT_FILTERS,
      predictionType: filters.value.predictionType
    }
    pagination.value = { ...DEFAULT_PAGINATION }
  }
  
  function clearCurrentRecommendation() {
    currentRecommendation.value = null
  }
  
  function clearForecastData() {
    revenueForecast.value = null
    orderForecast.value = null
    userGrowthForecast.value = null
  }
  
  return {
    // 状态
    recommendations,
    currentRecommendation,
    insights,
    optimizationSuggestions,
    predictionModels,
    currentPredictionModel,
    revenueForecast,
    orderForecast,
    userGrowthForecast,
    loading,
    recommendationsLoading,
    predictionsLoading,
    filters,
    pagination,
    
    // 计算属性
    unreadRecommendationsCount,
    highPriorityRecommendationsCount,
    activeModelsCount,
    hasForecastData,
    
    // 方法
    setRecommendations,
    setCurrentRecommendation,
    addRecommendation,
    updateRecommendationStatus,
    setInsights,
    setOptimizationSuggestions,
    setPredictionModels,
    setCurrentPredictionModel,
    setRevenueForecast,
    setOrderForecast,
    setUserGrowthForecast,
    setLoading,
    setRecommendationsLoading,
    setPredictionsLoading,
    updateFilters,
    updatePagination,
    resetFilters,
    clearCurrentRecommendation,
    clearForecastData
  }
})
