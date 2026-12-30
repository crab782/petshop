import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ArrowLeft } from 'lucide-react'
import { getCustomerDetail, createCustomer, updateCustomer } from '@/api/crm'
import { toast } from 'sonner'

const CustomerEdit = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const customerId = Number(searchParams.get('id')) || 0

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    gender: 'male' as 'male' | 'female',
    birthday: '',
    source: '',
    level: '',
    remark: ''
  })

  useEffect(() => {
    if (!customerId) return
    let active = true
    const run = async () => {
      setLoading(true)
      try {
        const res: any = await getCustomerDetail(customerId)
        if (!active || !res) return
        setFormData({
          name: res.name || '',
          phone: res.phone || '',
          email: res.email || '',
          gender: res.gender || 'male',
          birthday: res.birthday?.split('T')[0] || '',
          source: res.source || '',
          level: res.level || '',
          remark: res.remark || ''
        })
      } catch (error) {
        console.error('获取客户信息失败:', error)
        toast.error('获取客户信息失败')
      } finally {
        if (active) setLoading(false)
      }
    }
    void run()
    return () => { active = false }
  }, [customerId])

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.warning('请填写客户名称')
      return
    }
    if (!formData.phone) {
      toast.warning('请填写手机号')
      return
    }

    setSubmitting(true)
    try {
      const payload: any = { ...formData }
      if (customerId) {
        await updateCustomer(customerId, payload)
        toast.success('客户信息更新成功')
        navigate(`/merchant/crm/customers/detail?id=${customerId}`)
      } else {
        const created: any = await createCustomer(payload)
        toast.success('客户创建成功')
        if (created?.id) {
          navigate(`/merchant/crm/customers/detail?id=${created.id}`)
        } else {
          navigate('/merchant/crm/customers')
        }
      }
    } catch (error) {
      toast.error('保存失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const handleBack = () => {
    if (customerId) {
      navigate(`/merchant/crm/customers/detail?id=${customerId}`)
    } else {
      navigate('/merchant/crm/customers')
    }
  }

  return (
    <div className="customer-edit-page p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          返回
        </Button>
        <h1 className="text-xl font-semibold">{customerId ? '编辑客户信息' : '新增客户'}</h1>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg" />
          ))}
        </div>
      ) : (
        <>
          <Card className="rounded-xl max-w-[700px]">
            <CardHeader>
              <CardTitle>基本信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    客户名称 <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="请输入客户名称"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    手机号 <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="请输入手机号"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">邮箱</label>
                  <Input
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    type="email"
                    placeholder="请输入邮箱"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">性别</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value as 'male' | 'female' }))}
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="male">男</option>
                      <option value="female">女</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">生日</label>
                    <input
                      value={formData.birthday}
                      onChange={(e) => setFormData(prev => ({ ...prev, birthday: e.target.value }))}
                      type="date"
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">客户来源</label>
                    <Input
                      value={formData.source}
                      onChange={(e) => setFormData(prev => ({ ...prev, source: e.target.value }))}
                      placeholder="如：门店/线上"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">客户等级</label>
                    <Input
                      value={formData.level}
                      onChange={(e) => setFormData(prev => ({ ...prev, level: e.target.value }))}
                      placeholder="如：VIP/普通"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">备注</label>
                  <textarea
                    value={formData.remark}
                    onChange={(e) => setFormData(prev => ({ ...prev, remark: e.target.value }))}
                    rows={4}
                    className="w-full px-3 py-2 border rounded-md resize-none"
                    placeholder="请输入备注"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3 mt-4">
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? '保存中...' : '保存'}
            </Button>
            <Button variant="outline" onClick={handleBack}>取消</Button>
          </div>
        </>
      )}
    </div>
  )
}

export default CustomerEdit
