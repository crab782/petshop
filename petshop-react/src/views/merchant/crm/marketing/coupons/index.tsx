import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Plus, Edit, Trash2, Search, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import { getCoupons, createCoupon, updateCoupon, deleteCoupon, Coupon } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const CouponList = () => {
  const navigate = useNavigate()
  const [couponList, setCouponList] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [searchForm, setSearchForm] = useState({
    keyword: '',
    type: '',
    status: ''
  })

  const [formData, setFormData] = useState({
    name: '',
    type: 'discount' as 'discount' | 'reduction' | 'shipping',
    value: 0,
    minPurchase: 0,
    maxDiscount: 0,
    totalQuantity: 100,
    perLimit: 1,
    validType: 'period' as 'date' | 'period',
    validDays: 30,
    status: 'draft' as 'draft' | 'active' | 'ended' | 'disabled'
  })

  const typeMap: Record<string, string> = {
    discount: '折扣券',
    reduction: '满减券',
    shipping: '包邮券'
  }

  const statusMap: Record<string, { text: string; className: string }> = {
    draft: { text: '草稿', className: 'bg-gray-100 text-gray-700' },
    active: { text: '生效中', className: 'bg-green-100 text-green-700' },
    ended: { text: '已结束', className: 'bg-blue-100 text-blue-700' },
    disabled: { text: '已禁用', className: 'bg-red-100 text-red-700' }
  }

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      const res: any = await getCoupons({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined
      })
      const list = Array.isArray(res) ? res : (res?.data ?? [])
      setCouponList(list)
      setTotal(Array.isArray(res) ? list.length : (res?.total ?? 0))
    } catch (error) {
      console.error('获取优惠券列表失败:', error)
      toast.error('获取优惠券列表失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchCouponsRef = useRef(fetchCoupons)
  fetchCouponsRef.current = fetchCoupons

  const handleSearch = () => {
    setPage(1)
    fetchCoupons()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', type: '', status: '' })
    setPage(1)
    fetchCoupons()
  }

  const handleAdd = () => {
    setEditingCoupon(null)
    setFormData({
      name: '',
      type: 'discount',
      value: 0,
      minPurchase: 0,
      maxDiscount: 0,
      totalQuantity: 100,
      perLimit: 1,
      validType: 'period',
      validDays: 30,
      status: 'draft'
    })
    setDialogOpen(true)
  }

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon)
    setFormData({
      name: coupon.name,
      type: coupon.type,
      value: coupon.value,
      minPurchase: coupon.minPurchase,
      maxDiscount: coupon.maxDiscount || 0,
      totalQuantity: coupon.totalQuantity,
      perLimit: coupon.perLimit,
      validType: coupon.validType,
      validDays: coupon.validDays || 30,
      status: coupon.status
    })
    setDialogOpen(true)
  }

  const handleDelete = async (coupon: Coupon) => {
    if (!window.confirm(`确定要删除优惠券「${coupon.name}」吗？`)) return

    try {
      await deleteCoupon(coupon.id)
      toast.success('删除成功')
      fetchCoupons()
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.warning('请填写优惠券名称')
      return
    }

    try {
      if (editingCoupon) {
        await updateCoupon(editingCoupon.id, formData)
        toast.success('更新成功')
      } else {
        await createCoupon(formData)
        toast.success('添加成功')
      }
      setDialogOpen(false)
      fetchCoupons()
    } catch (error) {
      toast.error(editingCoupon ? '更新失败' : '添加失败')
    }
  }

  useEffect(() => {
    fetchCouponsRef.current()
  }, [page, pageSize, fetchCouponsRef])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>优惠券管理</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-1" />
              添加优惠券
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
            <Input
              value={searchForm.keyword}
              onChange={(e) => setSearchForm(prev => ({ ...prev, keyword: e.target.value }))}
              placeholder="搜索优惠券名称"
              className="max-w-xs"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <select
              value={searchForm.type}
              onChange={(e) => setSearchForm(prev => ({ ...prev, type: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="">全部类型</option>
              <option value="discount">折扣券</option>
              <option value="reduction">满减券</option>
              <option value="shipping">包邮券</option>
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
                  <TableHead>优惠券名称</TableHead>
                  <TableHead className="w-[100px]">类型</TableHead>
                  <TableHead className="w-[120px] text-right">优惠内容</TableHead>
                  <TableHead className="w-[100px] text-right">已发/总量</TableHead>
                  <TableHead className="w-[100px] text-right">已使用</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[150px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {couponList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{typeMap[row.type] || row.type}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {row.type === 'discount' ? `${row.value}折` : row.type === 'reduction' ? `满${row.minPurchase}减${row.value}` : '包邮'}
                    </TableCell>
                    <TableCell className="text-right">{row.issuedQuantity}/{row.totalQuantity}</TableCell>
                    <TableCell className="text-right">{row.usedQuantity}</TableCell>
                    <TableCell>
                      <Badge className={statusMap[row.status]?.className}>
                        {statusMap[row.status]?.text}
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
                {couponList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无优惠券数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}

          {total > 0 && (
            <div className="flex justify-end items-center gap-2 mt-4">
              <span className="text-sm text-gray-500">共 {total} 条</span>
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingCoupon ? '编辑优惠券' : '添加优惠券'}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">优惠券名称</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="请输入优惠券名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">类型</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'discount' | 'reduction' | 'shipping' }))}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="discount">折扣券</option>
                  <option value="reduction">满减券</option>
                  <option value="shipping">包邮券</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  {formData.type === 'discount' ? '折扣(%)' : '优惠金额'}
                </label>
                <Input
                  type="number"
                  value={formData.value}
                  onChange={(e) => setFormData(prev => ({ ...prev, value: Number(e.target.value) }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">最低消费</label>
                <Input
                  type="number"
                  value={formData.minPurchase}
                  onChange={(e) => setFormData(prev => ({ ...prev, minPurchase: Number(e.target.value) }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">发行总量</label>
                <Input
                  type="number"
                  value={formData.totalQuantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, totalQuantity: Number(e.target.value) }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">每人限领</label>
                <Input
                  type="number"
                  value={formData.perLimit}
                  onChange={(e) => setFormData(prev => ({ ...prev, perLimit: Number(e.target.value) }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">有效期(天)</label>
                <Input
                  type="number"
                  value={formData.validDays}
                  onChange={(e) => setFormData(prev => ({ ...prev, validDays: Number(e.target.value) }))}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">状态</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'draft' | 'active' | 'ended' | 'disabled' }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="draft">草稿</option>
                <option value="active">生效中</option>
                <option value="disabled">已禁用</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CouponList
