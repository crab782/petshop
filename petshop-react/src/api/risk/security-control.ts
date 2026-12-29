import request from '../request'

/**
 * 安全事件类型
 */
export type SecurityEventType = 'unauthorized_access' | 'data_breach' | 'malware' | 'phishing' | 'ddos' | 'brute_force' | 'sql_injection' | 'xss' | 'csrf' | 'other'

/**
 * 安全事件级别
 */
export type SecurityEventLevel = 'low' | 'medium' | 'high' | 'critical'

/**
 * 安全事件状态
 */
export type SecurityEventStatus = 'pending' | 'investigating' | 'contained' | 'resolved' | 'closed'

/**
 * 安全事件
 */
export interface SecurityEvent {
  id: number
  eventType: SecurityEventType
  eventName: string
  eventLevel: SecurityEventLevel
  eventDescription: string
  affectedSystem: string
  affectedData?: string
  sourceIp?: string
  targetUrl?: string
  status: SecurityEventStatus
  evidence: string
  handlerId?: number
  handlerName?: string
  handleResult?: string
  resolveTime?: string
  createTime: string
  updateTime: string
}

/**
 * 登录记录
 */
export interface LoginRecord {
  id: number
  userId: number
  userName: string
  userType: 'user' | 'merchant' | 'admin'
  loginType: 'password' | 'sms' | 'email' | 'oauth' | 'other'
  loginStatus: 'success' | 'failed'
  failReason?: string
  ipAddress: string
  ipLocation?: string
  deviceType?: string
  deviceInfo?: string
  browserInfo?: string
  loginTime: string
}

/**
 * 攻击检测类型
 */
export type AttackType = 'sql_injection' | 'xss' | 'csrf' | 'rce' | 'file_upload' | 'path_traversal' | 'ddos' | 'brute_force' | 'crawler' | 'scanner' | 'other'

/**
 * 攻击检测记录
 */
export interface AttackDetection {
  id: number
  attackType: AttackType
  attackDescription: string
  sourceIp: string
  ipLocation?: string
  targetUrl: string
  requestMethod?: string
  requestParams?: string
  attackPayload?: string
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  action: 'detected' | 'blocked' | 'ignored'
  ruleId?: number
  ruleName?: string
  userId?: number
  userName?: string
  createTime: string
}

/**
 * 漏洞类型
 */
export type VulnerabilityType = 'sql_injection' | 'xss' | 'csrf' | 'rce' | 'file_upload' | 'path_traversal' | 'information_disclosure' | 'security_misconfiguration' | 'outdated_component' | 'other'

/**
 * 漏洞级别
 */
export type VulnerabilityLevel = 'low' | 'medium' | 'high' | 'critical'

/**
 * 漏洞信息
 */
export interface Vulnerability {
  id: number
  vulnerabilityType: VulnerabilityType
  vulnerabilityName: string
  vulnerabilityLevel: VulnerabilityLevel
  vulnerabilityDescription: string
  affectedSystem: string
  affectedVersion?: string
  cveId?: string
  cvssScore?: number
  discoverySource: 'scan' | 'report' | 'monitor' | 'other'
  status: 'pending' | 'fixing' | 'fixed' | 'wont_fix' | 'false_positive'
  fixSuggestion?: string
  fixPlan?: string
  fixTime?: string
  verifierId?: number
  verifierName?: string
  verifyTime?: string
  reporterId?: number
  reporterName?: string
  createTime: string
  updateTime: string
}

/**
 * 分页参数
 */
export interface PaginationParams {
  page?: number
  pageSize?: number
  keyword?: string
  eventType?: string
  status?: string
  level?: string
  attackType?: string
  vulnerabilityType?: string
  startDate?: string
  endDate?: string
}

/**
 * 安全事件列表
 * @param params 查询参数
 * @returns 安全事件列表
 */
export const getSecurityEventList = (params?: PaginationParams) => {
  return request.get<SecurityEvent[]>('/api/admin/risk/security/event/list', { params })
}

/**
 * 安全事件详情
 * @param id 事件 ID
 * @returns 安全事件详情
 */
export const getSecurityEventDetail = (id: number) => {
  return request.get<SecurityEvent>(`/api/admin/risk/security/event/${id}`)
}

/**
 * 处理安全事件
 * @param id 事件 ID
 * @param data 处理数据
 * @returns 处理结果
 */
export const handleSecurityEvent = (id: number, data: {
  status: SecurityEventStatus
  handleResult: string
}) => {
  return request.put<SecurityEvent>(`/api/admin/risk/security/event/${id}/handle`, data)
}

/**
 * 批量处理安全事件
 * @param ids 事件 ID 列表
 * @param data 处理数据
 * @returns 处理结果
 */
export const batchHandleSecurityEvents = (ids: number[], data: {
  status: SecurityEventStatus
  handleResult: string
}) => {
  return request.put('/api/admin/risk/security/event/batch/handle', { ids, ...data })
}

/**
 * 登录记录列表
 * @param params 查询参数
 * @returns 登录记录列表
 */
export const getLoginRecordList = (params?: {
  page?: number
  pageSize?: number
  userName?: string
  userType?: string
  loginStatus?: string
  ipAddress?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<LoginRecord[]>('/api/admin/risk/security/login-record/list', { params })
}

/**
 * 登录记录详情
 * @param id 记录 ID
 * @returns 登录记录详情
 */
export const getLoginRecordDetail = (id: number) => {
  return request.get<LoginRecord>(`/api/admin/risk/security/login-record/${id}`)
}

/**
 * 攻击检测记录列表
 * @param params 查询参数
 * @returns 攻击检测记录列表
 */
export const getAttackDetectionList = (params?: {
  page?: number
  pageSize?: number
  attackType?: string
  sourceIp?: string
  action?: string
  riskLevel?: string
  startDate?: string
  endDate?: string
}) => {
  return request.get<AttackDetection[]>('/api/admin/risk/security/attack-detection/list', { params })
}

/**
 * 攻击检测记录详情
 * @param id 记录 ID
 * @returns 攻击检测记录详情
 */
export const getAttackDetectionDetail = (id: number) => {
  return request.get<AttackDetection>(`/api/admin/risk/security/attack-detection/${id}`)
}

/**
 * 添加 IP 黑名单
 * @param ipAddress IP 地址
 * @param reason 封禁原因
 * @param duration 封禁时长（分钟）
 * @returns 处理结果
 */
export const addIpBlacklist = (ipAddress: string, reason: string, duration?: number) => {
  return request.post('/api/admin/risk/security/ip-blacklist', {
    ipAddress,
    reason,
    duration
  })
}

/**
 * 移除 IP 黑名单
 * @param ipAddress IP 地址
 * @returns 处理结果
 */
export const removeIpBlacklist = (ipAddress: string) => {
  return request.delete(`/api/admin/risk/security/ip-blacklist/${ipAddress}`)
}

/**
 * 漏洞列表
 * @param params 查询参数
 * @returns 漏洞列表
 */
export const getVulnerabilityList = (params?: PaginationParams) => {
  return request.get<Vulnerability[]>('/api/admin/risk/security/vulnerability/list', { params })
}

/**
 * 漏洞详情
 * @param id 漏洞 ID
 * @returns 漏洞详情
 */
export const getVulnerabilityDetail = (id: number) => {
  return request.get<Vulnerability>(`/api/admin/risk/security/vulnerability/${id}`)
}

/**
 * 创建漏洞记录
 * @param data 漏洞数据
 * @returns 创建的漏洞
 */
export const createVulnerability = (data: Partial<Vulnerability>) => {
  return request.post<Vulnerability>('/api/admin/risk/security/vulnerability', data)
}

/**
 * 更新漏洞信息
 * @param id 漏洞 ID
 * @param data 漏洞数据
 * @returns 更新后的漏洞
 */
export const updateVulnerability = (id: number, data: Partial<Vulnerability>) => {
  return request.put<Vulnerability>(`/api/admin/risk/security/vulnerability/${id}`, data)
}

/**
 * 更新漏洞状态
 * @param id 漏洞 ID
 * @param status 状态
 * @param fixPlan 修复计划
 * @returns 更新后的漏洞
 */
export const updateVulnerabilityStatus = (id: number, status: Vulnerability['status'], fixPlan?: string) => {
  return request.put<Vulnerability>(`/api/admin/risk/security/vulnerability/${id}/status`, {
    status,
    fixPlan
  })
}

/**
 * 验证漏洞修复
 * @param id 漏洞 ID
 * @param data 验证数据
 * @returns 验证结果
 */
export const verifyVulnerabilityFix = (id: number, data: {
  verifyResult: 'fixed' | 'not_fixed'
  verifyComment?: string
}) => {
  return request.put<Vulnerability>(`/api/admin/risk/security/vulnerability/${id}/verify`, data)
}

/**
 * 安全事件统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getSecurityEventStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalEvents: number
    pendingEvents: number
    investigatingEvents: number
    resolvedEvents: number
    eventLevelDistribution: Record<string, number>
    eventTypeDistribution: Record<string, number>
    trendData: Array<{
      date: string
      count: number
    }>
  }>('/api/admin/risk/security/event-statistics', { params })
}

/**
 * 攻击检测统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getAttackDetectionStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalAttacks: number
    blockedAttacks: number
    detectedAttacks: number
    attackTypeDistribution: Record<string, number>
    topSourceIps: Array<{
      ip: string
      count: number
      location?: string
    }>
    trendData: Array<{
      date: string
      count: number
    }>
  }>('/api/admin/risk/security/attack-statistics', { params })
}

/**
 * 漏洞统计
 * @param params 统计参数
 * @returns 统计数据
 */
export const getVulnerabilityStatistics = (params?: {
  startDate?: string
  endDate?: string
}) => {
  return request.get<{
    totalVulnerabilities: number
    pendingVulnerabilities: number
    fixingVulnerabilities: number
    fixedVulnerabilities: number
    vulnerabilityLevelDistribution: Record<string, number>
    vulnerabilityTypeDistribution: Record<string, number>
    avgFixDays: number
  }>('/api/admin/risk/security/vulnerability-statistics', { params })
}

/**
 * 导出安全报告
 * @param params 导出参数
 * @returns 导出的文件
 */
export const exportSecurityReport = (params?: {
  startDate?: string
  endDate?: string
  reportType?: 'event' | 'attack' | 'vulnerability' | 'all'
}) => {
  return request.get<Blob>('/api/admin/risk/security/report/export', {
    params,
    responseType: 'blob'
  })
}
