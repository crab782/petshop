import request from '../request'

export type PredictionMap = Record<string, any>

export const predictSalesTrend = (params: {
  startDate: string
  endDate: string
  period: string
}) => request.get<PredictionMap>('/api/admin/bi/predictions/sales', { params })

export const predictUserDemand = (params: {
  category: string
  months: number
}) => request.get<PredictionMap>('/api/admin/bi/predictions/demand', { params })

export const predictMarketTrend = (params: { industry: string }) =>
  request.get<PredictionMap>('/api/admin/bi/predictions/trend', { params })

export const predictSeasonalFluctuation = (params: { productType: string }) =>
  request.get<PredictionMap>('/api/admin/bi/predictions/seasonal', { params })

export const trainPredictionModel = () =>
  request.post('/api/admin/bi/predictions/train')

export const getPredictionModelStatus = () =>
  request.get<PredictionMap>('/api/admin/bi/predictions/model/status')
