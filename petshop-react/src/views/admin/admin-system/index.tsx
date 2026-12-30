import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Save, Upload } from 'lucide-react'
import {
  getSystemConfig,
  updateSystemConfig,
  getSystemSettings,
  updateSystemSettings,
  type SystemConfig,
  type SystemSettings,
} from '@/api/admin/system'
import { uploadFile } from '@/api/upload'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { cn } from '@/lib/utils'

type TabKey = 'basic' | 'email' | 'sms' | 'payment'

const tabs: Array<{ value: TabKey; label: string }> = [
  { value: 'basic', label: '基本设置' },
  { value: 'email', label: '邮件设置' },
  { value: 'sms', label: '短信设置' },
  { value: 'payment', label: '支付设置' },
]

const emptyConfig: SystemConfig = {
  websiteName: '',
  websiteLogo: '',
  contactEmail: '',
  contactPhone: '',
  copyright: '',
  siteDescription: '',
  siteKeywords: '',
  footerText: '',
}

export default function AdminSystemPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('basic')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [config, setConfig] = useState<SystemConfig>(emptyConfig)
  const [settings, setSettings] = useState<SystemSettings>({})
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setLoadError(false)
    try {
      const [configRes, settingsRes] = await Promise.all([
        getSystemConfig(),
        getSystemSettings(),
      ])
      setConfig({ ...emptyConfig, ...(configRes || {}) })
      setSettings(settingsRes || {})
    } catch {
      setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const updateConfigField = <K extends keyof SystemConfig>(key: K, value: SystemConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }))
  }

  const updateSettingsField = <K extends keyof SystemSettings>(key: K, value: SystemSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const handleLogoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const result = await uploadFile(file, 'logo')
      const url = (result as any)?.url
      if (!url) {
        toast.error('上传失败：未返回文件地址')
        return
      }
      updateConfigField('websiteLogo', url)
      toast.success('Logo 上传成功')
    } catch {
      toast.error('Logo 上传失败')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async () => {
    if (!config.websiteName.trim()) {
      toast.warning('请输入网站名称')
      return
    }
    setSubmitting(true)
    try {
      if (activeTab === 'basic') {
        const updated = await updateSystemConfig({
          websiteName: config.websiteName.trim(),
          websiteLogo: config.websiteLogo?.trim() || '',
          contactEmail: config.contactEmail?.trim() || '',
          contactPhone: config.contactPhone?.trim() || '',
          copyright: config.copyright?.trim() || '',
          siteDescription: config.siteDescription?.trim() || '',
          siteKeywords: config.siteKeywords?.trim() || '',
          footerText: config.footerText?.trim() || '',
        })
        if (updated) setConfig({ ...emptyConfig, ...updated })
        toast.success('基本设置保存成功')
      } else {
        const updated = await updateSystemSettings({
          ...settings,
          emailPort:
            settings.emailPort === null || settings.emailPort === undefined || String(settings.emailPort) === ''
              ? null
              : Number(settings.emailPort),
        })
        if (updated) setSettings(updated)
        toast.success('设置保存成功')
      }
    } catch {
      toast.error('保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (loadError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-16 text-muted-foreground">
          <span>系统设置加载失败</span>
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="mr-2 h-4 w-4" /> 重试
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">系统设置</CardTitle>
            <Button variant="outline" size="sm" onClick={loadData}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-6 border-b">
            <nav className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value)}
                  className={cn(
                    'border-b-2 px-1 py-3 text-sm font-medium transition-colors',
                    activeTab === tab.value
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:border-muted-foreground hover:text-foreground'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {activeTab === 'basic' && (
            <div className="max-w-[700px] space-y-5">
              <div className="space-y-2">
                <Label htmlFor="websiteName">
                  网站名称 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="websiteName"
                  value={config.websiteName ?? ''}
                  maxLength={100}
                  onChange={(e) => updateConfigField('websiteName', e.target.value)}
                  placeholder="请输入网站名称"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteDescription">网站描述</Label>
                <Textarea
                  id="siteDescription"
                  value={config.siteDescription ?? ''}
                  maxLength={500}
                  onChange={(e) => updateConfigField('siteDescription', e.target.value)}
                  placeholder="请输入网站描述"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteKeywords">网站关键词</Label>
                <Input
                  id="siteKeywords"
                  value={config.siteKeywords ?? ''}
                  onChange={(e) => updateConfigField('siteKeywords', e.target.value)}
                  placeholder="多个关键词以逗号分隔"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="websiteLogo">网站 Logo</Label>
                <div className="flex gap-3">
                  <Input
                    id="websiteLogo"
                    className="flex-1"
                    value={config.websiteLogo ?? ''}
                    onChange={(e) => updateConfigField('websiteLogo', e.target.value)}
                    placeholder="请输入 Logo URL 或点击上传"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoChange}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    loading={uploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="mr-2 h-4 w-4" /> 上传
                  </Button>
                </div>
                {config.websiteLogo ? (
                  <div className="mt-2 inline-block rounded-md border border-dashed p-2.5">
                    <img
                      className="max-h-[80px] max-w-[200px] object-contain"
                      src={config.websiteLogo}
                      alt="Logo"
                    />
                  </div>
                ) : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactEmail">
                  联系邮箱 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="contactEmail"
                  value={config.contactEmail ?? ''}
                  maxLength={100}
                  onChange={(e) => updateConfigField('contactEmail', e.target.value)}
                  placeholder="请输入联系邮箱"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPhone">
                  联系电话 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="contactPhone"
                  value={config.contactPhone ?? ''}
                  maxLength={20}
                  onChange={(e) => updateConfigField('contactPhone', e.target.value)}
                  placeholder="请输入联系电话"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="copyright">ICP 备案号 / 版权信息</Label>
                <Input
                  id="copyright"
                  value={config.copyright ?? ''}
                  maxLength={200}
                  onChange={(e) => updateConfigField('copyright', e.target.value)}
                  placeholder="请输入 ICP 备案号或版权信息"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="footerText">页脚文案</Label>
                <Input
                  id="footerText"
                  value={config.footerText ?? ''}
                  onChange={(e) => updateConfigField('footerText', e.target.value)}
                  placeholder="请输入页脚文案"
                />
              </div>
            </div>
          )}

          {activeTab === 'email' && (
            <div className="max-w-[700px] space-y-5">
              <div className="space-y-2">
                <Label htmlFor="emailSmtp">SMTP 服务器</Label>
                <Input
                  id="emailSmtp"
                  value={settings.emailSmtp ?? ''}
                  onChange={(e) => updateSettingsField('emailSmtp', e.target.value)}
                  placeholder="如 smtp.example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emailPort">SMTP 端口</Label>
                <Input
                  id="emailPort"
                  className="w-[160px]"
                  type="number"
                  value={settings.emailPort ?? ''}
                  onChange={(e) =>
                    updateSettingsField('emailPort', e.target.value === '' ? null : Number(e.target.value))
                  }
                  placeholder="如 465"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emailUsername">SMTP 用户名</Label>
                <Input
                  id="emailUsername"
                  value={settings.emailUsername ?? ''}
                  onChange={(e) => updateSettingsField('emailUsername', e.target.value)}
                  placeholder="请输入 SMTP 用户名"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emailPassword">SMTP 密码</Label>
                <Input
                  id="emailPassword"
                  type="password"
                  value={settings.emailPassword ?? ''}
                  onChange={(e) => updateSettingsField('emailPassword', e.target.value)}
                  placeholder="请输入 SMTP 密码"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emailFrom">发件人邮箱</Label>
                <Input
                  id="emailFrom"
                  value={settings.emailFrom ?? ''}
                  onChange={(e) => updateSettingsField('emailFrom', e.target.value)}
                  placeholder="请输入发件人邮箱"
                />
              </div>
            </div>
          )}

          {activeTab === 'sms' && (
            <div className="max-w-[700px] space-y-5">
              <div className="space-y-2">
                <Label htmlFor="smsProvider">短信平台</Label>
                <Input
                  id="smsProvider"
                  value={settings.smsProvider ?? ''}
                  onChange={(e) => updateSettingsField('smsProvider', e.target.value)}
                  placeholder="如 aliyun / tencent"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smsApiKey">API Key</Label>
                <Input
                  id="smsApiKey"
                  value={settings.smsApiKey ?? ''}
                  onChange={(e) => updateSettingsField('smsApiKey', e.target.value)}
                  placeholder="请输入 API Key"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smsApiSecret">API Secret</Label>
                <Input
                  id="smsApiSecret"
                  type="password"
                  value={settings.smsApiSecret ?? ''}
                  onChange={(e) => updateSettingsField('smsApiSecret', e.target.value)}
                  placeholder="请输入 API Secret"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smsSignName">短信签名</Label>
                <Input
                  id="smsSignName"
                  value={settings.smsSignName ?? ''}
                  onChange={(e) => updateSettingsField('smsSignName', e.target.value)}
                  placeholder="请输入短信签名"
                />
              </div>
            </div>
          )}

          {activeTab === 'payment' && (
            <div className="max-w-[700px] space-y-8">
              <div className="space-y-5">
                <h3 className="border-l-[3px] border-l-primary pl-2.5 text-base font-semibold">支付宝配置</h3>
                <div className="space-y-2">
                  <Label htmlFor="alipayAppId">支付宝 AppID</Label>
                  <Input
                    id="alipayAppId"
                    value={settings.alipayAppId ?? ''}
                    onChange={(e) => updateSettingsField('alipayAppId', e.target.value)}
                    placeholder="请输入支付宝 AppID"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="alipayPrivateKey">应用私钥</Label>
                  <Textarea
                    id="alipayPrivateKey"
                    rows={4}
                    value={settings.alipayPrivateKey ?? ''}
                    onChange={(e) => updateSettingsField('alipayPrivateKey', e.target.value)}
                    placeholder="请输入应用私钥"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="alipayPublicKey">支付宝公钥</Label>
                  <Textarea
                    id="alipayPublicKey"
                    rows={4}
                    value={settings.alipayPublicKey ?? ''}
                    onChange={(e) => updateSettingsField('alipayPublicKey', e.target.value)}
                    placeholder="请输入支付宝公钥"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="alipayNotifyUrl">异步通知地址</Label>
                  <Input
                    id="alipayNotifyUrl"
                    value={settings.alipayNotifyUrl ?? ''}
                    onChange={(e) => updateSettingsField('alipayNotifyUrl', e.target.value)}
                    placeholder="请输入异步通知 URL"
                  />
                </div>
              </div>

              <div className="space-y-5 border-t pt-8">
                <h3 className="border-l-[3px] border-l-primary pl-2.5 text-base font-semibold">微信支付配置</h3>
                <div className="space-y-2">
                  <Label htmlFor="wechatAppId">微信 AppID</Label>
                  <Input
                    id="wechatAppId"
                    value={settings.wechatAppId ?? ''}
                    onChange={(e) => updateSettingsField('wechatAppId', e.target.value)}
                    placeholder="请输入微信 AppID"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wechatAppSecret">微信 AppSecret</Label>
                  <Input
                    id="wechatAppSecret"
                    type="password"
                    value={settings.wechatAppSecret ?? ''}
                    onChange={(e) => updateSettingsField('wechatAppSecret', e.target.value)}
                    placeholder="请输入微信 AppSecret"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wechatMchId">商户号</Label>
                  <Input
                    id="wechatMchId"
                    value={settings.wechatMchId ?? ''}
                    onChange={(e) => updateSettingsField('wechatMchId', e.target.value)}
                    placeholder="请输入微信商户号"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wechatPayKey">API 密钥</Label>
                  <Input
                    id="wechatPayKey"
                    type="password"
                    value={settings.wechatPayKey ?? ''}
                    onChange={(e) => updateSettingsField('wechatPayKey', e.target.value)}
                    placeholder="请输入 API 密钥"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wechatPayCert">证书路径</Label>
                  <Input
                    id="wechatPayCert"
                    value={settings.wechatPayCert ?? ''}
                    onChange={(e) => updateSettingsField('wechatPayCert', e.target.value)}
                    placeholder="请输入证书路径"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mt-5 flex justify-end border-t pt-5">
            <Button onClick={handleSubmit} loading={submitting}>
              {!submitting && <Save className="mr-2 h-4 w-4" />}
              保存设置
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
