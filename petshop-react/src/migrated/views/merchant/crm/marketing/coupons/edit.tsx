import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Copy } from '@/migration/compat/icons'
import { getCouponDetail, getCoupons, createCoupon, updateCoupon, type Coupon } from '@/api/crm'
import { toast } from 'sonner'

const typeOptions = [
  { value: 'reduction', label: '满减券' },
  { value: 'discount', label: '折扣券' },
  { value: 'shipping', label: '运费券' }
]

const CouponEditPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [couponId, setCouponId] = useState(Number(searchParams.get('id')) || 0)

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [stats, setStats] = useState({ issuedQuantity: 0, usedQuantity: 0, remainQuantity: 0 })
  const [form, setForm] = useState({
    name: '',
    type: 'reduction' as Coupon['type'],
    value: 10,
    minPurchase: 50,
    totalQuantity: 1000,
    validType: 'date' as Coupon['validType'],
    validStart: '',
    validEnd: '',
    validDays: 30,
    perLimit: 1,
    status: 'draft' as Coupon['status']
  })

  useEffect(() => {
    if (!couponId) return
    let active = true
    const run = async () => {
      setLoading(true)
      try {
        let found: Coupon | null = null
        try {
          found = await getCouponDetail(couponId)
        } catch {
          const res: any = await getCoupons({ page: 1, pageSize: 100 })
          const list: Coupon[] = Array.isArray(res) ? res : (res?.data ?? [])
          found = list.find(c => c.id === couponId) || null
        }
        if (!active || !found) return
        setForm({
          name: found.name || '',
          type: found.type || 'reduction',
          value: found.value || 0,
          minPurchase: found.minPurchase || 0,
          totalQuantity: found.totalQuantity || 0,
          validType: found.validType || 'date',
          validStart: found.validStart?.split('T')[0] || '',
          validEnd: found.validEnd?.split('T')[0] || '',
          validDays: found.validDays || 30,
          perLimit: found.perLimit || 1,
          status: found.status || 'draft'
        })
        setStats({
          issuedQuantity: found.issuedQuantity || 0,
          usedQuantity: found.usedQuantity || 0,
          remainQuantity: (found.totalQuantity || 0) - (found.issuedQuantity || 0)
        })
      } catch (error) {
        console.error('获取优惠券失败:', error)
        toast.error('获取优惠券信息失败')
      } finally {
        if (active) setLoading(false)
      }
    }
    void run()
    return () => { active = false }
  }, [couponId])

  const handleBack = () => {
    navigate('/merchant/crm/marketing/coupons')
  }

  const handleCopy = () => {
    setForm(prev => ({ ...prev, name: `${prev.name || '优惠券'} (副本)`, validStart: '', validEnd: '' }))
    setCouponId(0)
    toast.info('已复制到新优惠券')
  }

  const handleSubmit = async () => {
    if (!form.name) {
      toast.warning('请填写优惠券名称')
      return
    }
    setSubmitting(true)
    try {
      const payload: any = { ...form }
      if (couponId) {
        await updateCoupon(couponId, payload)
        toast.success('优惠券更新成功')
      } else {
        await createCoupon(payload)
        toast.success('优惠券创建成功')
      }
      navigate('/merchant/crm/marketing/coupons')
    } catch (error) {
      toast.error(couponId ? '更新失败，请稍后重试' : '创建失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="coupon-edit-page p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={handleBack}>返回</Button>
          <h1 className="text-xl font-semibold">{couponId ? '编辑优惠券' : '创建优惠券'}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleCopy}>
            <Copy className="h-4 w-4 mr-1" />
            复制优惠券
          </Button>
          <Button variant="outline" onClick={() => setDialogOpen(true)}>预览</Button>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card className="rounded-xl">
              <CardHeader>
                <CardTitle>基本信息</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">
                      优惠券名称 <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={form.name}
                      onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="请输入优惠券名称"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">
                      优惠券类型 <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm(prev => ({ ...prev, type: e.target.value as Coupon['type'] }))}
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      {typeOptions.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">
                      {form.type === 'discount' ? '折扣比例（如 0.8 表示 8 折）' : '面值金额'}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        value={form.value}
                        onChange={(e) => setForm(prev => ({ ...prev, value: Number(e.target.value) }))}
                        type="number"
                        min="0"
                        step="0.1"
                        className="flex-1 px-3 py-2 border rounded-md"
                      />
                      <span className="text-sm text-gray-500">{form.type === 'discount' ? '折' : '元'}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">使用门槛</label>
                    <div className="flex items-center gap-2">
                      <input
                        value={form.minPurchase}
                        onChange={(e) => setForm(prev => ({ ...prev, minPurchase: Number(e.target.value) }))}
                        type="number"
                        min="0"
                        className="flex-1 px-3 py-2 border rounded-md"
                      />
                      <span className="text-sm text-gray-500">元</span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">设为 0 表示无门槛</div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">
                      发放数量 <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        value={form.totalQuantity}
                        onChange={(e) => setForm(prev => ({ ...prev, totalQuantity: Number(e.target.value) }))}
                        type="number"
                        min="1"
                        className="flex-1 px-3 py-2 border rounded-md"
                      />
                      <span className="text-sm text-gray-500">张</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">有效期</label>
                    <select
                      value={form.validType}
                      onChange={(e) => setForm(prev => ({ ...prev, validType: e.target.value as Coupon['validType'] }))}
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="date">固定日期</option>
                      <option value="period">领取后生效</option>
                    </select>
                    {form.validType === 'date' ? (
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <input
                          value={form.validStart}
                          onChange={(e) => setForm(prev => ({ ...prev, validStart: e.target.value }))}
                          type="date"
                          className="px-3 py-2 border rounded-md"
                        />
                        <input
                          value={form.validEnd}
                          onChange={(e) => setForm(prev => ({ ...prev, validEnd: e.target.value }))}
                          type="date"
                          className="px-3 py-2 border rounded-md"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          value={form.validDays}
                          onChange={(e) => setForm(prev => ({ ...prev, validDays: Number(e.target.value) }))}
                          type="number"
                          min="1"
                          className="flex-1 px-3 py-2 border rounded-md"
                        />
                        <span className="text-sm text-gray-500">天</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">每人限领</label>
                    <input
                      value={form.perLimit}
                      onChange={(e) => setForm(prev => ({ ...prev, perLimit: Number(e.target.value) }))}
                      type="number"
                      min="1"
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">状态</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value as Coupon['status'] }))}
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="draft">草稿</option>
                      <option value="active">生效中</option>
                      <option value="ended">已结束</option>
                      <option value="disabled">已禁用</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="flex gap-3">
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? '保存中...' : '保存优惠券'}
              </Button>
              <Button variant="outline" onClick={handleBack}>取消</Button>
            </div>
          </div>

          <Card className="rounded-xl lg:sticky lg:top-24 self-start">
            <CardHeader>
              <CardTitle>优惠券预览</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`p-4 rounded-lg ${form.type === 'discount' ? 'bg-gradient-to-r from-orange-400 to-orange-500' : 'bg-gradient-to-r from-red-400 to-red-500'}`}>
                <div className="flex">
                  <div className="flex-shrink-0 w-24 text-center">
                    <div className="text-white font-bold text-2xl">
                      {form.type === 'discount' ? `${(form.value * 10).toFixed(1)}折` : form.type === 'shipping' ? '免邮' : `¥${form.value}`}
                    </div>
                    <div className="text-white text-xs opacity-80 mt-1">
                      {typeOptions.find(o => o.value === form.type)?.label}
                    </div>
                  </div>
                  <div className="flex-1 pl-4 border-l border-white border-opacity-20">
                    <h3 className="text-white font-bold">{form.name || '优惠券名称'}</h3>
                    <p className="text-white text-xs opacity-80 mt-2">
                      {form.minPurchase > 0 ? `满¥${form.minPurchase}可用` : '无门槛使用'}
                    </p>
                    <p className="text-white text-xs opacity-60 mt-2">
                      有效期：{form.validStart || '开始日期'} ~ {form.validEnd || '结束日期'}
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-white text-xs opacity-60">共 {form.totalQuantity} 张</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                <h4 className="font-medium text-sm text-gray-600">使用统计</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">已发放</span>
                    <span>{stats.issuedQuantity} 张</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">已使用</span>
                    <span>{stats.usedQuantity} 张</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">剩余</span>
                    <span>{stats.remainQuantity} 张</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>优惠券预览</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className={`p-4 rounded-lg mb-4 ${form.type === 'discount' ? 'bg-gradient-to-r from-orange-400 to-orange-500' : 'bg-gradient-to-r from-red-400 to-red-500'}`}>
              <div className="text-white text-center">
                <div className="text-3xl font-bold mb-2">
                  {form.type === 'discount' ? `${(form.value * 10).toFixed(1)}折` : form.type === 'shipping' ? '免邮' : `¥${form.value}`}
                </div>
                <div className="text-lg font-bold">{form.name || '优惠券名称'}</div>
                <div className="text-sm opacity-80 mt-2">
                  {form.minPurchase > 0 ? `满¥${form.minPurchase}可用` : '无门槛使用'}
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setDialogOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CouponEditPage
