import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react'
import {
  getPromotionRules,
  createPromotionRule,
  updatePromotionRule,
  deletePromotionRule,
  type PromotionRule,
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

interface PromotionForm {
  id?: number
  ruleName: string
  promotionType: string
  discountValue: string
  discountType: string
  minPurchaseAmount: string
  maxDiscountAmount: string
  applicableScope: string
  usageLimit: string
  perUserLimit: string
  startTime: string
  endTime: string
  status: string
}

const emptyForm: PromotionForm = {
  ruleName: '',
  promotionType: 'discount',
  discountValue: '',
  discountType: 'percentage',
  minPurchaseAmount: '',
  maxDiscountAmount: '',
  applicableScope: 'all',
  usageLimit: '',
  perUserLimit: '',
  startTime: '',
  endTime: '',
  status: 'active',
}

const statusLabel: Record<string, string> = {
  active: '启用',
  inactive: '禁用',
  expired: '已过期',
}

const promotionTypeOptions = [
  { value: 'discount', label: '折扣' },
  { value: 'coupon', label: '优惠券' },
  { value: 'cashback', label: '返现' },
  { value: 'group_buy', label: '拼团' },
]

const discountTypeOptions = [
  { value: 'percentage', label: '百分比' },
  { value: 'fixed', label: '固定金额' },
]

const labelOf = (options: Array<{ value: string; label: string }>, value?: string) =>
  options.find((opt) => opt.value === value)?.label || value || '-'

const toNumber = (value: string) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

const toDatetimeLocal = (value?: string) => {
  if (!value) return ''
  const normalized = value.replace(' ', 'T')
  return normalized.length >= 16 ? normalized.slice(0, 16) : normalized
}

const toDatetimePayload = (value: string) => {
  const trimmed = value.trim()
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(trimmed)) return `${trimmed}:00`
  return trimmed
}

export default function PromotionRulesPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<PromotionRule[]>([])
  const [filters, setFilters] = useState({ keyword: '', status: '', promotionType: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [selected, setSelected] = useState<number[]>([])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<PromotionForm>(emptyForm)
  const [saving, setSaving] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPromotionRules()
      const rows = Array.isArray(res) ? res : []
      setList(rows)
      setSelected([])
    } catch {
      toast.error('加载优惠规则失败')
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
      if (filters.promotionType && row.promotionType !== filters.promotionType) return false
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

  const openEdit = (row: PromotionRule) => {
    setForm({
      id: row.id,
      ruleName: row.ruleName ?? '',
      promotionType: row.promotionType ?? '',
      discountValue: row.discountValue != null ? String(row.discountValue) : '',
      discountType: row.discountType ?? '',
      minPurchaseAmount: row.minPurchaseAmount != null ? String(row.minPurchaseAmount) : '',
      maxDiscountAmount: row.maxDiscountAmount != null ? String(row.maxDiscountAmount) : '',
      applicableScope: row.applicableScope ?? '',
      usageLimit: row.usageLimit != null ? String(row.usageLimit) : '',
      perUserLimit: row.perUserLimit != null ? String(row.perUserLimit) : '',
      startTime: toDatetimeLocal(row.startTime),
      endTime: toDatetimeLocal(row.endTime),
      status: row.status || 'active',
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.ruleName.trim()) {
      toast.warning('请输入规则名称')
      return
    }
    const payload: Partial<PromotionRule> = {
      ruleName: form.ruleName.trim(),
      promotionType: form.promotionType || undefined,
      discountValue: toNumber(form.discountValue),
      discountType: form.discountType || undefined,
      minPurchaseAmount: toNumber(form.minPurchaseAmount),
      maxDiscountAmount: toNumber(form.maxDiscountAmount),
      applicableScope: form.applicableScope.trim() || undefined,
      usageLimit: toNumber(form.usageLimit),
      perUserLimit: toNumber(form.perUserLimit),
      startTime: toDatetimePayload(form.startTime),
      endTime: toDatetimePayload(form.endTime),
      status: form.status || 'active',
    }
    setSaving(true)
    try {
      if (form.id) {
        await updatePromotionRule(form.id, payload)
        toast.success('更新成功')
      } else {
        await createPromotionRule(payload)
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

  const handleDelete = async (row: PromotionRule) => {
    if (!window.confirm(`确定删除优惠规则「${row.ruleName || row.id}」吗？`)) return
    try {
      await deletePromotionRule(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const handleToggleStatus = async (row: PromotionRule) => {
    const nextStatus = row.status === 'active' ? 'inactive' : 'active'
    try {
      await updatePromotionRule(row.id, { ...row, status: nextStatus })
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
    const rows = list.filter((row) => selected.includes(row.id))
    try {
      await Promise.all(rows.map((row) => updatePromotionRule(row.id, { ...row, status })))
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
    if (!window.confirm(`确定删除选中的 ${selected.length} 条优惠规则吗？`)) return
    try {
      await Promise.all(selected.map((id) => deletePromotionRule(id)))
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
            <CardTitle>优惠规则管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" /> 新建优惠规则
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
              value={filters.promotionType || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, promotionType: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="全部促销类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部促销类型</SelectItem>
                {promotionTypeOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                setFilters({ keyword: '', status: '', promotionType: '' })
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
                  <th className="px-4 py-3 text-left text-sm font-medium">促销类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">优惠类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">优惠值</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最低消费</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最大优惠</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">适用范围</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">使用限制</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">开始时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">结束时间</th>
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
                      <td className="px-4 py-3 text-sm">
                        {labelOf(promotionTypeOptions, row.promotionType)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {labelOf(discountTypeOptions, row.discountType)}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.discountValue ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.minPurchaseAmount ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.maxDiscountAmount ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.applicableScope || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        总 {row.usageLimit ?? '不限'} / 每人 {row.perUserLimit ?? '不限'}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.startTime || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.endTime || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            row.status === 'active'
                              ? 'default'
                              : row.status === 'expired'
                                ? 'secondary'
                                : 'destructive'
                          }
                        >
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
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form.id ? '编辑优惠规则' : '新建优惠规则'}</DialogTitle>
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
              <Label>促销类型</Label>
              <Select
                value={form.promotionType || 'all'}
                onValueChange={(v) => setForm({ ...form, promotionType: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择促销类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {promotionTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>优惠类型</Label>
              <Select
                value={form.discountType || 'all'}
                onValueChange={(v) => setForm({ ...form, discountType: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择优惠类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {discountTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>优惠值</Label>
              <Input
                type="number"
                step="0.01"
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                placeholder="请输入优惠值"
              />
            </div>
            <div className="space-y-2">
              <Label>最低消费</Label>
              <Input
                type="number"
                step="0.01"
                value={form.minPurchaseAmount}
                onChange={(e) => setForm({ ...form, minPurchaseAmount: e.target.value })}
                placeholder="请输入最低消费金额"
              />
            </div>
            <div className="space-y-2">
              <Label>最大优惠</Label>
              <Input
                type="number"
                step="0.01"
                value={form.maxDiscountAmount}
                onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })}
                placeholder="请输入最大优惠金额"
              />
            </div>
            <div className="space-y-2">
              <Label>适用范围</Label>
              <Input
                value={form.applicableScope}
                onChange={(e) => setForm({ ...form, applicableScope: e.target.value })}
                placeholder="如 all / category / merchant"
              />
            </div>
            <div className="space-y-2">
              <Label>使用次数限制</Label>
              <Input
                type="number"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                placeholder="请输入使用次数限制"
              />
            </div>
            <div className="space-y-2">
              <Label>每人限用次数</Label>
              <Input
                type="number"
                value={form.perUserLimit}
                onChange={(e) => setForm({ ...form, perUserLimit: e.target.value })}
                placeholder="请输入每人限用次数"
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
              <Label>开始时间</Label>
              <Input
                type="datetime-local"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>结束时间</Label>
              <Input
                type="datetime-local"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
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
