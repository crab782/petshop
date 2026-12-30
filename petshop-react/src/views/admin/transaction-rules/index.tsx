import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Edit } from 'lucide-react'
import {
  getTransactionRules,
  updateTransactionRule,
  type TransactionRule,
} from '@/api/admin/platformSetting'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

interface TransactionForm {
  ruleName: string
  ruleType: string
  paymentMethods: string
  minPaymentAmount: string
  maxPaymentAmount: string
  refundDeadline: string
  refundFeeRate: string
  settlementCycle: string
  settlementMinAmount: string
  escrowPeriod: string
  autoConfirmDays: string
  status: string
}

const emptyForm: TransactionForm = {
  ruleName: '',
  ruleType: '',
  paymentMethods: '',
  minPaymentAmount: '',
  maxPaymentAmount: '',
  refundDeadline: '',
  refundFeeRate: '',
  settlementCycle: '',
  settlementMinAmount: '',
  escrowPeriod: '',
  autoConfirmDays: '',
  status: 'active',
}

const statusLabel: Record<string, string> = {
  active: '启用',
  inactive: '禁用',
}

const ruleTypeOptions = [
  { value: 'payment', label: '支付' },
  { value: 'refund', label: '退款' },
  { value: 'settlement', label: '结算' },
]

const labelOf = (value?: string) =>
  ruleTypeOptions.find((opt) => opt.value === value)?.label || value || '-'

const toNumber = (value: string) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

export default function TransactionRulesPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<TransactionRule[]>([])
  const [filters, setFilters] = useState({ keyword: '', status: '', ruleType: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<TransactionForm>(emptyForm)
  const [saving, setSaving] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getTransactionRules()
      const rows = Array.isArray(res) ? res : []
      setList(rows)
    } catch {
      toast.error('加载交易规则失败')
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
      if (filters.ruleType && row.ruleType !== filters.ruleType) return false
      return true
    })
  }, [list, filters])

  const pagedList = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  )

  const openEdit = (row: TransactionRule) => {
    setForm({
      ruleName: row.ruleName ?? '',
      ruleType: row.ruleType ?? '',
      paymentMethods: row.paymentMethods ?? '',
      minPaymentAmount: row.minPaymentAmount != null ? String(row.minPaymentAmount) : '',
      maxPaymentAmount: row.maxPaymentAmount != null ? String(row.maxPaymentAmount) : '',
      refundDeadline: row.refundDeadline != null ? String(row.refundDeadline) : '',
      refundFeeRate: row.refundFeeRate != null ? String(row.refundFeeRate) : '',
      settlementCycle: row.settlementCycle != null ? String(row.settlementCycle) : '',
      settlementMinAmount: row.settlementMinAmount != null ? String(row.settlementMinAmount) : '',
      escrowPeriod: row.escrowPeriod != null ? String(row.escrowPeriod) : '',
      autoConfirmDays: row.autoConfirmDays != null ? String(row.autoConfirmDays) : '',
      status: row.status || 'active',
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.ruleName.trim()) {
      toast.warning('规则名称不能为空')
      return
    }
    const payload: Partial<TransactionRule> = {
      ruleName: form.ruleName,
      ruleType: form.ruleType || undefined,
      paymentMethods: form.paymentMethods.trim(),
      minPaymentAmount: toNumber(form.minPaymentAmount),
      maxPaymentAmount: toNumber(form.maxPaymentAmount),
      refundDeadline: toNumber(form.refundDeadline),
      refundFeeRate: toNumber(form.refundFeeRate),
      settlementCycle: toNumber(form.settlementCycle),
      settlementMinAmount: toNumber(form.settlementMinAmount),
      escrowPeriod: toNumber(form.escrowPeriod),
      autoConfirmDays: toNumber(form.autoConfirmDays),
      status: form.status || 'active',
    }
    setSaving(true)
    try {
      await updateTransactionRule(payload)
      toast.success('更新成功')
      setDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>交易规则管理</CardTitle>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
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
              value={filters.ruleType || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, ruleType: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="全部规则类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部规则类型</SelectItem>
                {ruleTypeOptions.map((opt) => (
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
                setFilters({ keyword: '', status: '', ruleType: '' })
                setPage(1)
              }}
            >
              重置
            </Button>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">规则名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">规则类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">支付方式</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最小支付金额</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最大支付金额</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">退款期限</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">退款手续费率</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">结算周期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最低结算金额</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">托管期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">自动确认天数</th>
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
                      <td className="px-4 py-3 text-sm">{row.ruleName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{labelOf(row.ruleType)}</td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-sm" title={row.paymentMethods}>
                        {row.paymentMethods || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.minPaymentAmount ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.maxPaymentAmount ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.refundDeadline ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {row.refundFeeRate != null ? `${row.refundFeeRate}%` : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.settlementCycle ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.settlementMinAmount ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.escrowPeriod ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.autoConfirmDays ?? '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={row.status === 'active' ? 'default' : 'destructive'}>
                          {statusLabel[row.status ?? ''] || row.status || '-'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                          <Edit className="mr-1 h-4 w-4" /> 编辑
                        </Button>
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
            <DialogTitle>编辑交易规则</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
            <div className="space-y-2">
              <Label>规则名称</Label>
              <Input value={form.ruleName} readOnly disabled />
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
            <div className="space-y-2 md:col-span-2">
              <Label>支付方式</Label>
              <Input
                value={form.paymentMethods}
                onChange={(e) => setForm({ ...form, paymentMethods: e.target.value })}
                placeholder='如 ["wechat","alipay"]'
              />
            </div>
            <div className="space-y-2">
              <Label>最小支付金额</Label>
              <Input
                type="number"
                step="0.01"
                value={form.minPaymentAmount}
                onChange={(e) => setForm({ ...form, minPaymentAmount: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>最大支付金额</Label>
              <Input
                type="number"
                step="0.01"
                value={form.maxPaymentAmount}
                onChange={(e) => setForm({ ...form, maxPaymentAmount: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>退款期限（天）</Label>
              <Input
                type="number"
                value={form.refundDeadline}
                onChange={(e) => setForm({ ...form, refundDeadline: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>退款手续费率（%）</Label>
              <Input
                type="number"
                step="0.01"
                value={form.refundFeeRate}
                onChange={(e) => setForm({ ...form, refundFeeRate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>结算周期（天）</Label>
              <Input
                type="number"
                value={form.settlementCycle}
                onChange={(e) => setForm({ ...form, settlementCycle: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>最低结算金额</Label>
              <Input
                type="number"
                step="0.01"
                value={form.settlementMinAmount}
                onChange={(e) => setForm({ ...form, settlementMinAmount: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>托管期（天）</Label>
              <Input
                type="number"
                value={form.escrowPeriod}
                onChange={(e) => setForm({ ...form, escrowPeriod: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>自动确认天数</Label>
              <Input
                type="number"
                value={form.autoConfirmDays}
                onChange={(e) => setForm({ ...form, autoConfirmDays: e.target.value })}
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
