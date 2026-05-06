import { get, post } from '@/utils/request'

/**
 * 风险类型
 */
export type RiskType = 'content' | 'transaction' | 'data' | 'qualification' | 'security'

/**
 * 风险等级
 */
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

/**
 * 风险列表参数
 */
export interface RiskListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 风险类型 */
  type?: RiskType
  /** 风险等级 */
  level?: RiskLevel
  /** 状态：pending/handled/ignored */
  status?: string
  /** 开始日期 */
  startDate?: string
  /** 结束日期 */
  endDate?: string
  /** 关键词搜索 */
  keyword?: string
}

/**
 * 风险信息
 */
export interface RiskInfo {
  /** 风险 ID */
  id: number
  /** 风险类型 */
  type: RiskType
  /** 风险类型名称 */
  typeName: string
  /** 风险等级 */
  level: RiskLevel
  /** 风险等级名称 */
  levelName: string
  /** 风险标题 */
  title: string
  /** 风险描述 */
  description: string
  /** 风险对象类型：user/merchant/order/product */
  objectType: string
  /** 风险对象 ID */
  objectId: number
  /** 风险对象名称 */
  objectName: string
  /** 风险状态：pending/handled/ignored */
  status: string
  /** 风险状态名称 */
  statusName: string
  /** 风险分数 */
  score: number
  /** 触发规则 */
  triggerRule: string
  /** 证据数据 */
  evidence: string
  /** 处理人 ID */
  handlerId?: number
  /** 处理人姓名 */
  handlerName?: string
  /** 处理时间 */
  handleTime?: string
  /** 处理备注 */
  handleRemark?: string
  /** 创建时间 */
  createTime: string
  /** 更新时间 */
  updateTime: string
}

/**
 * 风险列表响应
 */
export interface RiskListResponse {
  /** 风险列表 */
  list: RiskInfo[]
  /** 总数 */
  total: number
}

/**
 * 风险详情响应
 */
export interface RiskDetailResponse {
  /** 风险信息 */
  risk: RiskInfo
  /** 风险历史 */
  history: Array<{
    time: string
    action: string
    operator: string
    remark: string
  }>
  /** 相关数据 */
  relatedData: Record<string, any>
}

/**
 * 风险统计参数
 */
export interface RiskStatsParams {
  /** 开始日期 */
  startDate?: string
  /** 结束日期 */
  endDate?: string
  /** 时间维度：day/week/month */
  dimension?: string
}

/**
 * 风险统计数据
 */
export interface RiskStatsData {
  /** 总风险数 */
  totalRisks: number
  /** 待处理风险数 */
  pendingRisks: number
  /** 已处理风险数 */
  handledRisks: number
  /** 已忽略风险数 */
  ignoredRisks: number
  /** 风险趋势数据 */
  trendData: Array<{
    date: string
    count: number
    handledCount: number
  }>
  /** 风险类型分布 */
  typeDistribution: Array<{
    type: string
    typeName: string
    count: number
    percentage: number
  }>
  /** 风险等级分布 */
  levelDistribution: Array<{
    level: string
    levelName: string
    count: number
    percentage: number
  }>
  /** 处理率 */
  handleRate: number
  /** 平均处理时长（小时） */
  avgHandleTime: number
}

/**
 * 处理风险参数
 */
export interface HandleRiskParams {
  /** 风险 ID */
  riskId: number
  /** 操作：handle/ignore */
  action: string
  /** 处理备注 */
  remark?: string
}

/**
 * 获取风险列表
 */
export function getRiskList(params?: RiskListParams) {
  return get<RiskListResponse>('/api/admin/risk/list', params)
}

/**
 * 获取风险详情
 */
export function getRiskDetail(riskId: number) {
  return get<RiskDetailResponse>(`/api/admin/risk/detail/${riskId}`)
}

/**
 * 处理风险
 */
export function handleRisk(data: HandleRiskParams) {
  return post('/api/admin/risk/handle', data)
}

/**
 * 获取风险统计
 */
export function getRiskStats(params?: RiskStatsParams) {
  return get<RiskStatsData>('/api/admin/risk/stats', params)
}
