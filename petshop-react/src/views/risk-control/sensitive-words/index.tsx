import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Upload, Download, ShieldCheck } from 'lucide-react'
import {
  getSensitiveWords,
  addSensitiveWord,
  updateSensitiveWord,
  deleteSensitiveWord,
  batchDeleteSensitiveWords,
  toggleSensitiveWord,
  detectSensitiveText,
  getSensitiveWordStatusStats,
} from '@/api/sensitiveWord'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import { DataPagination } from '@/components/business/DataPagination'

const defaultForm = { word: '', type: 'illegal', level: 'medium', replacement: '*', status: 'enabled', category: '', remark: '' }
const typeOptions = [{ label: '违法违禁', value: 'illegal' }, { label: '广告引流', value: 'ad' }, { label: '辱骂低俗', value: 'abuse' }, { label: '政治敏感', value: 'political' }, { label: '其他', value: 'other' }]
const levelOptions = [{ label: '低', value: 'low' }, { label: '中', value: 'medium' }, { label: '高', value: 'high' }]

function listOf(res: any): any[] {
  return Array.isArray(res) ? res : res?.list ?? res?.records ?? res?.data ?? []
}

export default function SensitiveWordsPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', type: '', level: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [selected, setSelected] = useState<number[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(defaultForm)
  const [detectText, setDetectText] = useState('')
  const [detectResult, setDetectResult] = useState<any>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getSensitiveWords({ page, pageSize, ...filters })
      const all = listOf(res)
      setList(Array.isArray(res) ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(Array.isArray(res) ? all.length : Number(res?.total ?? res?.totalCount ?? all.length))
      const st: any = await getSensitiveWordStatusStats().catch(() => ({}))
      setStats(st || {})
      setSelected([])
    } catch {
      toast.error('加载敏感词失败')
      setList([])
    } finally { setLoading(false) }
  }, [page, pageSize, filters, tick])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditing(null); setForm({ ...defaultForm }); setDialogOpen(true) }
  const openEdit = (row: any) => {
    setEditing(row)
    setForm({ word: row.word || row.content || '', type: row.type || 'illegal', level: row.level || 'medium', replacement: row.replacement || '*', status: row.status || 'enabled', category: row.category || '', remark: row.remark || '' })
    setDialogOpen(true)
  }
  const save = async () => {
    if (!form.word.trim()) { toast.warning('请输入敏感词'); return }
    try {
      if (editing) { await updateSensitiveWord(editing.id, form); toast.success('更新成功') }
      else { await addSensitiveWord(form); toast.success('创建成功') }
      setDialogOpen(false); setTick((t) => t + 1)
    } catch { toast.error(editing ? '更新失败' : '创建失败') }
  }
  const remove = async (row: any) => {
    if (!window.confirm(`确定删除敏感词「${row.word || row.id}」吗？`)) return
    try { await deleteSensitiveWord(row.id); toast.success('删除成功'); setTick((t) => t + 1) } catch { toast.error('删除失败') }
  }
  const removeBatch = async () => {
    if (selected.length === 0) { toast.warning('请先选择敏感词'); return }
    try { await batchDeleteSensitiveWords(selected); toast.success('批量删除成功'); setTick((t) => t + 1) } catch { toast.error('批量删除失败') }
  }
  const toggle = async (row: any) => {
    const enabled = row.status === 'enabled'
    try { await toggleSensitiveWord(row.id, enabled ? 'disabled' : 'enabled'); toast.success(enabled ? '已停用' : '已启用'); setTick((t) => t + 1) } catch { toast.error('状态更新失败') }
  }
  const detect = async () => {
    if (!detectText.trim()) { toast.warning('请输入待检测文本'); return }
    try {
      const res: any = await detectSensitiveText(detectText)
      setDetectResult(res ?? { matched: [] })
    } catch { toast.error('检测失败') }
  }
  const exportCsvLocal = () => {
    const headers = ['敏感词', '类型', '级别', '状态', '替换词', '备注']
    const rows = list.map((r) => [r.word || r.content, r.type, r.level, r.status, r.replacement, r.remark])
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `敏感词_${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(url)
    toast.success('导出成功')
  }
  const importCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('敏感词'))
      let success = 0
      for (const line of lines) {
        const [word, type = 'other', level = 'medium'] = line.split(',').map((v) => v.replace(/^"|"$/g, '').trim())
        if (!word) continue
        try { await addSensitiveWord({ word, type, level, status: 'enabled' }); success += 1 } catch { /* 单条失败继续 */ }
      }
      toast.success(`导入完成，成功 ${success} 条`)
      setTick((t) => t + 1)
    } catch { toast.error('导入失败') } finally { e.target.value = '' }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { key: 'totalCount', label: '敏感词总数' }, { key: 'enabledCount', label: '已启用' },
          { key: 'disabledCount', label: '已停用' }, { key: 'highLevelCount', label: '高级别敏感词' },
        ].map((s) => (
          <Card key={s.key}><CardContent className="p-4"><div className="text-sm text-muted-foreground">{s.label}</div><div className="text-2xl font-bold">{stats[s.key] ?? stats.total ?? 0}</div></CardContent></Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-wrap items-end gap-2">
            <textarea value={detectText} onChange={(e) => setDetectText(e.target.value)} className="min-h-[60px] flex-1 rounded-md border p-2 text-sm" placeholder="输入待检测文本" />
            <Button onClick={detect}><ShieldCheck className="mr-2 h-4 w-4" /> 文本检测</Button>
          </div>
          {detectResult && (
            <div className="mb-4 rounded border bg-muted/30 p-3 text-sm">
              检测结果：{Array.isArray(detectResult.matched) && detectResult.matched.length > 0 ? detectResult.matched.join('、') : detectResult.contains ? `命中：${JSON.stringify(detectResult.matchedWords ?? detectResult.words ?? [])}` : '未发现敏感词'}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} placeholder="敏感词" className="pl-9" />
            </div>
            <Select value={filters.type || 'all'} onValueChange={(v) => { setFilters({ ...filters, type: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部类型" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部类型</SelectItem>{typeOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={filters.level || 'all'} onValueChange={(v) => { setFilters({ ...filters, level: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部级别" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部级别</SelectItem>{levelOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部状态" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部状态</SelectItem><SelectItem value="enabled">启用</SelectItem><SelectItem value="disabled">停用</SelectItem></SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button onClick={() => setTick((t) => t + 1)}><Search className="mr-1 h-4 w-4" /> 搜索</Button>
              <Button variant="outline" onClick={() => { setFilters({ keyword: '', type: '', level: '', status: '' }); setPage(1); setTick((t) => t + 1) }}><RefreshCw className="h-4 w-4" /></Button>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> 新增敏感词</Button>
              <Button variant="destructive" onClick={removeBatch} disabled={selected.length === 0}><Trash2 className="mr-2 h-4 w-4" /> 批量删除</Button>
            </div>
            <div className="flex gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm">
                <Upload className="h-4 w-4" /> 导入 CSV
                <input type="file" accept=".csv,text/csv" className="hidden" onChange={importCsv} />
              </label>
              <Button variant="outline" onClick={exportCsvLocal}><Download className="mr-2 h-4 w-4" /> 导出 CSV</Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50"><tr>
                <th className="px-4 py-3 text-left"><Checkbox checked={list.length > 0 && list.every((r) => selected.includes(r.id))} onCheckedChange={(c) => setSelected(c ? list.map((r) => r.id) : [])} /></th>
                <th className="px-4 py-3 text-left text-sm font-medium">敏感词</th><th className="px-4 py-3 text-left text-sm font-medium">类型</th><th className="px-4 py-3 text-left text-sm font-medium">级别</th><th className="px-4 py-3 text-left text-sm font-medium">替换词</th><th className="px-4 py-3 text-left text-sm font-medium">状态</th><th className="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr></thead>
              <tbody className="divide-y">
                {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr> : list.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr> : list.map((row, idx) => (
                  <tr key={row.id ?? idx} className="hover:bg-muted/50">
                    <td className="px-4 py-3"><Checkbox checked={selected.includes(row.id)} onCheckedChange={(c) => setSelected((prev) => (c ? [...prev, row.id] : prev.filter((x) => x !== row.id)))} /></td>
                    <td className="px-4 py-3 text-sm">{row.word || row.content || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.type || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.level === 'high' ? 'destructive' : 'secondary'}>{row.level || '-'}</Badge></td>
                    <td className="px-4 py-3 text-sm">{row.replacement || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.status === 'enabled' ? 'default' : 'secondary'}>{row.status === 'enabled' ? '启用' : '停用'}</Badge></td>
                    <td className="px-4 py-3"><div className="flex flex-wrap gap-1">
                      <Button size="sm" variant="outline" onClick={() => openEdit(row)}><Edit className="mr-1 h-4 w-4" /> 编辑</Button>
                      <Button size="sm" variant="outline" onClick={() => toggle(row)}>{row.status === 'enabled' ? '停用' : '启用'}</Button>
                      <Button size="sm" variant="destructive" onClick={() => remove(row)}><Trash2 className="mr-1 h-4 w-4" /> 删除</Button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4"><DataPagination currentPage={page} pageSize={pageSize} total={total} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} /></div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>{editing ? '编辑敏感词' : '新增敏感词'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>敏感词</Label><Input value={form.word} onChange={(e) => setForm({ ...form, word: e.target.value })} placeholder="请输入敏感词" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>类型</Label><Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{typeOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label>级别</Label><Select value={form.level} onValueChange={(v) => setForm({ ...form, level: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{levelOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>替换词</Label><Input value={form.replacement} onChange={(e) => setForm({ ...form, replacement: e.target.value })} /></div>
              <div className="space-y-2"><Label>状态</Label><Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="enabled">启用</SelectItem><SelectItem value="disabled">停用</SelectItem></SelectContent></Select></div>
            </div>
            <div className="space-y-2"><Label>备注</Label><textarea value={form.remark} onChange={(e) => setForm({ ...form, remark: e.target.value })} className="min-h-[70px] w-full rounded-md border p-2" /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button><Button onClick={save}>保存</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
