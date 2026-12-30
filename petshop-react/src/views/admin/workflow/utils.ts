export function toList<T = any>(res: any): T[] {
  if (Array.isArray(res)) return res
  if (Array.isArray(res?.content)) return res.content
  if (Array.isArray(res?.records)) return res.records
  if (Array.isArray(res?.list)) return res.list
  if (Array.isArray(res?.data)) return res.data
  return []
}

export function toTotal(res: any, fallback = 0): number {
  if (Array.isArray(res)) return res.length
  const total = Number(res?.total ?? res?.totalCount ?? res?.totalElements)
  return Number.isFinite(total) ? total : fallback
}

export function formatDateTime(value: any): string {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('zh-CN', { hour12: false })
}

export function downloadText(content: string, filename: string, type = 'application/xml;charset=utf-8') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
