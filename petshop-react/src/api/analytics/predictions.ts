import request from '../request'

export interface Prediction {
  predictionType: string
  algorithm: string
  startDate: string
  endDate: string
  predictions: PredictionPoint[]
  modelInfo: ModelInfo
  accuracy: AccuracyMetrics
}

export interface PredictionPoint {
  date: string
  predictedValue: number
  actualValue: number
  confidenceLower: number
  confidenceUpper: number
  error: number
}

export interface ModelInfo {
  algorithm: string
  trainingDataRange: string
  dataPoints: number
  modelParams: string
}

export interface AccuracyMetrics {
  mae: number
  mse: number
  rmse: number
  mape: number
  r2Score: number
}

export function predictRevenue(startDate: string, endDate: string, algorithm?: string) {
  return request.get<Prediction>('/api/analytics/predictions/revenue', {
    params: { startDate, endDate, algorithm: algorithm || 'exponential_smoothing' }
  })
}

export function predictOrders(startDate: string, endDate: string, algorithm?: string) {
  return request.get<Prediction>('/api/analytics/predictions/orders', {
    params: { startDate, endDate, algorithm: algorithm || 'moving_avg' }
  })
}

export function predictUserGrowth(startDate: string, endDate: string, algorithm?: string) {
  return request.get<Prediction>('/api/analytics/predictions/users', {
    params: { startDate, endDate, algorithm: algorithm || 'linear_regression' }
  })
}

export function predictInventory(startDate: string, endDate: string, productId?: number, algorithm?: string) {
  return request.get<Prediction>('/api/analytics/predictions/inventory', {
    params: { startDate, endDate, productId, algorithm: algorithm || 'moving_avg' }
  })
}

export function getAvailableAlgorithms() {
  return request.get<string[]>('/api/analytics/predictions/algorithms')
}

export function getPredictionHistory(predictionType: string, startDate: string, endDate: string) {
  return request.get<Prediction>('/api/analytics/predictions/history', {
    params: { predictionType, startDate, endDate }
  })
}

export function trainModel(predictionType: string, algorithm: string, trainingStartDate: string, trainingEndDate: string) {
  return request.post('/api/analytics/predictions/train', null, {
    params: { predictionType, algorithm, trainingStartDate, trainingEndDate }
  })
}

export function calculateAccuracy(predictionType: string, algorithm: string, testStartDate: string, testEndDate: string) {
  return request.get<number>('/api/analytics/predictions/accuracy', {
    params: { predictionType, algorithm, testStartDate, testEndDate }
  })
}
