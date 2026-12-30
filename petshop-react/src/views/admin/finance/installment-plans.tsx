import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import {
  createInstallmentPlan,
  deleteInstallmentPlan,
  getInstallmentPlans,
  updateInstallmentPlan,
  updateInstallmentPlanStatus,
  type InstallmentPlan,
} from '@/api/finance'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' },
]

interface PlanForm {
  id?: number
  name: string
  provider: string
  minAmount: number
  maxAmount: number
  periods: string
  interestRates: string
  status: string
}

const emptyForm: PlanForm = {
  name: '',
  provider: '',
  minAmount: 1000,
  maxAmount: 50000,
  periods: '3,6,12',
  interestRates: '0.03,0.04,0.05',
  status: 'active',
}

const formatAmount = (amount: number) => `¥${Number(amount || 0).toLocaleString()}`

export function InstallmentPlans() {
  const [loading, setLoading] = useState(false)
  const [allPlans, setAllPlans] = useState<InstallmentPlan[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const [searchName, setSearchName] = useState('')
  const [searchStatus, setSearchStatus] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('新增分期方案')
  const [formLoading, setFormLoading] = useState(false)
  const [form, setForm] = useState<PlanForm>(emptyForm)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getInstallmentPlans()
      setAllPlans(Array.isArray(res) ? res : [])
    } catch {
      toast.error('获取分期方案列表失败')
    } finally {
      setLoading(false)
    }
  }, [tick])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const filteredPlans = useMemo(() => {
    return allPlans.filter((plan) => {
      if (searchName && !(plan.name || '').includes(searchName)) return false
      if (searchStatus && plan.status !== searchStatus) return false
      return true
    })
  }, [allPlans, searchName, searchStatus])

  const tableData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredPlans.slice(start, start + pageSize)
  }, [filteredPlans, currentPage, pageSize])

  const handleSearch = () => {
    setCurrentPage(1)
  }

  const handleReset = () => {
    setSearchName('')
    setSearchStatus('')
    setCurrentPage(1)
  }

  const handleAdd = () => {
    setForm({ ...emptyForm })
    setDialogTitle('新增分期方案')
    setDialogOpen(true)
  }

  const handleEdit = (row: InstallmentPlan) => {
    setForm({
      id: row.id,
      name: row.name ?? '',
      provider: row.provider ?? '',
      minAmount: Number(row.minAmount ?? 0),
      maxAmount: Number(row.maxAmount ?? 0),
      periods: row.periods ?? '',
      interestRates: row.interestRates ?? '',
      status: row.status ?? 'active',
    })
    setDialogTitle('编辑分期方案')
    setDialogOpen(true)
  }

  const handleStatusChange = async (row: InstallmentPlan) => {
    try {
      const newStatus = row.status === 'active' ? 'inactive' : 'active'
      await updateInstallmentPlanStatus(row.id, newStatus)
      toast.success('状态更新成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('状态更新失败')
    }
  }

  const handleDelete = async (row: InstallmentPlan) => {
    if (!window.confirm(`确定删除分期方案「${row.name}」吗？`)) return
    try {
      await deleteInstallmentPlan(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.warning('请输入方案名称')
      return
    }
    setFormLoading(true)
    try {
      const payload: Partial<InstallmentPlan> = {
        name: form.name.trim(),
        provider: form.provider.trim() || undefined,
        minAmount: Number(form.minAmount),
        maxAmount: Number(form.maxAmount),
        periods: form.periods.trim(),
        interestRates: form.interestRates.trim(),
        status: form.status,
      }
      if (form.id) {
        await updateInstallmentPlan(form.id, payload)
        toast.success('更新成功')
      } else {
        await createInstallmentPlan(payload)
        toast.success('创建成功')
      }
      setDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('操作失败')
    } finally {
      setFormLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">分期方案管理</h1>
        <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
          <RefreshCw className="mr-2 h-4 w-4" /> 刷新
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label>方案名称</Label>
              <Input
                className="w-48"
                placeholder="请输入方案名称"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select value={searchStatus || 'all'} onValueChange={(v) => setSearchStatus(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  {statusOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSearch}>搜索</Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>方案列表</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="mr-1 h-4 w-4" /> 新增方案
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">方案名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">供应商</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">金额范围</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">可选期数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">利率配置</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : tableData.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  tableData.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.id}</td>
                      <td className="px-4 py-3 text-sm">{row.name}</td>
                      <td className="px-4 py-3 text-sm">{row.provider || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {formatAmount(row.minAmount)} - {formatAmount(row.maxAmount)}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.periods || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.interestRates || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={row.status === 'active' ? 'default' : 'secondary'}>
                          {row.status === 'active' ? '启用' : '禁用'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => handleStatusChange(row)}>
                            {row.status === 'active' ? '禁用' : '启用'}
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleEdit(row)}>
                            <Pencil className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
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
              currentPage={currentPage}
              pageSize={pageSize}
              total={filteredPlans.length}
              onPageChange={setCurrentPage}
              onSizeChange={(s) => {
                setPageSize(s)
                setCurrentPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>方案名称 *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="请输入方案名称"
              />
            </div>
            <div className="space-y-2">
              <Label>供应商</Label>
              <Input
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
                placeholder="如 内部分期 / 第三方分期 / 银行分期"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>最小金额</Label>
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  value={form.minAmount}
                  onChange={(e) => setForm({ ...form, minAmount: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>最大金额</Label>
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  value={form.maxAmount}
                  onChange={(e) => setForm({ ...form, maxAmount: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>可选期数（逗号分隔）</Label>
              <Input
                value={form.periods}
                onChange={(e) => setForm({ ...form, periods: e.target.value })}
                placeholder="如 3,6,12"
              />
            </div>
            <div className="space-y-2">
              <Label>利率配置（逗号分隔，与期数对应）</Label>
              <Input
                value={form.interestRates}
                onChange={(e) => setForm({ ...form, interestRates: e.target.value })}
                placeholder="如 0.03,0.04,0.05"
              />
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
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
            <Button onClick={handleSubmit} disabled={formLoading}>
              {formLoading ? '保存中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default InstallmentPlans
