import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react'
import { getIncentives, createIncentive, updateIncentive, deleteIncentive } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const typeOptions = [
  { label: '积分奖励', value: 'points' },
  { label: '优惠券奖励', value: 'coupon' },
  { label: '现金奖励', value: 'cash' },
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' },
]

const defaultForm = {
  name: '',
  type: 'points',
  rewardValue: 0,
  minRating: 0,
  minOrders: 0,
  description: '',
  status: 'active',
}

export default function IncentivesPage() {
  const [loading, setLoading] = useState(false)
  const [incentives, setIncentives] = useState<any[]>([])
  const [searchForm, setSearchForm] = useState({ keyword: '', type: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentIncentive, setCurrentIncentive] = useState<any>(null)
  const [form, setForm] = useState<any>(defaultForm)

  const loadIncentives = useCallback(async () => {
    setLoading(true)
    try {
      const response: any = await getIncentives({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined,
      })
      setIncentives(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载激励规则失败')
      console.error('Error loading incentives:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  useEffect(() => {
    loadIncentives()
  }, [loadIncentives])

  const handleSearch = () => {
    setPage(1)
    if (page === 1) setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', type: '', status: '' })
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleOpenCreate = () => {
    setIsEdit(false)
    setCurrentIncentive(null)
    setForm({ ...defaultForm })
    setDialogVisible(true)
  }

  const handleOpenEdit = (incentive: any) => {
    setIsEdit(true)
    setCurrentIncentive(incentive)
    setForm({
      name: incentive.name || '',
      type: incentive.type || 'points',
      rewardValue: incentive.rewardValue ?? incentive.value ?? 0,
      minRating: incentive.minRating ?? incentive.condition?.minRating ?? 0,
      minOrders: incentive.minOrders ?? incentive.condition?.minOrders ?? 0,
      description: incentive.description || '',
      status: incentive.status || 'active',
    })
    setDialogVisible(true)
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.warning('请输入规则名称')
      return
    }
    const payload = {
      name: form.name,
      type: form.type,
      value: Number(form.rewardValue) || 0,
      condition: {
        minRating: Number(form.minRating) || 0,
        minOrders: Number(form.minOrders) || 0,
      },
      description: form.description || undefined,
      status: form.status,
    }
    try {
      if (isEdit && currentIncentive) {
        await updateIncentive(currentIncentive.id, payload as any)
        toast.success('更新成功')
      } else {
        await createIncentive(payload as any)
        toast.success('创建成功')
      }
      setDialogVisible(false)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '创建失败')
      console.error('Error saving incentive:', error)
    }
  }

  const handleToggleStatus = async (incentive: any) => {
    const newStatus = incentive.status === 'active' ? 'inactive' : 'active'
    try {
      await updateIncentive(incentive.id, { status: newStatus } as any)
      toast.success(newStatus === 'active' ? '已启用' : '已禁用')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('状态更新失败')
    }
  }

  const handleDelete = async (incentive: any) => {
    if (!window.confirm(`确定要删除激励规则「${incentive.name}」吗？`)) return
    try {
      await deleteIncentive(incentive.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('删除失败')
      console.error('Error deleting incentive:', error)
    }
  }

  const getTypeLabel = (type: string) => typeOptions.find((t) => t.value === type)?.label || type

  return (
    <div className="incentive-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>口碑管理</span>
        <span>/</span>
        <span className="text-foreground">激励规则</span>
      </nav>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>关键词</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchForm.keyword}
                  onChange={(e) => setSearchForm({ ...searchForm, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="规则名称"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>奖励类型</Label>
              <Select
                value={searchForm.type || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, type: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {typeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={searchForm.status || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, status: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">激励规则列表</CardTitle>
            <Button onClick={handleOpenCreate}>
              <Plus className="mr-2 h-4 w-4" /> 新增规则
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">规则名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">奖励类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">奖励值</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最低评分</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最低订单数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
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
                ) : incentives.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  incentives.map((incentive) => (
                    <tr key={incentive.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{incentive.name}</td>
                      <td className="px-4 py-3 text-sm">{getTypeLabel(incentive.type)}</td>
                      <td className="px-4 py-3 text-sm">{incentive.rewardValue ?? incentive.value ?? 0}</td>
                      <td className="px-4 py-3 text-sm">{incentive.minRating ?? incentive.condition?.minRating ?? 0}</td>
                      <td className="px-4 py-3 text-sm">{incentive.minOrders ?? incentive.condition?.minOrders ?? 0}</td>
                      <td className="max-w-[260px] truncate px-4 py-3 text-sm">{incentive.description || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={incentive.status === 'active' ? 'default' : 'secondary'}>
                          {incentive.status === 'active' ? '启用' : '禁用'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleOpenEdit(incentive)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleToggleStatus(incentive)}>
                            {incentive.status === 'active' ? '禁用' : '启用'}
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(incentive)}>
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
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{isEdit ? '编辑激励规则' : '新增激励规则'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>规则名称</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="请输入规则名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>奖励类型</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {typeOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>奖励值</Label>
                <Input
                  type="number"
                  value={form.rewardValue}
                  onChange={(e) => setForm({ ...form, rewardValue: Number(e.target.value) })}
                  placeholder="积分/金额"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>最低评分</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={form.minRating}
                  onChange={(e) => setForm({ ...form, minRating: Number(e.target.value) })}
                  placeholder="最低评分"
                />
              </div>
              <div className="space-y-2">
                <Label>最低订单数</Label>
                <Input
                  type="number"
                  value={form.minOrders}
                  onChange={(e) => setForm({ ...form, minOrders: Number(e.target.value) })}
                  placeholder="最低订单数"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>规则描述</Label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="min-h-[80px] w-full rounded-md border p-2"
                placeholder="请输入规则描述"
              ></textarea>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
