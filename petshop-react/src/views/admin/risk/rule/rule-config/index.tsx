import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Plus, RefreshCw, Search, Edit, Trash2 } from 'lucide-react'
import {
  getRiskRuleList,
  createRiskRule,
  updateRiskRule,
  deleteRiskRule,
  batchDeleteRiskRules,
  toggleRiskRule,
  getRuleStatistics,
} from '@/api/risk/rule-management'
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

const defaultForm = { ruleName: '', ruleType: 'transaction', riskLevel: 'medium', status: 'enabled', expression: '', description: '' }
const typeOptions = [{ label: '交易', value: 'transaction' }, { label: '内容', value: 'content' }, { label: '用户', value: 'user' }, { label: '商家', value: 'merchant' }, { label: '价格', value: 'price' }]
const levelOptions = [{ label: '低', value: 'low' }, { label: '中', value: 'medium' }, { label: '高', value: 'high' }, { label: '严重', value: 'critical' }]

export default function RuleConfigPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', ruleType: '', riskLevel: '', status: '' })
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
        getRiskRuleList({ page, pageSize, ...filters }).catch(() => ({ list: [], total: 0 })),
        getRuleStatistics().catch(() => ({})),
      ])
      const all = toList(res)
      setList(Array.isArray(res) ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(toTotal(res, all.length))
      setStats(st || {})
      setSelected([])
    } catch {
      toast.error('加载风控规则失败')
      setList([])
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, filters, tick])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditing(null); setForm({ ...defaultForm }); setDialogOpen(true) }
  const openEdit = (row: any) => {
    setEditing(row)
    setForm({
      ruleName: row.ruleName || '', ruleType: row.ruleType || 'transaction', riskLevel: row.riskLevel || 'medium',
      status: row.status || 'enabled', expression: row.expression || row.ruleExpression || '', description: row.description || '',
    })
    setDialogOpen(true)
  }
  const save = async () => {
    if (!form.ruleName.trim()) { toast.warning('请输入规则名称'); return }
    if (!form.expression.trim()) { toast.warning('请输入规则表达式'); return }
    try {
      if (editing) { await updateRiskRule(editing.id, form); toast.success('更新成功') }
      else { await createRiskRule(form); toast.success('创建成功') }
      setDialogOpen(false); setTick((t) => t + 1)
    } catch { toast.error(editing ? '更新失败' : '创建失败') }
  }
  const remove = async (row: any) => {
    if (!window.confirm(`确定删除规则「${row.ruleName || row.id}」吗？`)) return
    try { await deleteRiskRule(row.id); toast.success('删除成功'); setTick((t) => t + 1) } catch { toast.error('删除失败') }
  }
  const removeBatch = async () => {
    if (selected.length === 0) { toast.warning('请先选择规则'); return }
    try { await batchDeleteRiskRules(selected); toast.success('批量删除成功'); setSelected([]); setTick((t) => t + 1) } catch { toast.error('批量删除失败') }
  }
  const toggle = async (row: any) => {
    const enabled = row.status === 'enabled'
    try { await toggleRiskRule(row.id, !enabled); toast.success(enabled ? '已停用' : '已启用'); setTick((t) => t + 1) } catch { toast.error('状态更新失败') }
  }
  const doExport = () => {
    exportCsv('风控规则', ['规则名称', '类型', '等级', '状态', '表达式', '描述'], list.map((r) => [getVal(r, 'ruleName'), getVal(r, 'ruleType'), getVal(r, 'riskLevel'), getVal(r, 'status'), getVal(r, 'expression') || getVal(r, 'ruleExpression'), getVal(r, 'description')]))
    toast.success('导出成功')
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { key: 'totalCount', label: '规则总数' }, { key: 'enabledCount', label: '已启用' },
          { key: 'disabledCount', label: '已停用' }, { key: 'hitCount', label: '今日命中' },
        ].map((s) => (
          <Card key={s.key}><CardContent className="p-4"><div className="text-sm text-muted-foreground">{s.label}</div><div className="text-2xl font-bold">{stats[s.key] ?? 0}</div></CardContent></Card>
        ))}
      </div>
      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="relative md:col-span-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} placeholder="规则名称" className="pl-9" />
            </div>
            <Select value={filters.ruleType || 'all'} onValueChange={(v) => { setFilters({ ...filters, ruleType: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部类型" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部类型</SelectItem>{typeOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={filters.riskLevel || 'all'} onValueChange={(v) => { setFilters({ ...filters, riskLevel: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部等级" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部等级</SelectItem>{levelOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部状态" /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部状态</SelectItem><SelectItem value="enabled">启用</SelectItem><SelectItem value="disabled">停用</SelectItem></SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button onClick={() => setTick((t) => t + 1)}><Search className="mr-1 h-4 w-4" /> 搜索</Button>
              <Button variant="outline" onClick={() => { setFilters({ keyword: '', ruleType: '', riskLevel: '', status: '' }); setPage(1); setTick((t) => t + 1) }}><RefreshCw className="h-4 w-4" /></Button>
            </div>
          </div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> 新增规则</Button>
              <Button variant="destructive" onClick={removeBatch} disabled={selected.length === 0}><Trash2 className="mr-2 h-4 w-4" /> 批量删除</Button>
            </div>
            <Button variant="outline" onClick={doExport}>导出 CSV</Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50"><tr>
                <th className="px-4 py-3 text-left"><Checkbox checked={list.length > 0 && list.every((r) => selected.includes(r.id))} onCheckedChange={(c) => setSelected(c ? list.map((r) => r.id) : [])} /></th>
                <th className="px-4 py-3 text-left text-sm font-medium">规则名称</th><th className="px-4 py-3 text-left text-sm font-medium">类型</th><th className="px-4 py-3 text-left text-sm font-medium">等级</th><th className="px-4 py-3 text-left text-sm font-medium">状态</th><th className="px-4 py-3 text-left text-sm font-medium">表达式</th><th className="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr></thead>
              <tbody className="divide-y">
                {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr> : list.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr> : list.map((row, idx) => (
                  <tr key={row.id ?? idx} className="hover:bg-muted/50">
                    <td className="px-4 py-3"><Checkbox checked={selected.includes(row.id)} onCheckedChange={(c) => setSelected((prev) => (c ? [...prev, row.id] : prev.filter((x) => x !== row.id)))} /></td>
                    <td className="px-4 py-3 text-sm">{row.ruleName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.ruleType || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.riskLevel === 'high' || row.riskLevel === 'critical' ? 'destructive' : 'secondary'}>{row.riskLevel || '-'}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={row.status === 'enabled' ? 'default' : 'secondary'}>{row.status === 'enabled' ? '启用' : '停用'}</Badge></td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-sm">{row.expression || row.ruleExpression || '-'}</td>
                    <td className="px-4 py-3"><div className="flex gap-1">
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
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader><DialogTitle>{editing ? '编辑风控规则' : '新增风控规则'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>规则名称</Label><Input value={form.ruleName} onChange={(e) => setForm({ ...form, ruleName: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>规则类型</Label><Select value={form.ruleType} onValueChange={(v) => setForm({ ...form, ruleType: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{typeOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label>风险等级</Label><Select value={form.riskLevel} onValueChange={(v) => setForm({ ...form, riskLevel: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{levelOptions.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div className="space-y-2"><Label>状态</Label><Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="enabled">启用</SelectItem><SelectItem value="disabled">停用</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>规则表达式</Label><textarea value={form.expression} onChange={(e) => setForm({ ...form, expression: e.target.value })} className="min-h-[90px] w-full rounded-md border p-2" placeholder="例如：amount > 10000 && orderCount > 10" /></div>
            <div className="space-y-2"><Label>规则描述</Label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-[70px] w-full rounded-md border p-2" /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button><Button onClick={save}>保存</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
