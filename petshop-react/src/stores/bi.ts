import { create } from 'zustand'
import type {
  Recommendation,
  Insight,
  OptimizationSuggestion,
} from '../api/bi/recommendations'
import type {
  PredictionModel,
  RevenueForecast,
  OrderForecast,
  UserGrowthForecast,
} from '../api/bi/predictions'

export interface BIState {
  recommendations: Recommendation[]
  currentRecommendation: Recommendation | null
  insights: Insight[]
  optimizationSuggestions: OptimizationSuggestion[]
  predictionModels: PredictionModel[]
  currentPredictionModel: PredictionModel | null
  revenueForecast: RevenueForecast | null
  orderForecast: OrderForecast | null
  userGrowthForecast: UserGrowthForecast | null
  loading: boolean
  recommendationsLoading: boolean
  predictionsLoading: boolean
  filters: {
    recommendationType?: 'revenue' | 'cost' | 'efficiency' | 'quality' | 'growth' | 'retention'
    recommendationCategory?: 'pricing' | 'inventory' | 'marketing' | 'service' | 'product' | 'customer'
    priority?: 'low' | 'medium' | 'high' | 'critical'
    status?: 'new' | 'reviewing' | 'accepted' | 'rejected' | 'implemented'
    predictionPeriod: number
    predictionType: 'revenue' | 'order' | 'user'
  }
  pagination: {
    page: number
    pageSize: number
    total: number
  }
}

const DEFAULT_FILTERS = { predictionPeriod: 3 } as BIState['filters']
const DEFAULT_PAGINATION = { page: 1, pageSize: 20, total: 0 }

type BICore = Omit<
  BIState,
  'unreadRecommendationsCount' | 'highPriorityRecommendationsCount' | 'activeModelsCount' | 'hasForecastData'
>

export interface BIStore extends BICore {
  unreadRecommendationsCount: number
  highPriorityRecommendationsCount: number
  activeModelsCount: number
  hasForecastData: boolean
  setRecommendations: (list: Recommendation[], total?: number) => void
  setCurrentRecommendation: (rec: Recommendation | null) => void
  addRecommendation: (rec: Recommendation) => void
  updateRecommendationStatus: (id: number, status: Recommendation['status']) => void
  setInsights: (list: Insight[]) => void
  setOptimizationSuggestions: (list: OptimizationSuggestion[]) => void
  setPredictionModels: (list: PredictionModel[]) => void
  setCurrentPredictionModel: (model: PredictionModel | null) => void
  setRevenueForecast: (data: RevenueForecast | null) => void
  setOrderForecast: (data: OrderForecast | null) => void
  setUserGrowthForecast: (data: UserGrowthForecast | null) => void
  setLoading: (value: boolean) => void
  setRecommendationsLoading: (value: boolean) => void
  setPredictionsLoading: (value: boolean) => void
  updateFilters: (newFilters: Partial<BIState['filters']>) => void
  updatePagination: (newPagination: Partial<BIState['pagination']>) => void
  resetFilters: () => void
  clearCurrentRecommendation: () => void
  clearForecastData: () => void
}

const core = (state: BICore): BICore => ({
  recommendations: state.recommendations,
  currentRecommendation: state.currentRecommendation,
  insights: state.insights,
  optimizationSuggestions: state.optimizationSuggestions,
  predictionModels: state.predictionModels,
  currentPredictionModel: state.currentPredictionModel,
  revenueForecast: state.revenueForecast,
  orderForecast: state.orderForecast,
  userGrowthForecast: state.userGrowthForecast,
  loading: state.loading,
  recommendationsLoading: state.recommendationsLoading,
  predictionsLoading: state.predictionsLoading,
  filters: state.filters,
  pagination: state.pagination,
})

function derive(state: BICore) {
  let hasForecastData = false
  switch (state.filters.predictionType) {
    case 'revenue':
      hasForecastData = !!state.revenueForecast
      break
    case 'order':
      hasForecastData = !!state.orderForecast
      break
    case 'user':
      hasForecastData = !!state.userGrowthForecast
      break
    default:
      hasForecastData = false
  }
  return {
    ...state,
    unreadRecommendationsCount: state.recommendations.filter((r) => r.status === 'new').length,
    highPriorityRecommendationsCount: state.recommendations.filter(
      (r) => r.priority === 'critical' || r.priority === 'high'
    ).length,
    activeModelsCount: state.predictionModels.filter((m) => m.status === 'active').length,
    hasForecastData,
  }
}

/** 对应 Pinia useBIStore('bi') */
export const useBIStore = create<BIStore>()((set, get) => {
  const update = (patch: Partial<BICore>) => set(derive({ ...core(get()), ...patch }))

  return {
    ...derive({
      recommendations: [],
      currentRecommendation: null,
      insights: [],
      optimizationSuggestions: [],
      predictionModels: [],
      currentPredictionModel: null,
      revenueForecast: null,
      orderForecast: null,
      userGrowthForecast: null,
      loading: false,
      recommendationsLoading: false,
      predictionsLoading: false,
      filters: { ...DEFAULT_FILTERS, predictionType: 'revenue' },
      pagination: { ...DEFAULT_PAGINATION },
    }),
    setRecommendations: (list, total) =>
      update({
        recommendations: list,
        pagination:
          total !== undefined ? { ...get().pagination, total } : get().pagination,
      }),
    setCurrentRecommendation: (rec) => update({ currentRecommendation: rec }),
    addRecommendation: (rec) => {
      const index = get().recommendations.findIndex((r) => r.id === rec.id)
      if (index >= 0) {
        const list = [...get().recommendations]
        list[index] = rec
        update({ recommendations: list })
      } else {
        update({ recommendations: [rec, ...get().recommendations] })
      }
    },
    updateRecommendationStatus: (id, status) => {
      const list = get().recommendations.map((r) => (r.id === id ? { ...r, status } : r))
      const current =
        get().currentRecommendation?.id === id
          ? { ...get().currentRecommendation!, status }
          : get().currentRecommendation
      update({ recommendations: list, currentRecommendation: current })
    },
    setInsights: (list) => update({ insights: list }),
    setOptimizationSuggestions: (list) => update({ optimizationSuggestions: list }),
    setPredictionModels: (list) => update({ predictionModels: list }),
    setCurrentPredictionModel: (model) => update({ currentPredictionModel: model }),
    setRevenueForecast: (data) => update({ revenueForecast: data }),
    setOrderForecast: (data) => update({ orderForecast: data }),
    setUserGrowthForecast: (data) => update({ userGrowthForecast: data }),
    setLoading: (value) => update({ loading: value }),
    setRecommendationsLoading: (value) => update({ recommendationsLoading: value }),
    setPredictionsLoading: (value) => update({ predictionsLoading: value }),
    updateFilters: (newFilters) =>
      update({ filters: { ...get().filters, ...newFilters } }),
    updatePagination: (newPagination) =>
      update({ pagination: { ...get().pagination, ...newPagination } }),
    resetFilters: () =>
      update({
        filters: { ...DEFAULT_FILTERS, predictionType: get().filters.predictionType },
        pagination: { ...DEFAULT_PAGINATION },
      }),
    clearCurrentRecommendation: () => update({ currentRecommendation: null }),
    clearForecastData: () =>
      update({ revenueForecast: null, orderForecast: null, userGrowthForecast: null }),
  }
})
