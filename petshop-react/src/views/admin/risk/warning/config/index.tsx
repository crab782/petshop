import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Plus, RefreshCw, Search, Edit, Trash2 } from 'lucide-react'
import {
  getWarningConfigList,
  createWarningConfig,
  updateWarningConfig,
  deleteWarningConfig,
  batchDeleteWarningConfigs,
  toggleWarningConfig,
  testWarningConfig,
  getWarningConfigStatistics,
} from '@/api/risk/warning-management'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import { DataPagination } from '@/components/business/DataPagination'
import { toList, toTotal, exportCsv, getVal } from '../../components/RiskListPage'

const defaultForm = { configName: '', warningType: 'transaction', warningLevel: 'medium', threshold: 10, notifyMethod: 'system', status: 'enabled', description: '' }
const typeOptions = [{ label: '交易预警', value: 'transaction' }, { label: '内容预警', value: 'content' }, { label: '资质预警', value: 'qualification' }, { label: '数据预警', value: 'data' }, { label: '安全预警', value: 'security' }]
const levelOptions = [{ label: '低', value: 'low' }, { label: '中', value: 'medium' }, { label: '高', value: 'high' }, { label: '严重', value: 'critical' }]
const notifyOptions = [{ label: '站内信', value: 'system' }, { label: '邮件', value: 'email' }, { label: '短信', value: 'sms' }]

export default function WarningConfigPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', warningType: '', warningLevel: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [selected, setSelected] = useState<number[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(defaultForm)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [res, st]: any = await Promise.all([
        getWarningConfigList({ page, pageSize, ...filters }).catch(() => ({ list: [], total: 0 })),
        getWarningConfigStatistics().catch(() => ({})),
      ])
      const all = toList(res)
      setList(Array.isArray(res) ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(toTotal(res, all.length))
      setStats(st || {})
      setSelected([])
    } catch {
      toast.error('加载预警配置失败')
      setList([])
    } finally { setLoading(false) }
  }, [page, pageSize, filters, tick])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditing(null); setForm({ ...defaultForm }); setDialogOpen(true) }
  const openEdit = (row: any) => {
    setEditing(row)
    setForm({
      configName: row.configName || row.name || '', warningType: row.warningType || 'transaction', warningLevel: row.warningLevel || 'medium',
      threshold: Number(row.threshold ?? 10), notifyMethod: row.notifyMethod || 'system', status: row.status || 'enabled', description: row.description || '',
    })
    setDialogOpen(true)
  }
  const save = async () => {
    if (!form.configName.trim()) { toast.warning('请输入配置名称'); return }
    try {
      const payload = { ...form, threshold: Number(form.threshold) || 0 }
      if (editing) { await updateWarningConfig(editing.id, payload); toast.success('更新成功') }
      else { await createWarningConfig(payload); toast.success('创建成功') }
      setDialogOpen(false); setTick((t) => t + 1)
    } catch { toast.error(editing ? '更新失败' : '创建失败') }
  }
  const remove = async (row: any) => {
    if (!window.confirm(`确定删除配置「${row.configName || row.name || row.id}」吗？`)) return
    try { await deleteWarningConfig(row.id); toast.success('删除成功'); setTick((t) => t + 1) } catch { toast.error('删除失败') }
  }
  const removeBatch = async () => {
    if (selected.length === 0) { toast.warning('请先选择配置'); return }
    try { await batchDeleteWarningConfigs(selected); toast.success('批量删除成功'); setTick((t) => t + 1) } catch { toast.error('批量删除失败') }
  }
  const toggle = async (row: any) => {
    const enabled = row.status === 'enabled'
    try { await toggleWarningConfig(row.id, !enabled); toast.success(enabled ? '已停用' : '已启用'); setTick((t) => t + 1) } catch { toast.error('状态更新失败') }
  }
  const test = async (row: any) => {
    try { await testWarningConfig(row.id, {}); toast.success('测试通知已发送') } catch { toast.error('测试失败') }
  }
  const doExport = () => {
    exportCsv('预警配置', ['配置名称', '预警类型', '级别', '阈值', '通知方式', '状态'], list.map((r) => [getVal(r, 'configName'), getVal(r, 'warningType'), getVal(r, 'warningLevel'), getVal(r, 'threshold'), getVal(r, 'notifyMethod'), getVal(r, 'status')]))
    toast.success('导出成功')
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { key: 'totalCount', label: '配置总数' }, { key: 'enabledCount', label: '已启用' },
          { key: 'disabledCount', label: '已停用' }, { key: 'todayTriggerCount', label: '今日触发' },
        ].map((s) => (
          <Card key={s.key}><CardContent className="p-4"><div className="text-sm text-muted-foreground">{s.label}</div><div className="text-2xl font-bold">{stats[s.key] ?? 0}</div></CardContent></Card>
        ))}
      </div>
      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} placeholder="配置名称" className="pl-9" />
            </div>
            <Select value={filters.warningType || 'all'} onValueChange={(v) => { setFilters({ ...filters, warningType: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部类型" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部类型</SelectItem>{typeOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={filters.warningLevel || 'all'} onValueChange={(v) => { setFilters({ ...filters, warningLevel: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部级别" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部级别</SelectItem>{levelOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部状态" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部状态</SelectItem><SelectItem value="enabled">启用</SelectItem><SelectItem value="disabled">停用</SelectItem></SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button onClick={() => setTick((t) => t + 1)}><Search className="mr-1 h-4 w-4" /> 搜索</Button>
              <Button variant="outline" onClick={() => { setFilters({ keyword: '', warningType: '', warningLevel: '', status: '' }); setPage(1); setTick((t) => t + 1) }}><RefreshCw className="h-4 w-4" /></Button>
            </div>
          </div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> 新增配置</Button>
              <Button variant="destructive" onClick={removeBatch} disabled={selected.length === 0}><Trash2 className="mr-2 h-4 w-4" /> 批量删除</Button>
            </div>
            <Button variant="outline" onClick={doExport}>导出 CSV</Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50"><tr>
                <th className="px-4 py-3 text-left"><Checkbox checked={list.length > 0 && list.every((r) => selected.includes(r.id))} onCheckedChange={(c) => setSelected(c ? list.map((r) => r.id) : [])} /></th>
                <th className="px-4 py-3 text-left text-sm font-medium">配置名称</th><th className="px-4 py-3 text-left text-sm font-medium">预警类型</th><th className="px-4 py-3 text-left text-sm font-medium">级别</th><th className="px-4 py-3 text-left text-sm font-medium">阈值</th><th className="px-4 py-3 text-left text-sm font-medium">通知方式</th><th className="px-4 py-3 text-left text-sm font-medium">状态</th><th className="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr></thead>
              <tbody className="divide-y">
                {loading ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr> : list.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr> : list.map((row, idx) => (
                  <tr key={row.id ?? idx} className="hover:bg-muted/50">
                    <td className="px-4 py-3"><Checkbox checked={selected.includes(row.id)} onCheckedChange={(c) => setSelected((prev) => (c ? [...prev, row.id] : prev.filter((x) => x !== row.id)))} /></td>
                    <td className="px-4 py-3 text-sm">{row.configName || row.name || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.warningType || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.warningLevel === 'high' || row.warningLevel === 'critical' ? 'destructive' : 'secondary'}>{row.warningLevel || '-'}</Badge></td>
                    <td className="px-4 py-3 text-sm">{row.threshold ?? '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.notifyMethod || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.status === 'enabled' ? 'default' : 'secondary'}>{row.status === 'enabled' ? '启用' : '停用'}</Badge></td>
                    <td className="px-4 py-3"><div className="flex flex-wrap gap-1">
                      <Button size="sm" variant="outline" onClick={() => openEdit(row)}><Edit className="mr-1 h-4 w-4" /> 编辑</Button>
                      <Button size="sm" variant="outline" onClick={() => toggle(row)}>{row.status === 'enabled' ? '停用' : '启用'}</Button>
                      <Button size="sm" variant="outline" onClick={() => test(row)}>测试</Button>
                      <Button size="sm" variant="destructive" onClick={() => remove(row)}><Trash2 className="h-4 w-4" /></Button>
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
        <DialogContent className="sm:max-w-[540px]">
          <DialogHeader><DialogTitle>{editing ? '编辑预警配置' : '新增预警配置'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>配置名称</Label><Input value={form.configName} onChange={(e) => setForm({ ...form, configName: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>预警类型</Label><Select value={form.warningType} onValueChange={(v) => setForm({ ...form, warningType: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{typeOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label>预警级别</Label><Select value={form.warningLevel} onValueChange={(v) => setForm({ ...form, warningLevel: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{levelOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>触发阈值</Label><Input type="number" value={form.threshold} onChange={(e) => setForm({ ...form, threshold: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>通知方式</Label><Select value={form.notifyMethod} onValueChange={(v) => setForm({ ...form, notifyMethod: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{notifyOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div className="space-y-2"><Label>状态</Label><Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="enabled">启用</SelectItem><SelectItem value="disabled">停用</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>配置描述</Label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-[80px] w-full rounded-md border p-2" /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button><Button onClick={save}>保存</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
