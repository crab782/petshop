export interface BiWsEnvelope<T> {
  data: T
}

declare const biWebSocketClient: {
  connect(token: string, baseUrl?: string): Promise<unknown>
  disconnect(): void
  unsubscribeAll(): void
  subscribeMetrics(callback: (payload: BiWsEnvelope<Record<string, number | string>>) => void): () => void
  subscribeAlerts(callback: (payload: BiWsEnvelope<{ id: number; alertLevel: string; title: string; message: string }>) => void): () => void
  subscribeRegionData(callback: (payload: BiWsEnvelope<{ regionDistribution?: Record<string, number> }>) => void): () => void
  subscribeRanking(callback: (payload: BiWsEnvelope<{ merchantName: string; orderCount: number; revenue: number }[]>) => void): () => void
}

export default biWebSocketClient
