/**
 * 用户反馈 API 模块
 * 提供反馈提交、列表获取、状态更新等功能
 */

import { get, post, put } from '@/utils/request'
import type { ApiResponse } from '@/types'

/**
 * 反馈类型
 */
export type FeedbackType = 'bug' | 'suggestion' | 'other'

/**
 * 反馈状态
 */
export type FeedbackStatus = 'pending' | 'processing' | 'resolved' | 'rejected' | 'closed'

/**
 * 反馈优先级
 */
export type FeedbackPriority = 'low' | 'medium' | 'high' | 'critical'

/**
 * 反馈信息
 */
export interface Feedback {
  /** 反馈 ID */
  id: number
  /** 用户 ID */
  userId: number
  /** 反馈类型 */
  type: FeedbackType
  /** 反馈内容 */
  content: string
  /** 反馈图片 */
  images?: string[]
  /** 联系方式 */
  contact?: string
  /** 评分 (1-5) */
  rating?: number
  /** 状态 */
  status: FeedbackStatus
  /** 优先级 */
  priority: FeedbackPriority
  /** 处理人 ID */
  handlerId?: number
  /** 处理人姓名 */
  handlerName?: string
  /** 处理备注 */
  remark?: string
  /** 创建时间 */
  createdAt: string
  /** 更新时间 */
  updatedAt: string
  /** 处理时间 */
  resolvedAt?: string
}

/**
 * 提交反馈请求参数
 */
export interface SubmitFeedbackParams {
  /** 反馈类型 */
  type: FeedbackType
  /** 反馈内容 */
  content: string
  /** 反馈图片 */
  images?: string[]
  /** 联系方式 */
  contact?: string
  /** 评分 */
  rating?: number
}

/**
 * 反馈列表查询参数
 */
export interface FeedbackListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 反馈类型筛选 */
  type?: FeedbackType
  /** 状态筛选 */
  status?: FeedbackStatus
  /** 优先级筛选 */
  priority?: FeedbackPriority
  /** 排序字段 */
  sortBy?: 'createdAt' | 'priority' | 'status'
  /** 排序方向 */
  order?: 'asc' | 'desc'
}

/**
 * 更新反馈状态请求参数
 */
export interface UpdateFeedbackStatusParams {
  /** 反馈 ID */
  feedbackId: number
  /** 新状态 */
  status: FeedbackStatus
  /** 处理备注 */
  remark?: string
}

/**
 * 分配反馈处理人请求参数
 */
export interface AssignFeedbackParams {
  /** 反馈 ID */
  feedbackId: number
  /** 处理人 ID */
  handlerId: number
}

/**
 * 反馈统计信息
 */
export interface FeedbackStats {
  /** 总数 */
  total: number
  /** 待处理数量 */
  pending: number
  /** 处理中数量 */
  processing: number
  /** 已解决数量 */
  resolved: number
  /** 已拒绝数量 */
  rejected: number
  /** 已关闭数量 */
  closed: number
  /** 按类型统计 */
  byType: {
    bug: number
    suggestion: number
    other: number
  }
  /** 按优先级统计 */
  byPriority: {
    low: number
    medium: number
    high: number
    critical: number
  }
}

/**
 * 提交反馈
 * @param params 提交参数
 * @returns 反馈 ID
 */
export function submitFeedback(params: SubmitFeedbackParams): Promise<number> {
  return post<ApiResponse<number>>({
    url: '/api/feedback',
    data: params
  }).then(res => {
    if (typeof res === 'number') {
      return res
    }
    return (res as any).data
  })
}

/**
 * 获取反馈列表
 * @param params 查询参数
 * @returns 反馈列表
 */
export function getFeedbackList(params: FeedbackListParams = {}): Promise<Feedback[]> {
  return get<ApiResponse<Feedback[]>>('/api/feedback/list', params).then(res => {
    return (res as any).data || []
  })
}

/**
 * 获取反馈详情
 * @param id 反馈 ID
 * @returns 反馈详情
 */
export function getFeedbackDetail(id: number): Promise<Feedback> {
  return get<ApiResponse<Feedback>>(`/api/feedback/${id}`).then(res => {
    return (res as any).data
  })
}

/**
 * 更新反馈状态
 * @param params 更新参数
 * @returns 是否成功
 */
export function updateFeedbackStatus(params: UpdateFeedbackStatusParams): Promise<boolean> {
  return put<ApiResponse<boolean>>('/api/feedback/status', params).then(res => {
    return (res as any).data || false
  })
}

/**
 * 分配反馈处理人
 * @param params 分配参数
 * @returns 是否成功
 */
export function assignFeedback(params: AssignFeedbackParams): Promise<boolean> {
  return put<ApiResponse<boolean>>('/api/feedback/assign', params).then(res => {
    return (res as any).data || false
  })
}

/**
 * 删除反馈
 * @param id 反馈 ID
 * @returns 是否成功
 */
export function deleteFeedback(id: number): Promise<boolean> {
  return post<ApiResponse<boolean>>(`/api/feedback/${id}/delete`).then(res => {
    return (res as any).data || false
  })
}

/**
 * 获取反馈统计
 * @returns 统计信息
 */
export function getFeedbackStats(): Promise<FeedbackStats> {
  return get<ApiResponse<FeedbackStats>>('/api/feedback/stats').then(res => {
    return (res as any).data
  })
}

/**
 * 批量更新反馈状态
 * @param feedbackIds 反馈 ID 列表
 * @param status 新状态
 * @returns 是否成功
 */
export function batchUpdateFeedbackStatus(
  feedbackIds: number[],
  status: FeedbackStatus
): Promise<boolean> {
  return put<ApiResponse<boolean>>('/api/feedback/batch/status', {
    feedbackIds,
    status
  }).then(res => {
    return (res as any).data || false
  })
}

/**
 * 导出反馈数据
 * @param params 导出参数
 * @returns 导出文件 URL
 */
export function exportFeedback(params: FeedbackListParams = {}): Promise<string> {
  return post<ApiResponse<string>>('/api/feedback/export', params).then(res => {
    return (res as any).data || ''
  })
}

export default {
  submitFeedback,
  getFeedbackList,
  getFeedbackDetail,
  updateFeedbackStatus,
  assignFeedback,
  deleteFeedback,
  getFeedbackStats,
  batchUpdateFeedbackStatus,
  exportFeedback
}
