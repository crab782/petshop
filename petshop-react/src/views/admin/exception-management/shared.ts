export type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'

export const toList = (res: any): any[] => {
  if (Array.isArray(res)) return res
  return res?.records ?? res?.list ?? res?.data ?? res?.rows ?? res?.items ?? []
}

export const toTotal = (res: any, fallback: number): number => {
  if (Array.isArray(res)) return res.length
  const total = Number(res?.total ?? res?.totalCount ?? res?.totalElements ?? fallback ?? 0)
  return Number.isFinite(total) ? total : fallback
}

export const formatDateTime = (value: any): string => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('zh-CN', { hour12: false })
}

export const toDateStart = (date: string): string | undefined => (date ? `${date}T00:00:00` : undefined)
export const toDateEnd = (date: string): string | undefined => (date ? `${date}T23:59:59` : undefined)

export const exceptionStatusOptions: Array<{ value: string; label: string; variant: BadgeVariant }> = [
  { value: 'PENDING', label: '待处理', variant: 'warning' },
  { value: 'PROCESSING', label: '处理中', variant: 'default' },
  { value: 'RESOLVED', label: '已解决', variant: 'success' },
  { value: 'CLOSED', label: '已关闭', variant: 'secondary' },
  { value: 'ESCALATED', label: '已升级', variant: 'destructive' },
]

export const exceptionLevelOptions: Array<{ value: number; label: string; variant: BadgeVariant }> = [
  { value: 1, label: '信息', variant: 'secondary' },
  { value: 2, label: '警告', variant: 'warning' },
  { value: 3, label: '错误', variant: 'destructive' },
  { value: 4, label: '严重', variant: 'destructive' },
]

export const exceptionTypeOptions: Array<{ value: number; label: string; category: string }> = [
  { value: 1001, label: '订单创建异常', category: 'order' },
  { value: 1002, label: '订单支付异常', category: 'order' },
  { value: 1003, label: '订单发货异常', category: 'order' },
  { value: 1004, label: '订单收货异常', category: 'order' },
  { value: 1005, label: '订单取消异常', category: 'order' },
  { value: 1006, label: '订单退款异常', category: 'order' },
  { value: 2001, label: '服务质量异常', category: 'service' },
  { value: 2002, label: '服务人员异常', category: 'service' },
  { value: 2003, label: '服务排期异常', category: 'service' },
  { value: 2004, label: '服务未履约', category: 'service' },
  { value: 2005, label: '服务完成异常', category: 'service' },
  { value: 3001, label: '商品质量异常', category: 'product' },
  { value: 3002, label: '商品过期异常', category: 'product' },
  { value: 3003, label: '商品临期异常', category: 'product' },
  { value: 3004, label: '商品召回异常', category: 'product' },
  { value: 3005, label: '商品库存异常', category: 'product' },
  { value: 3006, label: '商品破损异常', category: 'product' },
  { value: 4001, label: '系统崩溃', category: 'system' },
  { value: 4002, label: '系统超时', category: 'system' },
  { value: 4003, label: '数据库异常', category: 'system' },
  { value: 4004, label: '缓存异常', category: 'system' },
  { value: 4005, label: '网络异常', category: 'system' },
  { value: 4006, label: '接口异常', category: 'system' },
  { value: 4007, label: '数据丢失', category: 'system' },
  { value: 5001, label: '支付失败', category: 'payment' },
  { value: 5002, label: '支付超时', category: 'payment' },
  { value: 5003, label: '退款异常', category: 'payment' },
  { value: 5004, label: '支付验证异常', category: 'payment' },
  { value: 6001, label: '物流延误', category: 'logistics' },
  { value: 6002, label: '物流丢失', category: 'logistics' },
  { value: 6003, label: '物流破损', category: 'logistics' },
  { value: 6004, label: '物流错误', category: 'logistics' },
  { value: 7001, label: '用户账户异常', category: 'user' },
  { value: 7002, label: '用户权限异常', category: 'user' },
  { value: 7003, label: '用户验证异常', category: 'user' },
  { value: 8001, label: '商家审核异常', category: 'merchant' },
  { value: 8002, label: '商家违规异常', category: 'merchant' },
  { value: 8003, label: '商家关停异常', category: 'merchant' },
  { value: 9999, label: '未知异常', category: 'other' },
]

export const exceptionTypeLabel = (type: any): string => {
  if (type === null || type === undefined || type === '') return '-'
  const num = Number(type)
  if (Number.isFinite(num)) {
    const option = exceptionTypeOptions.find((item) => item.value === num)
    if (option) return option.label
    if (String(type).length === 4 && num >= 1001 && num <= 9999) return `异常类型 ${num}`
  }
  const legacyMap: Record<string, string> = {
    system: '系统异常',
    business: '业务异常',
    data: '数据异常',
    security: '安全异常',
    performance: '性能异常',
    other: '其他异常',
  }
  return legacyMap[String(type)] ?? String(type)
}

export const exceptionLevelLabel = (level: any): string => {
  if (level === null || level === undefined || level === '') return '-'
  const num = Number(level)
  if (Number.isFinite(num)) {
    const option = exceptionLevelOptions.find((item) => item.value === num)
    if (option) return option.label
  }
  const legacyMap: Record<string, string> = {
    critical: '严重',
    major: '主要',
    minor: '次要',
    warning: '警告',
    info: '提示',
    error: '错误',
  }
  return legacyMap[String(level)] ?? String(level)
}

export const exceptionStatusLabel = (status: any): string => {
  if (!status) return '-'
  const key = String(status).toUpperCase()
  const option = exceptionStatusOptions.find((item) => item.value === key)
  return option?.label ?? String(status)
}

export const exceptionStatusVariant = (status: any): BadgeVariant => {
  const key = String(status ?? '').toUpperCase()
  const option = exceptionStatusOptions.find((item) => item.value === key)
  if (option) return option.variant
  const legacyMap: Record<string, BadgeVariant> = {
    pending: 'warning',
    processing: 'default',
    resolved: 'success',
    closed: 'secondary',
    escalated: 'destructive',
    ignored: 'secondary',
  }
  return legacyMap[String(status ?? '').toLowerCase()] ?? 'secondary'
}

export const exceptionLevelVariant = (level: any): BadgeVariant => {
  const num = Number(level)
  if (Number.isFinite(num)) {
    return exceptionLevelOptions.find((item) => item.value === num)?.variant ?? 'secondary'
  }
  const legacyMap: Record<string, BadgeVariant> = {
    critical: 'destructive',
    major: 'warning',
    minor: 'secondary',
    warning: 'warning',
    info: 'secondary',
  }
  return legacyMap[String(level ?? '').toLowerCase()] ?? 'secondary'
}

const base64ToBytes = (base64: string): Uint8Array => {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export const downloadExportData = (data: any, filename: string, mime = 'text/csv;charset=utf-8') => {
  let blob: Blob
  if (data instanceof Blob) {
    blob = data
  } else if (Array.isArray(data)) {
    blob = new Blob([new Uint8Array(data)], { type: mime })
  } else if (typeof data === 'string') {
    try {
      blob = new Blob([base64ToBytes(data)], { type: mime })
    } catch {
      blob = new Blob([data], { type: mime })
    }
  } else if (data instanceof ArrayBuffer) {
    blob = new Blob([data], { type: mime })
  } else {
    throw new Error('导出数据格式不正确')
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
