export const safeNumber = (v: any, digits = 0): number => {
  const n = Number(v ?? 0)
  if (!Number.isFinite(n)) return 0
  return digits > 0 ? Number(n.toFixed(digits)) : n
}

export const formatNumber = (v: any, digits = 0): string =>
  safeNumber(v, digits).toLocaleString('zh-CN', { maximumFractionDigits: digits })

export const formatCurrency = (v: any): string =>
  `¥${safeNumber(v, 2).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const formatPercent = (v: any): string => `${safeNumber(v, 2)}%`

export const formatDateTime = (v: any): string => {
  if (!v) return '-'
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return String(v)
  return d.toLocaleString('zh-CN', { hour12: false })
}

export const formatFileSize = (bytes: any): string => {
  const n = Number(bytes ?? 0)
  if (!Number.isFinite(n) || n <= 0) return '-'
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

export const mapToSeries = (map: any): Array<{ name: string; value: number }> => {
  if (!map || typeof map !== 'object') return []
  if (Array.isArray(map)) {
    return map.map((item: any, index: number) => ({
      name: String(item?.name ?? item?.date ?? item?.week ?? item?.month ?? index),
      value: safeNumber(item?.value ?? item?.revenue ?? item?.count ?? item),
    }))
  }
  return Object.entries(map).map(([name, value]) => ({ name, value: safeNumber(value) }))
}

export const extractRecordArray = <T = any>(value: any): T[] => {
  if (Array.isArray(value)) return value as T[]
  if (Array.isArray(value?.records)) return value.records as T[]
  return []
}

export const defaultDateRange = (): { startDate: string; endDate: string } => {
  const end = new Date()
  const start = new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000)
  const fmt = (d: Date) => d.toISOString().slice(0, 10)
  return { startDate: fmt(start), endDate: fmt(end) }
}
