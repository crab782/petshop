import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Save } from 'lucide-react'
import { getAlertRules, createAlertRule, updateAlertRule } from '@/api/bi/alerts'
import type { AlertRule } from '@/api/bi/alerts'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Checkbox } from '@/components/ui/Checkbox'
import { toList } from '../../components/utils'

const levelOptions = [
  { label: '信息', value: 'info' },
  { label: '警告', value: 'warning' },
  { label: '严重', value: 'critical' },
]

const ruleTypeOptions = [
  { label: '阈值告警', value: 'threshold' },
  { label: '趋势告警', value: 'trend' },
  { label: '同比告警', value: 'yoy' },
  { label: '环比告警', value: 'mom' },
  { label: '异常告警', value: 'anomaly' },
]

const conditionOptions = [
  { label: '大于', value: 'gt' },
  { label: '大于等于', value: 'gte' },
  { label: '小于', value: 'lt' },
  { label: '小于等于', value: 'lte' },
  { label: '等于', value: 'eq' },
  { label: '区间', value: 'between' },
]

const frequencyOptions = [
  { label: '每次触发', value: 'every' },
  { label: '每小时', value: 'hourly' },
  { label: '每天', value: 'daily' },
  { label: '每周', value: 'weekly' },
]

interface RuleForm {
  ruleCode: string
  ruleName: string
  ruleType: string
  businessDomain: string
  metricCode: string
  conditionType: string
  thresholdValue: string
  thresholdMin: string
  thresholdMax: string
  alertLevel: string
  alertFrequency: string
  checkInterval: string
  effectiveTimeStart: string
  effectiveTimeEnd: string
  effectiveDays: string
  notificationChannels: string
  notificationRecipients: string
  callbackUrl: string
  isActive: boolean
  description: string
}

const defaultForm: RuleForm = {
  ruleCode: '',
  ruleName: '',
  ruleType: 'threshold',
  businessDomain: '',
  metricCode: '',
  conditionType: 'gt',
  thresholdValue: '',
  thresholdMin: '',
  thresholdMax: '',
  alertLevel: 'warning',
  alertFrequency: 'every',
  checkInterval: '',
  effectiveTimeStart: '',
  effectiveTimeEnd: '',
  effectiveDays: '',
  notificationChannels: '',
  notificationRecipients: '',
  callbackUrl: '',
  isActive: true,
  description: '',
}

const toNumber = (v: string): number | undefined => {
  if (v === '' || v === null || v === undefined) return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

const toStr = (v: any): string => (v === undefined || v === null ? '' : String(v))

export default function BiAlertCreatePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id')
  const isEdit = Boolean(id)

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<RuleForm>({ ...defaultForm })

  const update = <K extends keyof RuleForm>(key: K, value: RuleForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const loadRule = useCallback(async () => {
    if (!id) return
    setLoading(true)
    try {
      const res = await getAlertRules({ current: 1, size: 100 })
      const list = toList(res) as AlertRule[]
      const target = list.find((r) => String(r.id) === String(id))
      if (!target) {
        toast.error('未找到对应的告警规则')
        return
      }
      setForm({
        ruleCode: toStr(target.ruleCode),
        ruleName: toStr(target.ruleName),
        ruleType: toStr(target.ruleType) || 'threshold',
        businessDomain: toStr(target.businessDomain),
        metricCode: toStr(target.metricCode),
        conditionType: toStr(target.conditionType) || 'gt',
        thresholdValue: toStr(target.thresholdValue),
        thresholdMin: toStr(target.thresholdMin),
        thresholdMax: toStr(target.thresholdMax),
        alertLevel: toStr(target.alertLevel) || 'warning',
        alertFrequency: toStr(target.alertFrequency) || 'every',
        checkInterval: toStr(target.checkInterval),
        effectiveTimeStart: toStr(target.effectiveTimeStart),
        effectiveTimeEnd: toStr(target.effectiveTimeEnd),
        effectiveDays: toStr(target.effectiveDays),
        notificationChannels: toStr(target.notificationChannels),
        notificationRecipients: toStr(target.notificationRecipients),
        callbackUrl: toStr(target.callbackUrl),
        isActive: target.isActive !== false,
        description: toStr(target.description),
      })
    } catch {
      toast.error('加载告警规则失败')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadRule()
  }, [loadRule])

  const save = async () => {
    if (!form.ruleName.trim()) {
      toast.warning('请输入规则名称')
      return
    }
    const payload: Partial<AlertRule> = {
      ruleCode: form.ruleCode.trim() || undefined,
      ruleName: form.ruleName.trim(),
      ruleType: form.ruleType || undefined,
      businessDomain: form.businessDomain.trim() || undefined,
      metricCode: form.metricCode.trim() || undefined,
      conditionType: form.conditionType || undefined,
      thresholdValue: toNumber(form.thresholdValue),
      thresholdMin: toNumber(form.thresholdMin),
      thresholdMax: toNumber(form.thresholdMax),
      alertLevel: form.alertLevel || undefined,
      alertFrequency: form.alertFrequency || undefined,
      checkInterval: toNumber(form.checkInterval),
      effectiveTimeStart: form.effectiveTimeStart || undefined,
      effectiveTimeEnd: form.effectiveTimeEnd || undefined,
      effectiveDays: form.effectiveDays.trim() || undefined,
      notificationChannels: form.notificationChannels.trim() || undefined,
      notificationRecipients: form.notificationRecipients.trim() || undefined,
      callbackUrl: form.callbackUrl.trim() || undefined,
      isActive: form.isActive,
      description: form.description.trim() || undefined,
    }
    setSaving(true)
    try {
      if (isEdit && id) {
        await updateAlertRule(Number(id), payload)
        toast.success('更新成功')
      } else {
        await createAlertRule(payload)
        toast.success('创建成功')
      }
      navigate('/admin/bi/alerts')
    } catch {
      toast.error(isEdit ? '更新失败' : '创建失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/admin/bi/alerts')}>
            <ArrowLeft className="mr-1 h-4 w-4" /> 返回
          </Button>
          <h1 className="text-lg font-semibold">{isEdit ? '编辑告警规则' : '新建告警规则'}</h1>
        </div>
        <Button onClick={save} disabled={saving || loading}>
          <Save className="mr-2 h-4 w-4" /> {saving ? '保存中...' : '保存'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>基础信息</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>规则编码</Label>
            <Input
              value={form.ruleCode}
              onChange={(e) => update('ruleCode', e.target.value)}
              placeholder="如 GMV_DROP"
            />
          </div>
          <div className="space-y-2">
            <Label>规则名称 *</Label>
            <Input
              value={form.ruleName}
              onChange={(e) => update('ruleName', e.target.value)}
              placeholder="请输入规则名称"
            />
          </div>
          <div className="space-y-2">
            <Label>规则类型</Label>
            <Select value={form.ruleType} onValueChange={(v) => update('ruleType', v)}>
              <SelectTrigger>
                <SelectValue placeholder="请选择规则类型" />
              </SelectTrigger>
              <SelectContent>
                {ruleTypeOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>业务域</Label>
            <Input
              value={form.businessDomain}
              onChange={(e) => update('businessDomain', e.target.value)}
              placeholder="如 trade / merchant"
            />
          </div>
          <div className="space-y-2">
            <Label>指标编码</Label>
            <Input
              value={form.metricCode}
              onChange={(e) => update('metricCode', e.target.value)}
              placeholder="如 gmv / orderCount"
            />
          </div>
          <div className="space-y-2">
            <Label>告警级别</Label>
            <Select value={form.alertLevel} onValueChange={(v) => update('alertLevel', v)}>
              <SelectTrigger>
                <SelectValue placeholder="请选择告警级别" />
              </SelectTrigger>
              <SelectContent>
                {levelOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>触发条件</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>条件类型</Label>
            <Select value={form.conditionType} onValueChange={(v) => update('conditionType', v)}>
              <SelectTrigger>
                <SelectValue placeholder="请选择条件类型" />
              </SelectTrigger>
              <SelectContent>
                {conditionOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>阈值</Label>
            <Input
              type="number"
              value={form.thresholdValue}
              onChange={(e) => update('thresholdValue', e.target.value)}
              placeholder="单一阈值"
            />
          </div>
          <div className="space-y-2">
            <Label>最小阈值</Label>
            <Input
              type="number"
              value={form.thresholdMin}
              onChange={(e) => update('thresholdMin', e.target.value)}
              placeholder="区间条件使用"
            />
          </div>
          <div className="space-y-2">
            <Label>最大阈值</Label>
            <Input
              type="number"
              value={form.thresholdMax}
              onChange={(e) => update('thresholdMax', e.target.value)}
              placeholder="区间条件使用"
            />
          </div>
          <div className="space-y-2">
            <Label>告警频率</Label>
            <Select value={form.alertFrequency} onValueChange={(v) => update('alertFrequency', v)}>
              <SelectTrigger>
                <SelectValue placeholder="请选择告警频率" />
              </SelectTrigger>
              <SelectContent>
                {frequencyOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>检查间隔（分钟）</Label>
            <Input
              type="number"
              value={form.checkInterval}
              onChange={(e) => update('checkInterval', e.target.value)}
              placeholder="如 5"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>生效时间与通知</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>生效开始时间</Label>
            <Input
              type="time"
              value={form.effectiveTimeStart}
              onChange={(e) => update('effectiveTimeStart', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>生效结束时间</Label>
            <Input
              type="time"
              value={form.effectiveTimeEnd}
              onChange={(e) => update('effectiveTimeEnd', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>生效日</Label>
            <Input
              value={form.effectiveDays}
              onChange={(e) => update('effectiveDays', e.target.value)}
              placeholder="如 1,2,3,4,5,6,7"
            />
          </div>
          <div className="space-y-2">
            <Label>通知渠道</Label>
            <Input
              value={form.notificationChannels}
              onChange={(e) => update('notificationChannels', e.target.value)}
              placeholder="如 sms,email"
            />
          </div>
          <div className="space-y-2">
            <Label>通知接收人</Label>
            <Input
              value={form.notificationRecipients}
              onChange={(e) => update('notificationRecipients', e.target.value)}
              placeholder="如 admin,ops"
            />
          </div>
          <div className="space-y-2">
            <Label>回调地址</Label>
            <Input
              value={form.callbackUrl}
              onChange={(e) => update('callbackUrl', e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>规则描述</Label>
            <textarea
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              className="min-h-[80px] w-full rounded-md border p-2 text-sm"
              placeholder="请输入规则描述"
            />
          </div>
          <div className="flex items-center gap-2 md:col-span-2">
            <Checkbox
              checked={form.isActive}
              onCheckedChange={(checked) => update('isActive', Boolean(checked))}
            />
            <Label>启用该规则</Label>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => navigate('/admin/bi/alerts')}>
          取消
        </Button>
        <Button onClick={save} disabled={saving || loading}>
          <Save className="mr-2 h-4 w-4" /> {saving ? '保存中...' : '保存'}
        </Button>
      </div>
    </div>
  )
}
