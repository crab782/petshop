import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import {
  createDeveloperWebhookSubscription,
  getDeveloperApplications,
  resolveDeveloperId,
  type DeveloperApplication,
} from '@/api/developer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'

const eventOptions = [
  { value: 'order.created', label: '订单创建（order.created）' },
  { value: 'order.paid', label: '订单支付（order.paid）' },
  { value: 'order.cancelled', label: '订单取消（order.cancelled）' },
  { value: 'appointment.created', label: '预约创建（appointment.created）' },
  { value: 'appointment.completed', label: '预约完成（appointment.completed）' },
  { value: 'pet.created', label: '宠物创建（pet.created）' },
  { value: 'payment.succeeded', label: '支付成功（payment.succeeded）' },
  { value: 'refund.completed', label: '退款完成（refund.completed）' },
]

export function DeveloperWebhookCreate() {
  const navigate = useNavigate()
  const [apps, setApps] = useState<DeveloperApplication[]>([])
  const [appId, setAppId] = useState('')
  const [eventType, setEventType] = useState('')
  const [callbackUrl, setCallbackUrl] = useState('')
  const [enabled, setEnabled] = useState('true')
  const [retryCount, setRetryCount] = useState('3')
  const [timeoutValue, setValueForTimeout] = useState('30')
  const [submitting, setSubmitting] = useState(false)

  const loadApps = useCallback(async () => {
    try {
      const developerId = await resolveDeveloperId()
      const list = await getDeveloperApplications(developerId, 'user')
      const safeApps = Array.isArray(list) ? list : []
      setApps(safeApps)
      if (safeApps.length > 0) {
        setAppId(String(safeApps[0].id))
      }
    } catch {
      toast.error('加载应用列表失败')
      setApps([])
    }
  }, [])

  useEffect(() => {
    void loadApps()
  }, [loadApps])

  const handleSubmit = async () => {
    const numericAppId = Number(appId)
    if (!Number.isFinite(numericAppId) || numericAppId <= 0) {
      toast.warning('请选择所属应用')
      return
    }
    if (!eventType.trim()) {
      toast.warning('请选择或输入事件类型')
      return
    }
    if (!callbackUrl.trim()) {
      toast.warning('请输入回调地址')
      return
    }
    if (!/^https?:\/\/.+/.test(callbackUrl.trim())) {
      toast.warning('回调地址需以 http:// 或 https:// 开头')
      return
    }
    const numericRetry = Number(retryCount)
    if (!Number.isFinite(numericRetry) || numericRetry < 0) {
      toast.warning('请输入有效的重试次数')
      return
    }
    const numericTimeout = Number(timeoutValue)
    if (!Number.isFinite(numericTimeout) || numericTimeout <= 0) {
      toast.warning('请输入有效的超时时间')
      return
    }
    setSubmitting(true)
    try {
      await createDeveloperWebhookSubscription({
        appId: numericAppId,
        eventType: eventType.trim(),
        callbackUrl: callbackUrl.trim(),
        enabled: enabled === 'true',
        retryCount: numericRetry,
        timeoutSeconds: numericTimeout,
      })
      toast.success('Webhook 订阅创建成功')
      navigate('/developer/webhook-subscriptions')
    } catch {
      toast.error('创建 Webhook 订阅失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/developer/webhook-subscriptions')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">创建 Webhook 订阅</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>订阅配置</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mx-auto max-w-2xl space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>所属应用 *</Label>
                <Select value={appId} onValueChange={setAppId}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择应用" />
                  </SelectTrigger>
                  <SelectContent>
                    {apps.map((app) => (
                      <SelectItem key={app.id} value={String(app.id)}>
                        {app.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>事件类型 *</Label>
                <Select value={eventType} onValueChange={setEventType}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择事件类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {eventOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>回调地址 *</Label>
                <Input
                  value={callbackUrl}
                  onChange={(event) => setCallbackUrl(event.target.value)}
                  placeholder="https://example.com/webhooks/events"
                />
              </div>
              <div className="space-y-2">
                <Label>是否启用</Label>
                <Select value={enabled} onValueChange={setEnabled}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">启用</SelectItem>
                    <SelectItem value="false">禁用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>重试次数</Label>
                <Input
                  type="number"
                  min={0}
                  value={retryCount}
                  onChange={(event) => setRetryCount(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>超时时间（秒）</Label>
                <Input
                  type="number"
                  min={1}
                  value={timeoutValue}
                  onChange={(event) => setValueForTimeout(event.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => navigate('/developer/webhook-subscriptions')}>
                取消
              </Button>
              <Button loading={submitting} onClick={handleSubmit}>
                创建订阅
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default DeveloperWebhookCreate
