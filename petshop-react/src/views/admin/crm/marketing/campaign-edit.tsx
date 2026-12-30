import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { getCampaignDetail, createCampaign, updateCampaign } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Checkbox } from '@/components/ui/Checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

const typeOptions = [
  { label: '满减活动', value: 'discount' },
  { label: '优惠券活动', value: 'coupon' },
  { label: '积分活动', value: 'points' },
  { label: '会员活动', value: 'member' },
  { label: '新用户活动', value: 'newuser' },
]

const targetOptions = [
  { label: '全部用户', value: 'all' },
  { label: '新用户', value: 'new' },
  { label: '会员用户', value: 'member' },
  { label: '指定等级', value: 'level' },
]

const levelOptions = [
  { label: '普通会员', value: 1 },
  { label: '银卡会员', value: 2 },
  { label: '金卡会员', value: 3 },
  { label: '钻石会员', value: 4 },
  { label: '至尊会员', value: 5 },
]

const defaultForm = {
  name: '',
  type: 'discount',
  description: '',
  startTime: '',
  endTime: '',
  rules: { minAmount: 0, discount: 0, maxDiscount: 0 },
  targetUsers: 'all',
  targetLevel: [] as number[],
  status: 'draft',
}

export default function CampaignEditPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id')
  const isEdit = Boolean(id)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState<any>(defaultForm)

  const loadCampaign = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const campaign: any = await getCampaignDetail(Number(id))
      setForm({
        name: campaign.name || '',
        type: campaign.type || 'discount',
        description: campaign.description || '',
        startTime: campaign.startTime || campaign.startDate || '',
        endTime: campaign.endTime || campaign.endDate || '',
        rules: campaign.rules || { minAmount: 0, discount: 0, maxDiscount: 0 },
        targetUsers: campaign.targetUsers || campaign.targetAudience || 'all',
        targetLevel: campaign.targetLevel || [],
        status: campaign.status || 'draft',
      })
    } catch (error) {
      toast.error('加载活动数据失败')
      console.error('Error loading campaign:', error)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadCampaign()
  }, [loadCampaign])

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.warning('请输入活动名称')
      return
    }
    if (!form.startTime || !form.endTime) {
      toast.warning('请选择活动时间')
      return
    }
    try {
      const payload = {
        ...form,
        startDate: form.startTime,
        endDate: form.endTime,
        targetAudience: form.targetUsers,
      }
      if (isEdit && id) {
        await updateCampaign(Number(id), payload as any)
        toast.success('更新成功')
      } else {
        await createCampaign(payload as any)
        toast.success('创建成功')
      }
      navigate('/admin/crm/marketing/campaigns')
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '创建失败')
      console.error('Error saving campaign:', error)
    }
  }

  const toggleLevel = (level: number, checked: boolean) => {
    setForm((prev: any) => ({
      ...prev,
      targetLevel: checked
        ? [...(prev.targetLevel || []), level]
        : (prev.targetLevel || []).filter((v: number) => v !== level),
    }))
  }

  return (
    <div className="campaign-edit space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span className="cursor-pointer hover:text-foreground" onClick={() => navigate('/admin/crm/marketing/campaigns')}>
          营销活动
        </span>
        <span>/</span>
        <span className="text-foreground">{isEdit ? '编辑活动' : '新建活动'}</span>
      </nav>

      <Card>
        <CardContent className="pt-6">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> 返回
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <div className="py-8 text-center text-muted-foreground">加载中...</div>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">基本信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>活动名称</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="请输入活动名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label>活动类型</Label>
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
                <div className="space-y-2 md:col-span-2">
                  <Label>活动描述</Label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="min-h-[100px] w-full rounded-md border p-2"
                    placeholder="请输入活动描述"
                  ></textarea>
                </div>
                <div className="space-y-2">
                  <Label>开始时间</Label>
                  <Input
                    type="datetime-local"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>结束时间</Label>
                  <Input
                    type="datetime-local"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {form.type === 'discount' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">满减规则</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>最低消费金额 (元)</Label>
                    <Input
                      type="number"
                      value={form.rules.minAmount}
                      onChange={(e) =>
                        setForm({ ...form, rules: { ...form.rules, minAmount: Number(e.target.value) } })
                      }
                      placeholder="最低消费金额"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>优惠金额 (元)</Label>
                    <Input
                      type="number"
                      value={form.rules.discount}
                      onChange={(e) =>
                        setForm({ ...form, rules: { ...form.rules, discount: Number(e.target.value) } })
                      }
                      placeholder="优惠金额"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>最大优惠金额 (元)</Label>
                    <Input
                      type="number"
                      value={form.rules.maxDiscount}
                      onChange={(e) =>
                        setForm({ ...form, rules: { ...form.rules, maxDiscount: Number(e.target.value) } })
                      }
                      placeholder="最大优惠金额"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">目标用户</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>用户群体</Label>
                  <Select value={form.targetUsers} onValueChange={(v) => setForm({ ...form, targetUsers: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {targetOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {form.targetUsers === 'level' && (
                  <div className="space-y-2">
                    <Label>指定会员等级</Label>
                    <div className="flex flex-wrap gap-2">
                      {levelOptions.map((opt) => (
                        <label key={opt.value} className="flex cursor-pointer items-center gap-2">
                          <Checkbox
                            checked={(form.targetLevel || []).includes(opt.value)}
                            onCheckedChange={(checked) => toggleLevel(opt.value, Boolean(checked))}
                          />
                          {opt.label}
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <Button onClick={handleSubmit}>{isEdit ? '保存修改' : '创建活动'}</Button>
              <Button variant="outline" onClick={() => navigate(-1)}>
                取消
              </Button>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
