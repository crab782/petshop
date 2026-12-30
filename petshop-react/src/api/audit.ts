import request from '@/api/request';

// ==================== 操作日志 ====================

export interface OperationLogQuery {
  operatorId?: number;
  operatorName?: string;
  operationType?: string;
  operationModule?: string;
  requestUrl?: string;
  ipAddress?: string;
  status?: string;
  startTime?: string;
  endTime?: string;
  pageNum?: number;
  pageSize?: number;
}

export interface OperationLogItem {
  id: number;
  operatorId?: number;
  operatorName?: string;
  operationType?: string;
  operationModule?: string;
  operationTargetId?: number;
  operationTargetName?: string;
  operationDescription?: string;
  requestUrl?: string;
  requestMethod?: string;
  requestParams?: string;
  responseCode?: number;
  beforeData?: string;
  afterData?: string;
  diffData?: string;
  ipAddress?: string;
  ipLocation?: string;
  userAgent?: string;
  sessionId?: string;
  executionTime?: number;
  status?: string;
  errorMessage?: string;
  createdAt?: string;
  [key: string]: any;
}

export interface OperationLogPageResult {
  list?: OperationLogItem[];
  total?: number;
  [key: string]: any;
}

export interface OperationLogStats {
  totalCount?: number;
  successCount?: number;
  failureCount?: number;
  successRate?: number;
  avgExecutionTime?: number;
  [key: string]: any;
}

/**
 * 分页查询操作日志 GET /api/admin/audit/operation-log/page
 */
export function getOperationLogPage(params: OperationLogQuery) {
  return request.get<OperationLogPageResult>('/api/admin/audit/operation-log/page', { params });
}

/**
 * 获取操作日志统计 GET /api/admin/audit/operation-log/stats
 */
export function getOperationLogStats(params?: OperationLogQuery) {
  return request.get<OperationLogStats>('/api/admin/audit/operation-log/stats', { params });
}

/**
 * 导出操作日志（返回日志列表）GET /api/admin/audit/operation-log/export
 */
export function exportOperationLog(params: OperationLogQuery) {
  return request.get<OperationLogItem[]>('/api/admin/audit/operation-log/export', { params });
}

// ==================== 登录日志 ====================

/**
 * 分页查询登录日志
 */
export function getLoginLogPage(params: any) {
  return request({
    url: '/api/admin/audit/login-log/page',
    method: 'get',
    params,
  });
}

/**
 * 获取登录日志统计
 */
export function getLoginLogStats(params: any) {
  return request({
    url: '/api/admin/audit/login-log/stats',
    method: 'get',
    params,
  });
}

/**
 * 导出登录日志
 */
export function exportLoginLog(params: any) {
  return request({
    url: '/api/admin/audit/login-log/export',
    method: 'get',
    params,
  });
}

// ==================== API 审计日志 ====================

/**
 * 分页查询 API 日志
 */
export function getApiLogPage(params: any) {
  return request({
    url: '/api/admin/audit/api-log/page',
    method: 'get',
    params,
  });
}

/**
 * 获取 API 日志统计
 */
export function getApiLogStats(params: any) {
  return request({
    url: '/api/admin/audit/api-log/stats',
    method: 'get',
    params,
  });
}

/**
 * 导出 API 日志
 */
export function exportApiLog(params: any) {
  return request({
    url: '/api/admin/audit/api-log/export',
    method: 'get',
    params,
  });
}

// ==================== 安全告警 ====================

/**
 * 分页查询安全告警
 */
export function getSecurityAlertPage(params: any) {
  return request({
    url: '/api/admin/audit/security-alert/page',
    method: 'get',
    params,
  });
}

/**
 * 获取安全告警统计
 */
export function getSecurityAlertStats(params: any) {
  return request({
    url: '/api/admin/audit/security-alert/stats',
    method: 'get',
    params,
  });
}

/**
 * 获取告警详情
 */
export function getSecurityAlertDetail(id: number) {
  return request({
    url: `/api/admin/audit/security-alert/${id}`,
    method: 'get',
  });
}

/**
 * 处理安全告警
 */
export function handleSecurityAlert(id: number, handleResult: string) {
  return request({
    url: `/api/admin/audit/security-alert/handle/${id}`,
    method: 'post',
    params: { handleResult },
  });
}

/**
 * 忽略安全告警
 */
export function ignoreSecurityAlert(id: number) {
  return request({
    url: `/api/admin/audit/security-alert/ignore/${id}`,
    method: 'post',
  });
}

/**
 * 创建安全告警
 */
export function createSecurityAlert(data: any) {
  return request({
    url: '/api/admin/audit/security-alert',
    method: 'post',
    data,
  });
}

// ==================== IP 黑名单 ====================

/**
 * 分页查询 IP 黑名单
 */
export function getIpBlacklistPage(params: any) {
  return request({
    url: '/api/admin/audit/ip-blacklist/page',
    method: 'get',
    params,
  });
}

/**
 * 获取黑名单详情
 */
export function getIpBlacklistDetail(id: number) {
  return request({
    url: `/api/admin/audit/ip-blacklist/${id}`,
    method: 'get',
  });
}

/**
 * 添加到黑名单
 */
export function addToIpBlacklist(data: any) {
  return request({
    url: '/api/admin/audit/ip-blacklist',
    method: 'post',
    data,
  });
}

/**
 * 更新黑名单
 */
export function updateIpBlacklist(id: number, data: any) {
  return request({
    url: `/api/admin/audit/ip-blacklist/${id}`,
    method: 'put',
    data,
  });
}

/**
 * 从黑名单移除
 */
export function removeFromIpBlacklist(id: number) {
  return request({
    url: `/api/admin/audit/ip-blacklist/${id}`,
    method: 'delete',
  });
}

/**
 * 启用/禁用黑名单
 */
export function toggleIpBlacklist(id: number, enabled: boolean) {
  return request({
    url: `/api/admin/audit/ip-blacklist/${id}/toggle`,
    method: 'put',
    params: { enabled },
  });
}

/**
 * 检查 IP 是否在黑名单中
 */
export function checkIpInBlacklist(ip: string) {
  return request({
    url: `/api/admin/audit/ip-blacklist/check/${ip}`,
    method: 'get',
  });
}

// ==================== 限流配置 ====================

/**
 * 分页查询限流配置
 */
export function getRateLimitConfigPage(params: any) {
  return request({
    url: '/api/admin/audit/rate-limit-config/page',
    method: 'get',
    params,
  });
}

/**
 * 获取限流配置详情
 */
export function getRateLimitConfigDetail(id: number) {
  return request({
    url: `/api/admin/audit/rate-limit-config/${id}`,
    method: 'get',
  });
}

/**
 * 创建限流配置
 */
export function createRateLimitConfig(data: any) {
  return request({
    url: '/api/admin/audit/rate-limit-config',
    method: 'post',
    data,
  });
}

/**
 * 更新限流配置
 */
export function updateRateLimitConfig(id: number, data: any) {
  return request({
    url: `/api/admin/audit/rate-limit-config/${id}`,
    method: 'put',
    data,
  });
}

/**
 * 删除限流配置
 */
export function deleteRateLimitConfig(id: number) {
  return request({
    url: `/api/admin/audit/rate-limit-config/${id}`,
    method: 'delete',
  });
}

/**
 * 启用/禁用限流配置
 */
export function toggleRateLimitConfig(id: number, enabled: boolean) {
  return request({
    url: `/api/admin/audit/rate-limit-config/${id}/toggle`,
    method: 'put',
    params: { enabled },
  });
}

/**
 * 获取所有启用的限流配置
 */
export function getEnabledRateLimitConfigs() {
  return request({
    url: '/api/admin/audit/rate-limit-config/enabled',
    method: 'get',
  });
}

// ==================== 审计仪表盘 ====================

/**
 * 获取审计概览数据
 */
export function getAuditOverview() {
  return request({
    url: '/api/admin/audit/dashboard/overview',
    method: 'get',
  });
}

/**
 * 获取详细统计数据
 */
export function getAuditStats(type?: string) {
  return request({
    url: '/api/admin/audit/dashboard/stats',
    method: 'get',
    params: { type },
  });
}
