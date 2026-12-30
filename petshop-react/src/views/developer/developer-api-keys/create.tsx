import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import {
  createDeveloperApiKey,
  getDeveloperApplications,
  resolveDeveloperId,
  type DeveloperApiKey,
  type DeveloperApplication,
} from '@/api/developer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'

export function DeveloperApiKeyCreate() {
  const navigate = useNavigate()
  const [apps, setApps] = useState<DeveloperApplication[]>([])
  const [appId, setAppId] = useState('')
  const [keyName, setKeyName] = useState('')
  const [ipWhitelist, setIpWhitelist] = useState('')
  const [dailyLimit, setDailyLimit] = useState('')
  const [rateLimit, setRateLimit] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [remark, setRemark] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createdKey, setCreatedKey] = useState<DeveloperApiKey | null>(null)
  const [resultOpen, setResultOpen] = useState(false)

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
    if (!keyName.trim()) {
      toast.warning('请输入密钥名称')
      return
    }
    let normalizedExpiresAt: string | undefined
    if (expiresAt) {
      normalizedExpiresAt = expiresAt.length === 16 ? `${expiresAt}:00` : expiresAt
    }
    const numericDailyLimit = dailyLimit ? Number(dailyLimit) : undefined
    if (numericDailyLimit !== undefined && (!Number.isFinite(numericDailyLimit) || numericDailyLimit < 0)) {
      toast.warning('请输入有效的每日限额')
      return
    }
    const numericRateLimit = rateLimit ? Number(rateLimit) : undefined
    if (numericRateLimit !== undefined && (!Number.isFinite(numericRateLimit) || numericRateLimit < 0)) {
      toast.warning('请输入有效的速率限制')
      return
    }
    setSubmitting(true)
    try {
      const key = await createDeveloperApiKey({
        appId: numericAppId,
        keyName: keyName.trim(),
        ipWhitelist: ipWhitelist.trim() || undefined,
        dailyLimit: numericDailyLimit,
        rateLimit: numericRateLimit,
        expiresAt: normalizedExpiresAt,
        remark: remark.trim() || undefined,
      })
      toast.success('密钥创建成功')
      if (key) {
        setCreatedKey(key)
        setResultOpen(true)
      } else {
        navigate('/developer/api-keys')
      }
    } catch {
      toast.error('创建密钥失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/developer/api-keys')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">创建 API 密钥</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>密钥配置</CardTitle>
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
                <Label>密钥名称 *</Label>
                <Input
                  value={keyName}
                  onChange={(event) => setKeyName(event.target.value)}
                  placeholder="如：生产环境密钥"
                />
              </div>
              <div className="space-y-2">
                <Label>每日调用限额</Label>
                <Input
                  type="number"
                  min={0}
                  value={dailyLimit}
                  onChange={(event) => setDailyLimit(event.target.value)}
                  placeholder="不限请留空"
                />
              </div>
              <div className="space-y-2">
                <Label>每分钟速率限制</Label>
                <Input
                  type="number"
                  min={0}
                  value={rateLimit}
                  onChange={(event) => setRateLimit(event.target.value)}
                  placeholder="不限请留空"
                />
              </div>
              <div className="space-y-2">
                <Label>过期时间</Label>
                <Input
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(event) => setExpiresAt(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>IP 白名单</Label>
                <Input
                  value={ipWhitelist}
                  onChange={(event) => setIpWhitelist(event.target.value)}
                  placeholder="多个 IP 用逗号分隔"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>备注</Label>
                <Textarea
                  rows={3}
                  value={remark}
                  onChange={(event) => setRemark(event.target.value)}
                  placeholder="密钥用途说明（可选）"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => navigate('/developer/api-keys')}>
                取消
              </Button>
              <Button loading={submitting} onClick={handleSubmit}>
                创建密钥
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={resultOpen}
        onOpenChange={(open) => {
          setResultOpen(open)
          if (!open) navigate('/developer/api-keys')
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>密钥创建成功</DialogTitle>
          </DialogHeader>
          {createdKey ? (
            <div className="space-y-4 py-2">
              <div className="rounded-md bg-yellow-50 p-3 text-sm text-yellow-800">
                Secret Key 仅在此时展示，请立即复制并妥善保存。
              </div>
              <div>
                <div className="mb-1 text-xs text-muted-foreground">Access Key</div>
                <div className="break-all rounded-md border bg-muted px-3 py-2 text-sm">
                  {createdKey.accessKey}
                </div>
              </div>
              <div>
                <div className="mb-1 text-xs text-muted-foreground">Secret Key</div>
                <div className="break-all rounded-md border bg-muted px-3 py-2 text-sm">
                  {createdKey.secretKey || '-'}
                </div>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                if (createdKey) {
                  void navigator.clipboard
                    .writeText(`AccessKey: ${createdKey.accessKey}\nSecretKey: ${createdKey.secretKey || ''}`)
                    .then(() => toast.success('已复制到剪贴板'))
                    .catch(() => toast.error('复制失败'))
                }
              }}
            >
              复制
            </Button>
            <Button
              onClick={() => {
                setResultOpen(false)
                navigate('/developer/api-keys')
              }}
            >
              完成
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DeveloperApiKeyCreate
