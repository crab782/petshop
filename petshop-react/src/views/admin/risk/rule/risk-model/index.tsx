import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Plus, RefreshCw, Search, Edit, Trash2, Play } from 'lucide-react'
import {
  getRiskModelList,
  createRiskModel,
  updateRiskModel,
  deleteRiskModel,
  updateRiskModelStatus,
  trainRiskModel,
  deployRiskModel,
  testRiskModel,
  getModelStatistics,
} from '@/api/risk/rule-management'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'
import { toList, toTotal } from '../../components/RiskListPage'

const defaultForm = { name: '', modelType: 'transaction', version: 'v1.0', status: 'enabled', description: '' }

export default function RiskModelPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', modelType: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(defaultForm)
  const [testTarget, setTestTarget] = useState<any>(null)
  const [testText, setTestText] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [res, st]: any = await Promise.all([
        getRiskModelList({ page, pageSize, ...filters }).catch(() => ({ list: [], total: 0 })),
        getModelStatistics().catch(() => ({})),
      ])
      const all = toList(res)
      setList(Array.isArray(res) ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(toTotal(res, all.length))
      setStats(st || {})
    } catch {
      toast.error('加载风险模型失败')
      setList([])
    } finally { setLoading(false) }
  }, [page, pageSize, filters, tick])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditing(null); setForm({ ...defaultForm }); setDialogOpen(true) }
  const openEdit = (row: any) => {
    setEditing(row)
    setForm({ name: row.name || row.modelName || '', modelType: row.modelType || 'transaction', version: row.version || 'v1.0', status: row.status || 'enabled', description: row.description || '' })
    setDialogOpen(true)
  }
  const save = async () => {
    if (!form.name.trim()) { toast.warning('请输入模型名称'); return }
    try {
      if (editing) { await updateRiskModel(editing.id, form); toast.success('更新成功') }
      else { await createRiskModel(form); toast.success('创建成功') }
      setDialogOpen(false); setTick((t) => t + 1)
    } catch { toast.error(editing ? '更新失败' : '创建失败') }
  }
  const remove = async (row: any) => {
    if (!window.confirm(`确定删除模型「${row.name || row.modelName || row.id}」吗？`)) return
    try { await deleteRiskModel(row.id); toast.success('删除成功'); setTick((t) => t + 1) } catch { toast.error('删除失败') }
  }
  const toggle = async (row: any) => {
    try {
      const nextStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
      await updateRiskModelStatus()
      await updateRiskModel(row.id, { ...row, status: nextStatus })
      toast.success('状态更新成功'); setTick((t) => t + 1)
    } catch { toast.error('状态更新失败') }
  }
  const train = async (row: any) => {
    try { await trainRiskModel(row.id, {}); toast.success('训练任务已提交'); setTick((t) => t + 1) } catch { toast.error('训练提交失败') }
  }
  const deploy = async (row: any) => {
    try { await deployRiskModel(row.id, { version: row.version }); toast.success('部署成功'); setTick((t) => t + 1) } catch { toast.error('部署失败') }
  }
  const runTest = async () => {
    if (!testTarget) return
    if (!testText.trim()) { toast.warning('请输入测试数据'); return }
    try {
      const res: any = await testRiskModel(testTarget.id, { text: testText })
      toast.success(`测试完成：${typeof res === 'string' ? res : JSON.stringify(res ?? {})}`.slice(0, 120))
      setTestTarget(null)
    } catch { toast.error('测试失败') }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { key: 'totalCount', label: '模型总数' }, { key: 'enabledCount', label: '已启用' },
          { key: 'trainingCount', label: '训练中' }, { key: 'avgAccuracy', label: '平均准确率' },
        ].map((s) => (
          <Card key={s.key}><CardContent className="p-4"><div className="text-sm text-muted-foreground">{s.label}</div><div className="text-2xl font-bold">{stats[s.key] ?? 0}</div></CardContent></Card>
        ))}
      </div>
      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} placeholder="模型名称" className="pl-9" />
            </div>
            <Select value={filters.modelType || 'all'} onValueChange={(v) => { setFilters({ ...filters, modelType: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部类型" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部类型</SelectItem><SelectItem value="transaction">交易</SelectItem><SelectItem value="content">内容</SelectItem><SelectItem value="behavior">行为</SelectItem></SelectContent>
            </Select>
            <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部状态" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部状态</SelectItem><SelectItem value="enabled">启用</SelectItem><SelectItem value="disabled">停用</SelectItem></SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button onClick={() => setTick((t) => t + 1)}><Search className="mr-1 h-4 w-4" /> 搜索</Button>
              <Button variant="outline" onClick={() => { setFilters({ keyword: '', modelType: '', status: '' }); setPage(1); setTick((t) => t + 1) }}><RefreshCw className="h-4 w-4" /></Button>
            </div>
            <div className="flex justify-end"><Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> 新增模型</Button></div>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50"><tr>
                <th className="px-4 py-3 text-left text-sm font-medium">模型名称</th><th className="px-4 py-3 text-left text-sm font-medium">类型</th><th className="px-4 py-3 text-left text-sm font-medium">版本</th><th className="px-4 py-3 text-left text-sm font-medium">状态</th><th className="px-4 py-3 text-left text-sm font-medium">准确率</th><th className="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr></thead>
              <tbody className="divide-y">
                {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr> : list.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr> : list.map((row, idx) => (
                  <tr key={row.id ?? idx} className="hover:bg-muted/50">
                    <td className="px-4 py-3 text-sm">{row.name || row.modelName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.modelType || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.version || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.status === 'enabled' ? 'default' : 'secondary'}>{row.status === 'enabled' ? '启用' : '停用'}</Badge></td>
                    <td className="px-4 py-3 text-sm">{row.accuracy != null ? `${(Number(row.accuracy) * (Number(row.accuracy) <= 1 ? 100 : 1)).toFixed(1)}%` : '-'}</td>
                    <td className="px-4 py-3"><div className="flex flex-wrap gap-1">
                      <Button size="sm" variant="outline" onClick={() => openEdit(row)}><Edit className="mr-1 h-4 w-4" /> 编辑</Button>
                      <Button size="sm" variant="outline" onClick={() => toggle(row)}>{row.status === 'enabled' ? '停用' : '启用'}</Button>
                      <Button size="sm" variant="outline" onClick={() => train(row)}>训练</Button>
                      <Button size="sm" variant="outline" onClick={() => deploy(row)}>部署</Button>
                      <Button size="sm" variant="outline" onClick={() => { setTestTarget(row); setTestText('') }}><Play className="mr-1 h-4 w-4" /> 测试</Button>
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
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>{editing ? '编辑风险模型' : '新增风险模型'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>模型名称</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>模型类型</Label><Select value={form.modelType} onValueChange={(v) => setForm({ ...form, modelType: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="transaction">交易</SelectItem><SelectItem value="content">内容</SelectItem><SelectItem value="behavior">行为</SelectItem></SelectContent></Select></div>
              <div className="space-y-2"><Label>版本</Label><Input value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>状态</Label><Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="enabled">启用</SelectItem><SelectItem value="disabled">停用</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>模型描述</Label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-[80px] w-full rounded-md border p-2" /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button><Button onClick={save}>保存</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(testTarget)} onOpenChange={(open) => !open && setTestTarget(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader><DialogTitle>测试模型</DialogTitle></DialogHeader>
          <div className="space-y-2"><Label>测试数据</Label><textarea value={testText} onChange={(e) => setTestText(e.target.value)} className="min-h-[90px] w-full rounded-md border p-2" placeholder="请输入待测试文本/数据" /></div>
          <DialogFooter><Button variant="outline" onClick={() => setTestTarget(null)}>取消</Button><Button onClick={runTest}>开始测试</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
