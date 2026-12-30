import { Badge } from '@/components/ui/Badge'

export const toList = (res: any): any[] => {
  if (Array.isArray(res)) return res
  return res?.records ?? res?.list ?? res?.data ?? res?.rows ?? res?.items ?? []
}

export const toTotal = (res: any, fallback: number): number =>
  Array.isArray(res)
    ? res.length
    : Number(res?.total ?? res?.totalCount ?? res?.totalElements ?? fallback ?? 0)

export const safeNumber = (v: any, digits = 0): number => {
  const n = Number(v ?? 0)
  if (!Number.isFinite(n)) return 0
  return digits > 0 ? Number(n.toFixed(digits)) : n
}

export const formatNumber = (v: any, digits = 0): string =>
  safeNumber(v, digits).toLocaleString('zh-CN', { maximumFractionDigits: digits })

export const formatCurrency = (v: any): string =>
  `¥${safeNumber(v, 2).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const formatDateTime = (v: any): string => {
  if (!v) return '-'
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return String(v)
  return d.toLocaleString('zh-CN', { hour12: false })
}

export const extractMapRows = (data: any): any[] => {
  if (!data || typeof data !== 'object') return []
  if (Array.isArray(data)) return data
  for (const key of ['records', 'list', 'data', 'rows', 'items', 'results']) {
    if (Array.isArray((data as any)[key])) return (data as any)[key]
  }
  for (const v of Object.values(data)) {
    if (Array.isArray(v) && v.length > 0 && typeof v[0] === 'object') return v
  }
  return []
}

export const exportCsv = (filename: string, headers: string[], rows: any[][]) => {
  const csv = [headers, ...rows]
    .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export const downloadBlob = (blob: any, filename: string) => {
  const file = blob instanceof Blob ? blob : new Blob([blob])
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export const StatusBadge = ({ value }: { value: any }) => {
  const text = String(value ?? '-')
  const danger = /failed|error|inactive|disabled|critical|high|rejected|未处理|失败|异常|停用|禁用|高风险/i.test(text)
  const ok = /active|success|completed|enabled|normal|true|resolved|已处理|成功|正常|启用/i.test(text)
  return <Badge variant={danger ? 'destructive' : ok ? 'default' : 'secondary'}>{text}</Badge>
}

export const MapDataTable = ({ title, data }: { title: string; data: any }) => {
  const rows = extractMapRows(data)
  if (rows.length > 0) {
    const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r || {})))).slice(0, 12)
    return (
      <div className="space-y-2">
        <div className="text-sm font-medium">{title}</div>
        <div className="overflow-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                {keys.map((k) => (
                  <th key={k} className="px-3 py-2 text-left font-medium">{k}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row, i) => (
                <tr key={i}>
                  {keys.map((k) => (
                    <td key={k} className="px-3 py-2">{typeof row?.[k] === 'object' ? JSON.stringify(row?.[k]) : String(row?.[k] ?? '-')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }
  const entries = data && typeof data === 'object' && !Array.isArray(data) ? Object.entries(data) : []
  if (entries.length === 0) {
    return (
      <div className="space-y-2">
        <div className="text-sm font-medium">{title}</div>
        <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">暂无数据</div>
      </div>
    )
  }
  return (
    <div className="space-y-2">
      <div className="text-sm font-medium">{title}</div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {entries.map(([k, v]) => (
          <div key={k} className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">{k}</div>
            <div className="mt-1 break-all text-sm">{typeof v === 'object' ? JSON.stringify(v) : String(v ?? '-')}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
