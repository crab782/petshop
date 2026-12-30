import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Megaphone, TrendingUp, Users, DollarSign, Plus, Edit, Trash2, Search, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  getMarketingPromotionList,
  createMarketingPromotion,
  updateMarketingPromotion,
  deleteMarketingPromotion,
  getPromotionStats
} from '@/api/merchant'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const typeOptions = [
  { value: '', label: '全部类型' },
  { value: 'coupon', label: '优惠券' },
  { value: 'discount', label: '折扣活动' },
  { value: 'flash_sale', label: '限时抢购' },
  { value: 'bundle', label: '套餐优惠' },
  { value: 'referral', label: '推荐奖励' }
]

const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'active', label: '进行中' },
  { value: 'pending', label: '未开始' },
  { value: 'ended', label: '已结束' },
  { value: 'disabled', label: '已禁用' }
]

const typeMap: Record<string, string> = {
  coupon: '优惠券',
  discount: '折扣活动',
  flash_sale: '限时抢购',
  bundle: '套餐优惠',
  referral: '推荐奖励'
}

const statusMap: Record<string, { text: string; className: string }> = {
  active: { text: '进行中', className: 'bg-green-100 text-green-700' },
  pending: { text: '未开始', className: 'bg-yellow-100 text-yellow-700' },
  ended: { text: '已结束', className: 'bg-gray-100 text-gray-700' },
  disabled: { text: '已禁用', className: 'bg-red-100 text-red-700' }
}

const emptyForm = {
  id: null as number | null,
  name: '',
  type: 'coupon',
  description: '',
  startDate: '',
  endDate: '',
  discountType: 'percentage',
  discountValue: 0,
  minPurchase: 0,
  maxDiscount: 0,
  totalQuantity: 0,
  perUserLimit: 1,
  applicableScope: 'all',
  isActive: true
}

const PromotionsList = () => {
  const [list, setList] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({ totalPromotions: 0, activePromotions: 0, totalUsed: 0, totalRevenue: 0 })

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [searchForm, setSearchForm] = useState({ name: '', type: '', status: '' })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ ...emptyForm })

  const fetchPromotions = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getMarketingPromotionList({
        page: page - 1,
        pageSize,
        name: searchForm.name || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined
      })
      const rows = Array.isArray(res) ? res : (res?.data ?? res?.list ?? [])
      setList(rows)
      setTotal(Array.isArray(res) ? rows.length : (res?.total ?? rows.length))
    } catch (error) {
      console.error('获取营销活动失败:', error)
      toast.error('获取营销活动失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm])

  const fetchStats = async () => {
    try {
      const res = await getPromotionStats()
      setStats({
        totalPromotions: res?.totalPromotions ?? 0,
        activePromotions: res?.activePromotions ?? 0,
        totalUsed: res?.totalUsed ?? 0,
        totalRevenue: res?.totalRevenue ?? 0
      })
    } catch (error) {
      console.error('获取营销统计失败:', error)
    }
  }

  useEffect(() => {
    fetchPromotions()
  }, [fetchPromotions])

  useEffect(() => {
    fetchStats()
  }, [])

  const handleSearch = () => {
    setPage(1)
    fetchPromotions()
  }

  const handleReset = () => {
    setSearchForm({ name: '', type: '', status: '' })
    setPage(1)
  }

  const handleAdd = () => {
    setForm({ ...emptyForm })
    setDialogOpen(true)
  }

  const handleEdit = (row: any) => {
    setForm({
      id: row.id ?? null,
      name: row.name || '',
      type: row.type || 'coupon',
      description: row.description || '',
      startDate: row.startDate?.split('T')[0] || row.startTime?.split('T')[0] || '',
      endDate: row.endDate?.split('T')[0] || row.endTime?.split('T')[0] || '',
      discountType: row.discountType || 'percentage',
      discountValue: row.discountValue ?? 0,
      minPurchase: row.minPurchase ?? 0,
      maxDiscount: row.maxDiscount ?? 0,
      totalQuantity: row.totalQuantity ?? 0,
      perUserLimit: row.perUserLimit ?? 1,
      applicableScope: row.applicableScope || 'all',
      isActive: row.isActive !== false
    })
    setDialogOpen(true)
  }

  const handleDelete = async (row: any) => {
    if (!window.confirm(`确定要删除营销活动「${row.name}」吗？`)) return
    try {
      await deleteMarketingPromotion(row.id)
      toast.success('删除成功')
      fetchPromotions()
      fetchStats()
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    if (!form.name) {
      toast.warning('请填写活动名称')
      return
    }
    if (!form.startDate || !form.endDate) {
      toast.warning('请选择活动时间')
      return
    }
    setSubmitting(true)
    try {
      const payload = { ...form, startTime: form.startDate, endTime: form.endDate }
      if (form.id) {
        await updateMarketingPromotion(form.id, payload)
        toast.success('更新成功')
      } else {
        await createMarketingPromotion(payload)
        toast.success('创建成功')
      }
      setDialogOpen(false)
      fetchPromotions()
      fetchStats()
    } catch (error) {
      toast.error(form.id ? '更新失败' : '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <Megaphone className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">活动总数</div>
              <div className="text-2xl font-bold">{stats.totalPromotions}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">进行中</div>
              <div className="text-2xl font-bold text-green-600">{stats.activePromotions}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">已使用数量</div>
              <div className="text-2xl font-bold text-orange-600">{stats.totalUsed}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">营销收入</div>
              <div className="text-2xl font-bold text-purple-600">¥{stats.totalRevenue.toLocaleString()}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>促销活动列表</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-1" />
              新增活动
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
            <Input
              value={searchForm.name}
              onChange={(e) => setSearchForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="搜索活动名称"
              className="max-w-xs"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <select
              value={searchForm.type}
              onChange={(e) => setSearchForm(prev => ({ ...prev, type: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              {typeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select
              value={searchForm.status}
              onChange={(e) => setSearchForm(prev => ({ ...prev, status: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <Button onClick={handleSearch}>
              <Search className="h-4 w-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>活动名称</TableHead>
                  <TableHead className="w-[120px]">活动类型</TableHead>
                  <TableHead className="w-[200px]">活动时间</TableHead>
                  <TableHead className="w-[100px] text-right">优惠力度</TableHead>
                  <TableHead className="w-[100px] text-right">参与人数</TableHead>
                  <TableHead className="w-[120px] text-right">带来收入</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[150px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{typeMap[row.type] || row.type}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {row.startDate || row.startTime ? dayjs(row.startDate || row.startTime).format('YYYY-MM-DD') : '-'} ~ {row.endDate || row.endTime ? dayjs(row.endDate || row.endTime).format('YYYY-MM-DD') : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      {row.discountValue ? (row.discountType === 'percentage' ? `${row.discountValue}%` : `¥${row.discountValue}`) : '-'}
                    </TableCell>
                    <TableCell className="text-right">{row.participants ?? row.usedCount ?? 0}</TableCell>
                    <TableCell className="text-right">¥{(row.revenue ?? 0).toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge className={statusMap[row.status]?.className}>
                        {statusMap[row.status]?.text || (row.isActive === false ? '已禁用' : '-')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="link" size="sm" onClick={() => handleEdit(row)}>
                          <Edit className="h-4 w-4 mr-1" />
                          编辑
                        </Button>
                        <Button variant="link" size="sm" className="text-red-600" onClick={() => handleDelete(row)}>
                          <Trash2 className="h-4 w-4 mr-1" />
                          删除
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {list.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">暂无活动数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}

          {total > 0 && (
            <div className="flex justify-end items-center gap-2 mt-4">
              <span className="text-sm text-gray-500">共 {total} 条</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
                className="rounded-md border px-2 py-1 text-sm"
              >
                <option value={10}>10条/页</option>
                <option value={20}>20条/页</option>
              </select>
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">第 {page} 页</span>
              <Button variant="outline" size="sm" disabled={page * pageSize >= total} onClick={() => setPage(prev => prev + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-[600px] max-h-[85vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>{form.id ? '编辑营销活动' : '新增营销活动'}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">活动名称 <span className="text-red-500">*</span></label>
              <Input value={form.name} onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))} placeholder="请输入活动名称" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">活动类型</label>
                <select value={form.type} onChange={(e) => setForm(prev => ({ ...prev, type: e.target.value }))} className="w-full px-3 py-2 border rounded-md">
                  {typeOptions.filter(o => o.value).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">适用范围</label>
                <select value={form.applicableScope} onChange={(e) => setForm(prev => ({ ...prev, applicableScope: e.target.value }))} className="w-full px-3 py-2 border rounded-md">
                  <option value="all">全部服务</option>
                  <option value="category">指定分类</option>
                  <option value="service">指定服务</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">活动描述</label>
              <textarea value={form.description} onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))} rows={3} className="w-full px-3 py-2 border rounded-md resize-none" placeholder="请输入活动描述" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">开始日期 <span className="text-red-500">*</span></label>
                <input value={form.startDate} onChange={(e) => setForm(prev => ({ ...prev, startDate: e.target.value }))} type="date" className="w-full px-3 py-2 border rounded-md" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">结束日期 <span className="text-red-500">*</span></label>
                <input value={form.endDate} onChange={(e) => setForm(prev => ({ ...prev, endDate: e.target.value }))} type="date" className="w-full px-3 py-2 border rounded-md" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">优惠类型</label>
                <select value={form.discountType} onChange={(e) => setForm(prev => ({ ...prev, discountType: e.target.value }))} className="w-full px-3 py-2 border rounded-md">
                  <option value="percentage">百分比折扣</option>
                  <option value="fixed">固定金额</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">优惠数值</label>
                <Input type="number" value={form.discountValue} onChange={(e) => setForm(prev => ({ ...prev, discountValue: Number(e.target.value) }))} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">最低消费</label>
                <Input type="number" value={form.minPurchase} onChange={(e) => setForm(prev => ({ ...prev, minPurchase: Number(e.target.value) }))} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">最高优惠</label>
                <Input type="number" value={form.maxDiscount} onChange={(e) => setForm(prev => ({ ...prev, maxDiscount: Number(e.target.value) }))} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">发放总量</label>
                <Input type="number" value={form.totalQuantity} onChange={(e) => setForm(prev => ({ ...prev, totalQuantity: Number(e.target.value) }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">每人限领</label>
                <Input type="number" value={form.perUserLimit} onChange={(e) => setForm(prev => ({ ...prev, perUserLimit: Number(e.target.value) }))} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">是否启用</label>
                <select value={form.isActive ? 'true' : 'false'} onChange={(e) => setForm(prev => ({ ...prev, isActive: e.target.value === 'true' }))} className="w-full px-3 py-2 border rounded-md">
                  <option value="true">启用</option>
                  <option value="false">禁用</option>
                </select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmit} disabled={submitting}>{submitting ? '保存中...' : '保存'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default PromotionsList
