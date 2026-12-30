import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Download } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import { DataPagination } from '@/components/business/DataPagination'

export type FilterField = {
  key: string
  label: string
  type?: 'text' | 'select' | 'date'
  options?: { label: string; value: string }[]
  placeholder?: string
}

export type Column = {
  key: string
  label: string
  render?: (row: any) => any
}

export type HandleField = {
  key: string
  label: string
  type?: 'text' | 'textarea' | 'select'
  options?: { label: string; value: string }[]
  required?: boolean
}

export type HandleConfig = {
  label?: string
  title?: string
  fields: HandleField[]
  submit: (row: any, values: Record<string, string>) => Promise<any>
}

type Props = {
  title: string
  fetcher: (params: Record<string, any>) => Promise<any>
  statFetcher?: () => Promise<any>
  statKeys?: { key: string; label: string }[]
  filters?: FilterField[]
  columns: Column[]
  detailFields?: { key: string; label: string }[]
  handleConfig?: HandleConfig
  batchHandle?: { label: string; submit: (ids: number[], values: Record<string, string>) => Promise<any>; fields?: HandleField[] }
  rowActions?: { label: string; onClick: (row: any) => Promise<any> | any }[]
  exportName?: string
  exportKeys?: { key: string; label: string }[]
  emptyHint?: string
}

export const toList = (res: any): any[] => {
  if (Array.isArray(res)) return res
  return res?.list ?? res?.records ?? res?.data ?? res?.rows ?? []
}
export const toTotal = (res: any, fallback: number): number =>
  Array.isArray(res) ? res.length : Number(res?.total ?? res?.totalCount ?? res?.totalElements ?? fallback)

export const exportCsv = (filename: string, headers: string[], rows: any[][]) => {
  const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export const getVal = (row: any, key: string) => {
  const keys = key.split('.')
  let val = row
  for (const k of keys) val = val?.[k]
  return val ?? ''
}

export function StatusBadge({ value }: { value: any }) {
  const text = String(value ?? '-')
  const danger = /pending|rejected|high|critical|failed|blocked|fake|false|异常|失败|高|待/.test(text)
  const ok = /approved|completed|resolved|enabled|normal|passed|true|已|正常|通过|启用/.test(text)
  return <Badge variant={danger ? 'destructive' : ok ? 'default' : 'secondary'}>{text}</Badge>
}

const emptyValues = (fields: HandleField[]) => {
  const obj: Record<string, string> = {}
  fields.forEach((f) => { obj[f.key] = f.type === 'select' ? f.options?.[0]?.value ?? '' : '' })
  return obj
}

export default function RiskListPage(props: Props) {
  const { title, fetcher, statFetcher, statKeys, filters = [], columns, detailFields, handleConfig, batchHandle, rowActions, exportName, exportKeys, emptyHint } = props
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [stats, setStats] = useState<any>({})
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {}
    filters.forEach((f) => { init[f.key] = '' })
    return init
  })
  const [applied, setApplied] = useState<Record<string, string>>({})
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [detail, setDetail] = useState<any>(null)
  const [handleTarget, setHandleTarget] = useState<any>(null)
  const [handleValues, setHandleValues] = useState<Record<string, string>>({})
  const [batchOpen, setBatchOpen] = useState(false)
  const [batchValues, setBatchValues] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<number[]>([])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, any> = { page, pageSize, ...applied }
      Object.keys(params).forEach((k) => { if (params[k] === '') delete params[k] })
      const res: any = await fetcher(params)
      const all = toList(res)
      const paged = Array.isArray(res) ? all.slice((page - 1) * pageSize, page * pageSize) : all
      setList(paged)
      setTotal(toTotal(res, all.length))
      if (statFetcher) {
        try { setStats((await statFetcher()) || {}) } catch { setStats({}) }
      }
    } catch {
      setList([])
      setTotal(0)
      if (emptyHint) toast.warning(emptyHint)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, applied, tick, statFetcher, fetcher, emptyHint])

  useEffect(() => { loadData() }, [loadData])

  const search = () => {
    setApplied({ ...values })
    setPage(1)
    setTick((t) => t + 1)
  }
  const reset = () => {
    const init: Record<string, string> = {}
    filters.forEach((f) => { init[f.key] = '' })
    setValues(init)
    setApplied({})
    setPage(1)
    setTick((t) => t + 1)
  }

  const openHandle = (row: any) => {
    if (!handleConfig) return
    setHandleTarget(row)
    setHandleValues(emptyValues(handleConfig.fields))
  }

  const submitHandle = async () => {
    if (!handleConfig || !handleTarget) return
    for (const f of handleConfig.fields) {
      if (f.required !== false && !String(handleValues[f.key] ?? '').trim()) {
        toast.warning(`请填写${f.label}`)
        return
      }
    }
    try {
      await handleConfig.submit(handleTarget, handleValues)
      toast.success('操作成功')
      setHandleTarget(null)
      setTick((t) => t + 1)
    } catch {
      toast.error('操作失败')
    }
  }

  const openBatch = () => {
    if (!batchHandle) return
    setBatchValues(emptyValues(batchHandle.fields ?? []))
    setBatchOpen(true)
  }

  const submitBatch = async () => {
    if (!batchHandle) return
    if (selected.length === 0) {
      toast.warning('请先选择记录')
      return
    }
    try {
      await batchHandle.submit(selected, batchValues)
      toast.success('批量操作成功')
      setSelected([])
      setBatchOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('批量操作失败')
    }
  }

  const doExport = () => {
    if (!exportName) return
    const keys = exportKeys || columns.map((c) => ({ key: c.key, label: c.label }))
    exportCsv(exportName, keys.map((k) => k.label), list.map((row) => keys.map((k) => getVal(row, k.key))))
    toast.success('导出成功')
  }

  return (
    <div className="space-y-6">
      {statKeys && statKeys.length > 0 && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {statKeys.map((s) => (
            <Card key={s.key}>
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground">{s.label}</div>
                <div className="text-2xl font-bold">{typeof stats[s.key] === 'number' ? stats[s.key] : stats[s.key] ?? 0}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardContent className="pt-6">
          {filters.length > 0 && (
            <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-4">
              {filters.map((f) => (
                <div key={f.key} className="space-y-2">
                  <Label>{f.label}</Label>
                  {f.type === 'select' ? (
                    <Select value={values[f.key] || 'all'} onValueChange={(v) => setValues({ ...values, [f.key]: v === 'all' ? '' : v })}>
                      <SelectTrigger><SelectValue placeholder={`全部${f.label}`} /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">全部</SelectItem>
                        {(f.options || []).map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      type={f.type === 'date' ? 'date' : 'text'}
                      value={values[f.key] || ''}
                      placeholder={f.placeholder || `请输入${f.label}`}
                      onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                      onKeyUp={(e) => e.key === 'Enter' && search()}
                    />
                  )}
                </div>
              ))}
              <div className="flex items-end gap-2">
                <Button onClick={search}><Search className="mr-2 h-4 w-4" /> 搜索</Button>
                <Button variant="outline" onClick={reset}><RefreshCw className="mr-2 h-4 w-4" /> 重置</Button>
              </div>
            </div>
          )}

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="text-base font-medium">{title}</div>
            <div className="flex items-center gap-2">
              {batchHandle && (
                <Button variant="outline" onClick={openBatch}>批量{batchHandle.label}</Button>
              )}
              {exportName && (
                <Button variant="outline" onClick={doExport}><Download className="mr-2 h-4 w-4" /> 导出 CSV</Button>
              )}
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  {batchHandle && (
                    <th className="px-4 py-3 text-left">
                      <Checkbox
                        checked={list.length > 0 && list.every((r) => selected.includes(r.id))}
                        onCheckedChange={(checked) => setSelected(checked ? list.map((r) => r.id) : [])}
                      />
                    </th>
                  )}
                  {columns.map((c) => (
                    <th key={c.key} className="px-4 py-3 text-left text-sm font-medium">{c.label}</th>
                  ))}
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={columns.length + 2} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={columns.length + 2} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row, idx) => (
                  <tr key={row.id ?? idx} className="hover:bg-muted/50">
                    {batchHandle && (
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={selected.includes(row.id)}
                          onCheckedChange={(checked) => setSelected((prev) => (checked ? [...prev, row.id] : prev.filter((x) => x !== row.id)))}
                        />
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={c.key} className="max-w-[240px] truncate px-4 py-3 text-sm">
                        {c.render ? c.render(row) : String(getVal(row, c.key) || '-')}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1">
                        {detailFields && (
                          <Button size="sm" variant="outline" onClick={() => setDetail(row)}><Eye className="mr-1 h-4 w-4" /> 详情</Button>
                        )}
                        {handleConfig && (
                          <Button size="sm" onClick={() => openHandle(row)}>{handleConfig.label || '处理'}</Button>
                        )}
                        {(rowActions || []).map((a) => (
                          <Button key={a.label} size="sm" variant="outline" onClick={async () => {
                            try { await a.onClick(row); toast.success(`${a.label}成功`); setTick((t) => t + 1) } catch { toast.error(`${a.label}失败`) }
                          }}>{a.label}</Button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination currentPage={page} pageSize={pageSize} total={total} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} />
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader><DialogTitle>详情</DialogTitle></DialogHeader>
          {detail && (
            <div className="max-h-[60vh] space-y-2 overflow-y-auto text-sm">
              {(detailFields || []).map((f) => (
                <div key={f.key}><span className="text-muted-foreground">{f.label}：</span>{String(getVal(detail, f.key) || '-')}</div>
              ))}
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {handleConfig && (
        <Dialog open={Boolean(handleTarget)} onOpenChange={(open) => !open && setHandleTarget(null)}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader><DialogTitle>{handleConfig.title || '处理'}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              {handleConfig.fields.map((f) => (
                <div key={f.key} className="space-y-2">
                  <Label>{f.label}</Label>
                  {f.type === 'select' ? (
                    <Select value={handleValues[f.key] || ''} onValueChange={(v) => setHandleValues({ ...handleValues, [f.key]: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {(f.options || []).map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  ) : f.type === 'textarea' ? (
                    <textarea value={handleValues[f.key] || ''} onChange={(e) => setHandleValues({ ...handleValues, [f.key]: e.target.value })} className="min-h-[80px] w-full rounded-md border p-2" />
                  ) : (
                    <Input value={handleValues[f.key] || ''} onChange={(e) => setHandleValues({ ...handleValues, [f.key]: e.target.value })} />
                  )}
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setHandleTarget(null)}>取消</Button>
              <Button onClick={submitHandle}>确定</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {batchHandle && (
        <Dialog open={batchOpen} onOpenChange={setBatchOpen}>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader><DialogTitle>批量{batchHandle.label}（已选 {selected.length} 条）</DialogTitle></DialogHeader>
            <div className="space-y-4">
              {(batchHandle.fields || []).map((f) => (
                <div key={f.key} className="space-y-2">
                  <Label>{f.label}</Label>
                  {f.type === 'select' ? (
                    <Select value={batchValues[f.key] || ''} onValueChange={(v) => setBatchValues({ ...batchValues, [f.key]: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {(f.options || []).map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  ) : f.type === 'textarea' ? (
                    <textarea value={batchValues[f.key] || ''} onChange={(e) => setBatchValues({ ...batchValues, [f.key]: e.target.value })} className="min-h-[80px] w-full rounded-md border p-2" />
                  ) : (
                    <Input value={batchValues[f.key] || ''} onChange={(e) => setBatchValues({ ...batchValues, [f.key]: e.target.value })} />
                  )}
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setBatchOpen(false)}>取消</Button>
              <Button onClick={submitBatch}>确定</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
