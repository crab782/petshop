import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react'
import { getCoupons, createCoupon, updateCoupon, deleteCoupon } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const typeOptions = [
  { label: '固定金额', value: 'fixed' },
  { label: '百分比折扣', value: 'percent' },
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' },
]

const defaultForm = {
  name: '',
  type: 'fixed',
  value: 0,
  minAmount: 0,
  totalCount: 0,
  perUserLimit: 1,
  startTime: '',
  endTime: '',
  status: 'active',
}

export default function CouponsPage() {
  const [loading, setLoading] = useState(false)
  const [couponList, setCouponList] = useState<any[]>([])
  const [searchForm, setSearchForm] = useState({ keyword: '', type: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [dialogVisible, setDialogVisible] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentCoupon, setCurrentCoupon] = useState<any>(null)
  const [couponForm, setCouponForm] = useState<any>(defaultForm)

  const loadCoupons = useCallback(async () => {
    setLoading(true)
    try {
      const response: any = await getCoupons({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined,
      })
      setCouponList(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载优惠券列表失败')
      console.error('Error loading coupons:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  useEffect(() => {
    loadCoupons()
  }, [loadCoupons])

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
    setCurrentCoupon(null)
    setCouponForm({ ...defaultForm })
    setDialogVisible(true)
  }

  const handleOpenEdit = (coupon: any) => {
    setIsEdit(true)
    setCurrentCoupon(coupon)
    setCouponForm({
      name: coupon.name || '',
      type: coupon.type || 'fixed',
      value: coupon.value || 0,
      minAmount: coupon.minAmount || 0,
      totalCount: coupon.totalCount ?? coupon.totalQuantity ?? 0,
      perUserLimit: coupon.perUserLimit ?? 1,
      startTime: coupon.startTime || coupon.validStart || '',
      endTime: coupon.endTime || coupon.validEnd || '',
      status: coupon.status || 'active',
    })
    setDialogVisible(true)
  }

  const handleSubmit = async () => {
    if (!couponForm.name.trim()) {
      toast.warning('请输入优惠券名称')
      return
    }
    try {
      if (isEdit && currentCoupon) {
        await updateCoupon(currentCoupon.id, couponForm as any)
        toast.success('更新成功')
      } else {
        await createCoupon(couponForm as any)
        toast.success('创建成功')
      }
      setDialogVisible(false)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '创建失败')
      console.error('Error saving coupon:', error)
    }
  }

  const handleDelete = async (coupon: any) => {
    if (!window.confirm(`确定要删除优惠券「${coupon.name}」吗？`)) return
    try {
      await deleteCoupon(coupon.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('删除失败')
      console.error('Error deleting coupon:', error)
    }
  }

  const getTypeBadge = (type: string) => {
    const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
      fixed: { variant: 'default', label: '固定金额' },
      percent: { variant: 'secondary', label: '百分比' },
    }
    return map[type] || { variant: 'secondary', label: type }
  }

  const getStatusBadge = (status: string) => {
    const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
      active: { variant: 'default', label: '启用' },
      inactive: { variant: 'secondary', label: '禁用' },
    }
    return map[status] || { variant: 'secondary', label: status }
  }

  return (
    <div className="coupon-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>CRM 管理</span>
        <span>/</span>
        <span className="text-foreground">优惠券管理</span>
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
                  placeholder="优惠券名称"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>类型</Label>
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
            <CardTitle className="text-lg">优惠券列表</CardTitle>
            <Button onClick={handleOpenCreate}>
              <Plus className="mr-2 h-4 w-4" /> 新建优惠券
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">优惠值</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最低消费</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">发放/已用</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">有效期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : couponList.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  couponList.map((coupon) => (
                    <tr key={coupon.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{coupon.id}</td>
                      <td className="px-4 py-3 text-sm">{coupon.name}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getTypeBadge(coupon.type).variant}>{getTypeBadge(coupon.type).label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {coupon.type === 'fixed' ? `¥${coupon.value}` : `${coupon.value}%`}
                      </td>
                      <td className="px-4 py-3 text-sm">¥{coupon.minAmount}</td>
                      <td className="px-4 py-3 text-sm">
                        {coupon.usedCount ?? coupon.usedQuantity ?? 0}/{coupon.totalCount ?? coupon.totalQuantity ?? 0}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div>{coupon.startTime || coupon.validStart || '-'}</div>
                        <div className="text-muted-foreground">至 {coupon.endTime || coupon.validEnd || '-'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadge(coupon.status).variant}>{getStatusBadge(coupon.status).label}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleOpenEdit(coupon)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(coupon)}>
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
            <DialogTitle>{isEdit ? '编辑优惠券' : '新建优惠券'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>优惠券名称</Label>
              <Input
                value={couponForm.name}
                onChange={(e) => setCouponForm({ ...couponForm, name: e.target.value })}
                placeholder="请输入优惠券名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>优惠类型</Label>
                <Select value={couponForm.type} onValueChange={(v) => setCouponForm({ ...couponForm, type: v })}>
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
                <Label>{couponForm.type === 'fixed' ? '优惠金额 (元)' : '折扣比例 (%)'}</Label>
                <Input
                  type="number"
                  value={couponForm.value}
                  onChange={(e) => setCouponForm({ ...couponForm, value: Number(e.target.value) })}
                  placeholder="优惠值"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>最低消费金额 (元)</Label>
                <Input
                  type="number"
                  value={couponForm.minAmount}
                  onChange={(e) => setCouponForm({ ...couponForm, minAmount: Number(e.target.value) })}
                  placeholder="最低消费金额"
                />
              </div>
              <div className="space-y-2">
                <Label>发放总量</Label>
                <Input
                  type="number"
                  value={couponForm.totalCount}
                  onChange={(e) => setCouponForm({ ...couponForm, totalCount: Number(e.target.value) })}
                  placeholder="发放总量"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>开始时间</Label>
                <Input
                  type="datetime-local"
                  value={couponForm.startTime}
                  onChange={(e) => setCouponForm({ ...couponForm, startTime: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>结束时间</Label>
                <Input
                  type="datetime-local"
                  value={couponForm.endTime}
                  onChange={(e) => setCouponForm({ ...couponForm, endTime: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>每人限领</Label>
                <Input
                  type="number"
                  value={couponForm.perUserLimit}
                  onChange={(e) => setCouponForm({ ...couponForm, perUserLimit: Number(e.target.value) })}
                  placeholder="每人限领数量"
                />
              </div>
              <div className="space-y-2">
                <Label>状态</Label>
                <Select value={couponForm.status} onValueChange={(v) => setCouponForm({ ...couponForm, status: v })}>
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
