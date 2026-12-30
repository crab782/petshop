import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ArrowLeft } from '@/migration/compat/icons'
import { getCampaignDetail, createCampaign, updateCampaign, type MarketingCampaign } from '@/api/crm'
import { toast } from 'sonner'

const typeOptions = [
  { value: 'discount', label: '折扣活动' },
  { value: 'seckill', label: '秒杀活动' },
  { value: 'groupbuy', label: '团购活动' },
  { value: 'points', label: '积分活动' },
  { value: 'coupon', label: '优惠券活动' },
  { value: 'gift', label: '赠品活动' }
]

const CampaignEditPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const campaignId = Number(searchParams.get('id')) || 0

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    name: '',
    description: '',
    type: 'discount',
    startTime: '',
    endTime: '',
    targetAudience: 'all',
    discount: 8,
    rules: '',
    status: 'draft' as MarketingCampaign['status']
  })

  useEffect(() => {
    if (!campaignId) return
    let active = true
    const run = async () => {
      setLoading(true)
      try {
        const res = await getCampaignDetail(campaignId)
        if (!active || !res) return
        setForm({
          name: res.name || '',
          description: res.description || '',
          type: res.type || 'discount',
          startTime: res.startTime?.split('T')[0] || '',
          endTime: res.endTime?.split('T')[0] || '',
          targetAudience: res.targetAudience || 'all',
          discount: 8,
          rules: '',
          status: res.status || 'draft'
        })
      } catch (error) {
        console.error('获取活动详情失败:', error)
        toast.error('获取活动详情失败')
      } finally {
        if (active) setLoading(false)
      }
    }
    void run()
    return () => { active = false }
  }, [campaignId])

  const handleBack = () => {
    navigate('/merchant/crm/marketing/campaigns')
  }

  const handleSubmit = async () => {
    if (!form.name) {
      toast.warning('请填写活动名称')
      return
    }
    if (!form.description) {
      toast.warning('请填写活动描述')
      return
    }
    if (!form.startTime || !form.endTime) {
      toast.warning('请选择活动时间')
      return
    }

    setSubmitting(true)
    try {
      const payload: any = { ...form }
      if (campaignId) {
        await updateCampaign(campaignId, payload)
        toast.success('活动更新成功')
      } else {
        await createCampaign(payload)
        toast.success('活动创建成功')
      }
      navigate('/merchant/crm/marketing/campaigns')
    } catch (error) {
      toast.error('保存失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="campaign-edit-page p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          返回
        </Button>
        <h1 className="text-xl font-semibold">{campaignId ? '编辑活动' : '创建活动'}</h1>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>活动信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    活动名称 <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="请输入活动名称"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    活动类型 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    {typeOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    活动描述 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                    className="w-full px-3 py-2 border rounded-md resize-none"
                    placeholder="请输入活动描述"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">活动时间</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={form.startTime}
                      onChange={(e) => setForm(prev => ({ ...prev, startTime: e.target.value }))}
                      type="date"
                      className="px-3 py-2 border rounded-md"
                    />
                    <input
                      value={form.endTime}
                      onChange={(e) => setForm(prev => ({ ...prev, endTime: e.target.value }))}
                      type="date"
                      className="px-3 py-2 border rounded-md"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">目标人群</label>
                  <select
                    value={form.targetAudience}
                    onChange={(e) => setForm(prev => ({ ...prev, targetAudience: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="all">全部客户</option>
                    <option value="new">新客户</option>
                    <option value="active">活跃客户</option>
                    <option value="vip">VIP 客户</option>
                  </select>
                </div>
                {form.type === 'discount' && (
                  <div>
                    <label className="text-sm font-medium mb-1 block">折扣比例</label>
                    <div className="flex items-center gap-2">
                      <input
                        value={form.discount}
                        onChange={(e) => setForm(prev => ({ ...prev, discount: Number(e.target.value) }))}
                        type="number"
                        min="1"
                        max="10"
                        className="flex-1 px-3 py-2 border rounded-md"
                      />
                      <span className="text-sm text-gray-500">折</span>
                    </div>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium mb-1 block">活动规则</label>
                  <textarea
                    value={form.rules}
                    onChange={(e) => setForm(prev => ({ ...prev, rules: e.target.value }))}
                    rows={4}
                    className="w-full px-3 py-2 border rounded-md resize-none"
                    placeholder="请输入活动规则"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">状态</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value as MarketingCampaign['status'] }))}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="draft">草稿</option>
                    <option value="active">进行中</option>
                    <option value="ended">已结束</option>
                    <option value="disabled">已禁用</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="rounded-xl">
              <CardHeader>
                <CardTitle>活动预览</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500">
                  <div className="text-white">
                    <h3 className="text-xl font-bold">{form.name || '活动名称'}</h3>
                    <p className="text-sm opacity-80 mt-2">{form.description || '活动描述'}</p>
                    <div className="flex gap-4 mt-4 text-sm">
                      <div>
                        <span className="opacity-60">类型：</span>
                        {typeOptions.find(o => o.value === form.type)?.label}
                      </div>
                      <div>
                        <span className="opacity-60">时间：</span>
                        {form.startTime || '开始'} ~ {form.endTime || '结束'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="flex gap-3">
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? '保存中...' : '保存活动'}
              </Button>
              <Button variant="outline" onClick={handleBack}>取消</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CampaignEditPage
