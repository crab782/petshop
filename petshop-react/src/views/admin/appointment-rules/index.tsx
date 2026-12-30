import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Edit } from 'lucide-react'
import {
  getAppointmentRules,
  updateAppointmentRule,
  type AppointmentRule,
} from '@/api/admin/platformSetting'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

interface AppointmentForm {
  ruleName: string
  ruleType: string
  minAdvanceTime: string
  maxAdvanceTime: string
  cancelDeadline: string
  cancelPenaltyRate: string
  autoConfirmTimeout: string
  autoCompleteTimeout: string
  timeSlotDuration: string
  maxAppointmentsPerSlot: string
  status: string
}

const emptyForm: AppointmentForm = {
  ruleName: '',
  ruleType: '',
  minAdvanceTime: '',
  maxAdvanceTime: '',
  cancelDeadline: '',
  cancelPenaltyRate: '',
  autoConfirmTimeout: '',
  autoCompleteTimeout: '',
  timeSlotDuration: '',
  maxAppointmentsPerSlot: '',
  status: 'active',
}

const statusLabel: Record<string, string> = {
  active: '启用',
  inactive: '禁用',
}

const ruleTypeOptions = [
  { value: 'time', label: '时间' },
  { value: 'cancel', label: '取消' },
  { value: 'confirm', label: '确认' },
  { value: 'penalty', label: '违约金' },
]

const labelOf = (value?: string) =>
  ruleTypeOptions.find((opt) => opt.value === value)?.label || value || '-'

const toNumber = (value: string) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

export default function AppointmentRulesPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<AppointmentRule[]>([])
  const [filters, setFilters] = useState({ keyword: '', status: '', ruleType: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<AppointmentForm>(emptyForm)
  const [saving, setSaving] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAppointmentRules()
      const rows = Array.isArray(res) ? res : []
      setList(rows)
    } catch {
      toast.error('加载预约规则失败')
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

  const openEdit = (row: AppointmentRule) => {
    setForm({
      ruleName: row.ruleName ?? '',
      ruleType: row.ruleType ?? '',
      minAdvanceTime: row.minAdvanceTime != null ? String(row.minAdvanceTime) : '',
      maxAdvanceTime: row.maxAdvanceTime != null ? String(row.maxAdvanceTime) : '',
      cancelDeadline: row.cancelDeadline != null ? String(row.cancelDeadline) : '',
      cancelPenaltyRate: row.cancelPenaltyRate != null ? String(row.cancelPenaltyRate) : '',
      autoConfirmTimeout: row.autoConfirmTimeout != null ? String(row.autoConfirmTimeout) : '',
      autoCompleteTimeout: row.autoCompleteTimeout != null ? String(row.autoCompleteTimeout) : '',
      timeSlotDuration: row.timeSlotDuration != null ? String(row.timeSlotDuration) : '',
      maxAppointmentsPerSlot:
        row.maxAppointmentsPerSlot != null ? String(row.maxAppointmentsPerSlot) : '',
      status: row.status || 'active',
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.ruleName.trim()) {
      toast.warning('规则名称不能为空')
      return
    }
    const payload: Partial<AppointmentRule> = {
      ruleName: form.ruleName,
      ruleType: form.ruleType || undefined,
      minAdvanceTime: toNumber(form.minAdvanceTime),
      maxAdvanceTime: toNumber(form.maxAdvanceTime),
      cancelDeadline: toNumber(form.cancelDeadline),
      cancelPenaltyRate: toNumber(form.cancelPenaltyRate),
      autoConfirmTimeout: toNumber(form.autoConfirmTimeout),
      autoCompleteTimeout: toNumber(form.autoCompleteTimeout),
      timeSlotDuration: toNumber(form.timeSlotDuration),
      maxAppointmentsPerSlot: toNumber(form.maxAppointmentsPerSlot),
      status: form.status || 'active',
    }
    setSaving(true)
    try {
      await updateAppointmentRule(payload)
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
            <CardTitle>预约规则管理</CardTitle>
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
                  <th className="px-4 py-3 text-left text-sm font-medium">最小提前时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最大提前时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">取消截止</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">违约金比例</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">自动确认超时</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">自动完成超时</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">时段时长</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">每时段最大预约数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : pagedList.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  pagedList.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.ruleName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{labelOf(row.ruleType)}</td>
                      <td className="px-4 py-3 text-sm">{row.minAdvanceTime ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.maxAdvanceTime ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.cancelDeadline ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {row.cancelPenaltyRate != null ? `${row.cancelPenaltyRate}%` : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.autoConfirmTimeout ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.autoCompleteTimeout ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.timeSlotDuration ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.maxAppointmentsPerSlot ?? '-'}</td>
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
            <DialogTitle>编辑预约规则</DialogTitle>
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
            <div className="space-y-2">
              <Label>最小提前时间（分钟）</Label>
              <Input
                type="number"
                value={form.minAdvanceTime}
                onChange={(e) => setForm({ ...form, minAdvanceTime: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>最大提前时间（天）</Label>
              <Input
                type="number"
                value={form.maxAdvanceTime}
                onChange={(e) => setForm({ ...form, maxAdvanceTime: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>取消截止（分钟）</Label>
              <Input
                type="number"
                value={form.cancelDeadline}
                onChange={(e) => setForm({ ...form, cancelDeadline: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>违约金比例（%）</Label>
              <Input
                type="number"
                step="0.01"
                value={form.cancelPenaltyRate}
                onChange={(e) => setForm({ ...form, cancelPenaltyRate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>自动确认超时（分钟）</Label>
              <Input
                type="number"
                value={form.autoConfirmTimeout}
                onChange={(e) => setForm({ ...form, autoConfirmTimeout: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>自动完成超时（分钟）</Label>
              <Input
                type="number"
                value={form.autoCompleteTimeout}
                onChange={(e) => setForm({ ...form, autoCompleteTimeout: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>时段时长（分钟）</Label>
              <Input
                type="number"
                value={form.timeSlotDuration}
                onChange={(e) => setForm({ ...form, timeSlotDuration: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>每时段最大预约数</Label>
              <Input
                type="number"
                value={form.maxAppointmentsPerSlot}
                onChange={(e) => setForm({ ...form, maxAppointmentsPerSlot: e.target.value })}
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
