import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react'
import {
  getPricingRules,
  createPricingRule,
  updatePricingRule,
  deletePricingRule,
  batchUpdatePricingRuleStatus,
  type PricingRule,
} from '@/api/admin/platformSetting'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import { DataPagination } from '@/components/business/DataPagination'

interface PricingForm {
  id?: number
  ruleName: string
  ruleType: string
  applicableScope: string
  pricingMethod: string
  basePrice: string
  minPrice: string
  maxPrice: string
  priceUnit: string
  commissionRate: string
  status: string
  effectiveDate: string
  expiryDate: string
}

const emptyForm: PricingForm = {
  ruleName: '',
  ruleType: 'service',
  applicableScope: 'all',
  pricingMethod: 'fixed',
  basePrice: '',
  minPrice: '',
  maxPrice: '',
  priceUnit: 'item',
  commissionRate: '',
  status: 'active',
  effectiveDate: '',
  expiryDate: '',
}

const statusLabel: Record<string, string> = {
  active: '启用',
  inactive: '禁用',
}

const ruleTypeOptions = [
  { value: 'service', label: '服务' },
  { value: 'product', label: '商品' },
  { value: 'appointment', label: '预约' },
]

const scopeOptions = [
  { value: 'all', label: '全部' },
  { value: 'category', label: '类目' },
  { value: 'merchant', label: '商家' },
]

const pricingMethodOptions = [
  { value: 'fixed', label: '固定定价' },
  { value: 'dynamic', label: '动态定价' },
  { value: 'tiered', label: '阶梯定价' },
]

const priceUnitOptions = [
  { value: 'time', label: '次' },
  { value: 'item', label: '件' },
  { value: 'hour', label: '小时' },
]

const labelOf = (options: Array<{ value: string; label: string }>, value?: string) =>
  options.find((opt) => opt.value === value)?.label || value || '-'

const toNumber = (value: string) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

export default function PricingRulesPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<PricingRule[]>([])
  const [filters, setFilters] = useState({ keyword: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [selected, setSelected] = useState<number[]>([])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<PricingForm>(emptyForm)
  const [saving, setSaving] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPricingRules()
      const rows = Array.isArray(res) ? res : []
      setList(rows)
      setSelected([])
    } catch {
      toast.error('加载定价规则失败')
      setList([])
    } finally {
      setLoading(false)
    }
  }, [tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const filtered = useMemo(() => {
    const keyword = filters.keyword.trim().toLowerCase()
    return list.filter((row) => {
      if (keyword && !String(row.ruleName ?? '').toLowerCase().includes(keyword)) return false
      if (filters.status && row.status !== filters.status) return false
      return true
    })
  }, [list, filters])

  const pagedList = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  )

  const openCreate = () => {
    setForm({ ...emptyForm })
    setDialogOpen(true)
  }

  const openEdit = (row: PricingRule) => {
    setForm({
      id: row.id,
      ruleName: row.ruleName ?? '',
      ruleType: row.ruleType ?? '',
      applicableScope: row.applicableScope ?? '',
      pricingMethod: row.pricingMethod ?? '',
      basePrice: row.basePrice != null ? String(row.basePrice) : '',
      minPrice: row.minPrice != null ? String(row.minPrice) : '',
      maxPrice: row.maxPrice != null ? String(row.maxPrice) : '',
      priceUnit: row.priceUnit ?? '',
      commissionRate: row.commissionRate != null ? String(row.commissionRate) : '',
      status: row.status || 'active',
      effectiveDate: row.effectiveDate ?? '',
      expiryDate: row.expiryDate ?? '',
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.ruleName.trim()) {
      toast.warning('请输入规则名称')
      return
    }
    const payload: Partial<PricingRule> = {
      ruleName: form.ruleName.trim(),
      ruleType: form.ruleType || undefined,
      applicableScope: form.applicableScope || undefined,
      pricingMethod: form.pricingMethod || undefined,
      basePrice: toNumber(form.basePrice),
      minPrice: toNumber(form.minPrice),
      maxPrice: toNumber(form.maxPrice),
      priceUnit: form.priceUnit || undefined,
      commissionRate: toNumber(form.commissionRate),
      status: form.status || 'active',
      effectiveDate: form.effectiveDate.trim(),
      expiryDate: form.expiryDate.trim(),
    }
    setSaving(true)
    try {
      if (form.id) {
        await updatePricingRule(form.id, payload)
        toast.success('更新成功')
      } else {
        await createPricingRule(payload)
        toast.success('创建成功')
      }
      setDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (row: PricingRule) => {
    if (!window.confirm(`确定删除定价规则「${row.ruleName || row.id}」吗？`)) return
    try {
      await deletePricingRule(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const handleToggleStatus = async (row: PricingRule) => {
    const nextStatus = row.status === 'active' ? 'inactive' : 'active'
    try {
      await updatePricingRule(row.id, { ...row, status: nextStatus })
      toast.success('状态更新成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('状态更新失败')
    }
  }

  const handleBatchStatus = async (status: string) => {
    if (selected.length === 0) {
      toast.warning('请先选择数据')
      return
    }
    try {
      await batchUpdatePricingRuleStatus(selected, status)
      toast.success(status === 'active' ? '批量启用成功' : '批量禁用成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('批量操作失败')
    }
  }

  const handleBatchDelete = async () => {
    if (selected.length === 0) {
      toast.warning('请先选择数据')
      return
    }
    if (!window.confirm(`确定删除选中的 ${selected.length} 条定价规则吗？`)) return
    try {
      await Promise.all(selected.map((id) => deletePricingRule(id)))
      toast.success('批量删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('批量操作失败')
    }
  }

  const toggleSelect = (id: number, checked: boolean) => {
    setSelected((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)))
  }

  const allSelected = pagedList.length > 0 && pagedList.every((r) => selected.includes(r.id))

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>定价规则管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" /> 新建定价规则
              </Button>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-end gap-3">
            <div className="relative w-[220px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={filters.keyword}
                onChange={(e) => {
                  setFilters({ ...filters, keyword: e.target.value })
                  setPage(1)
                }}
                placeholder="请输入规则名称"
                className="pl-9"
              />
            </div>
            <Select
              value={filters.status || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, status: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {Object.keys(statusLabel).map((k) => (
                  <SelectItem key={k} value={k}>
                    {statusLabel[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setFilters({ keyword: '', status: '' })
                setPage(1)
              }}
            >
              重置
            </Button>
            <div className="ml-auto flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => handleBatchStatus('active')}
                disabled={selected.length === 0}
              >
                批量启用
              </Button>
              <Button
                variant="outline"
                onClick={() => handleBatchStatus('inactive')}
                disabled={selected.length === 0}
              >
                批量禁用
              </Button>
              <Button
                variant="destructive"
                onClick={handleBatchDelete}
                disabled={selected.length === 0}
              >
                <Trash2 className="mr-1 h-4 w-4" /> 批量删除
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={(checked) =>
                        setSelected(checked ? pagedList.map((r) => r.id) : [])
                      }
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">规则名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">规则类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">适用范围</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">定价方式</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">基础价</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">价格区间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">单位</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">佣金比例</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">生效日期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">失效日期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={13} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : pagedList.length === 0 ? (
                  <tr>
                    <td colSpan={13} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  pagedList.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={selected.includes(row.id)}
                          onCheckedChange={(checked) => toggleSelect(row.id, Boolean(checked))}
                        />
                      </td>
                      <td className="px-4 py-3 text-sm">{row.ruleName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{labelOf(ruleTypeOptions, row.ruleType)}</td>
                      <td className="px-4 py-3 text-sm">
                        {labelOf(scopeOptions, row.applicableScope)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {labelOf(pricingMethodOptions, row.pricingMethod)}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.basePrice ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {row.minPrice ?? '-'} - {row.maxPrice ?? '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {labelOf(priceUnitOptions, row.priceUnit)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {row.commissionRate != null ? `${row.commissionRate}%` : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.effectiveDate || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.expiryDate || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={row.status === 'active' ? 'default' : 'destructive'}>
                          {statusLabel[row.status ?? ''] || row.status || '-'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleStatus(row)}
                          >
                            {row.status === 'active' ? '禁用' : '启用'}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(row)}
                          >
                            <Trash2 className="mr-1 h-4 w-4" /> 删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={filtered.length}
              onPageChange={setPage}
              onSizeChange={(s) => {
                setPageSize(s)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form.id ? '编辑定价规则' : '新建定价规则'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
            <div className="space-y-2">
              <Label>
                规则名称 <span className="text-destructive">*</span>
              </Label>
              <Input
                value={form.ruleName}
                onChange={(e) => setForm({ ...form, ruleName: e.target.value })}
                placeholder="请输入规则名称"
              />
            </div>
            <div className="space-y-2">
              <Label>规则类型</Label>
              <Select
                value={form.ruleType || 'all'}
                onValueChange={(v) => setForm({ ...form, ruleType: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择规则类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {ruleTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>适用范围</Label>
              <Select
                value={form.applicableScope || 'all'}
                onValueChange={(v) => setForm({ ...form, applicableScope: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择适用范围" />
                </SelectTrigger>
                <SelectContent>
                  {scopeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>定价方式</Label>
              <Select
                value={form.pricingMethod || 'all'}
                onValueChange={(v) => setForm({ ...form, pricingMethod: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择定价方式" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {pricingMethodOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>基础价</Label>
              <Input
                type="number"
                step="0.01"
                value={form.basePrice}
                onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                placeholder="请输入基础价"
              />
            </div>
            <div className="space-y-2">
              <Label>最低价</Label>
              <Input
                type="number"
                step="0.01"
                value={form.minPrice}
                onChange={(e) => setForm({ ...form, minPrice: e.target.value })}
                placeholder="请输入最低价"
              />
            </div>
            <div className="space-y-2">
              <Label>最高价</Label>
              <Input
                type="number"
                step="0.01"
                value={form.maxPrice}
                onChange={(e) => setForm({ ...form, maxPrice: e.target.value })}
                placeholder="请输入最高价"
              />
            </div>
            <div className="space-y-2">
              <Label>价格单位</Label>
              <Select
                value={form.priceUnit || 'all'}
                onValueChange={(v) => setForm({ ...form, priceUnit: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择价格单位" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {priceUnitOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>佣金比例（%）</Label>
              <Input
                type="number"
                step="0.01"
                value={form.commissionRate}
                onChange={(e) => setForm({ ...form, commissionRate: e.target.value })}
                placeholder="请输入佣金比例"
              />
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={form.status || 'active'}
                onValueChange={(v) => setForm({ ...form, status: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择状态" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(statusLabel).map((k) => (
                    <SelectItem key={k} value={k}>
                      {statusLabel[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>生效日期</Label>
              <Input
                type="date"
                value={form.effectiveDate}
                onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>失效日期</Label>
              <Input
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
