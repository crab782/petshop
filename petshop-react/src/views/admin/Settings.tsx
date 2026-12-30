import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Switch } from '@/components/ui/Switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Save, Bell, Shield, User, Palette, Globe } from 'lucide-react'
import { toast } from 'sonner'

const Settings = () => {
  const [loading, setLoading] = useState(false)
  const [settings, setSettings] = useState({
    // 个人设置
    nickname: '',
    avatar: '',
    phone: '',
    email: '',
    // 通知设置
    emailNotification: false,
    smsNotification: false,
    pushNotification: false,
    orderNotification: true,
    promotionNotification: false,
    // 安全设置
    twoFactorAuth: false,
    loginAlert: true,
    // 界面设置
    theme: 'light',
    language: 'zh-CN',
    timezone: 'Asia/Shanghai',
  })

  const loadSettings = useCallback(async () => {
    setLoading(true)
    try {
      // TODO: 调用实际 API
      // const response = await getUserSettings()
      // setSettings(response.data)
      
      // 模拟数据
      setSettings({
        nickname: '管理员',
        avatar: '',
        phone: '138****8888',
        email: 'admin@example.com',
        emailNotification: true,
        smsNotification: false,
        pushNotification: true,
        orderNotification: true,
        promotionNotification: false,
        twoFactorAuth: false,
        loginAlert: true,
        theme: 'light',
        language: 'zh-CN',
        timezone: 'Asia/Shanghai',
      })
    } catch (error: any) {
      console.error('加载设置失败:', error)
      toast.error(error.message || '加载设置失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadSettings()
  }, [loadSettings])

  const handleSave = async () => {
    try {
      // TODO: 调用实际 API
      // await saveUserSettings(settings)
      
      toast.success('保存成功')
    } catch (error: any) {
      toast.error(error.message || '保存失败')
    }
  }

  const updateSetting = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <CardTitle>设置</CardTitle>
        <Button onClick={handleSave} disabled={loading}>
          <Save className="w-4 h-4 mr-2" />
          保存设置
        </Button>
      </div>

      {/* 个人设置 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            个人设置
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>昵称</Label>
              <Input
                value={settings.nickname}
                onChange={(e) => updateSetting('nickname', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>手机号</Label>
              <Input
                value={settings.phone}
                onChange={(e) => updateSetting('phone', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>邮箱</Label>
              <Input
                type="email"
                value={settings.email}
                onChange={(e) => updateSetting('email', e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 通知设置 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            通知设置
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label>邮件通知</Label>
                <div className="text-sm text-muted-foreground">
                  通过邮件接收系统通知
                </div>
              </div>
              <Switch
                checked={settings.emailNotification}
                onCheckedChange={(checked) => updateSetting('emailNotification', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>短信通知</Label>
                <div className="text-sm text-muted-foreground">
                  通过短信接收重要通知
                </div>
              </div>
              <Switch
                checked={settings.smsNotification}
                onCheckedChange={(checked) => updateSetting('smsNotification', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>推送通知</Label>
                <div className="text-sm text-muted-foreground">
                  接收浏览器推送通知
                </div>
              </div>
              <Switch
                checked={settings.pushNotification}
                onCheckedChange={(checked) => updateSetting('pushNotification', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>订单通知</Label>
                <div className="text-sm text-muted-foreground">
                  接收订单状态变更通知
                </div>
              </div>
              <Switch
                checked={settings.orderNotification}
                onCheckedChange={(checked) => updateSetting('orderNotification', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>促销通知</Label>
                <div className="text-sm text-muted-foreground">
                  接收促销活动通知
                </div>
              </div>
              <Switch
                checked={settings.promotionNotification}
                onCheckedChange={(checked) => updateSetting('promotionNotification', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 安全设置 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            安全设置
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>双重认证</Label>
              <div className="text-sm text-muted-foreground">
                登录时需要短信验证码
              </div>
            </div>
            <Switch
              checked={settings.twoFactorAuth}
              onCheckedChange={(checked) => updateSetting('twoFactorAuth', checked)}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>登录提醒</Label>
              <div className="text-sm text-muted-foreground">
                新设备登录时发送提醒
              </div>
            </div>
            <Switch
              checked={settings.loginAlert}
              onCheckedChange={(checked) => updateSetting('loginAlert', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* 界面设置 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            界面设置
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>主题</Label>
              <Select value={settings.theme} onValueChange={(value) => updateSetting('theme', value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="选择主题" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">浅色</SelectItem>
                  <SelectItem value="dark">深色</SelectItem>
                  <SelectItem value="auto">自动</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>语言</Label>
              <Select value={settings.language} onValueChange={(value) => updateSetting('language', value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="选择语言" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="zh-CN">简体中文</SelectItem>
                  <SelectItem value="zh-TW">繁體中文</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>时区</Label>
              <Select value={settings.timezone} onValueChange={(value) => updateSetting('timezone', value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="选择时区" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Asia/Shanghai">北京时间 (UTC+8)</SelectItem>
                  <SelectItem value="Asia/Hong_Kong">香港时间 (UTC+8)</SelectItem>
                  <SelectItem value="Asia/Tokyo">东京时间 (UTC+9)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={loading} className="w-32">
          {loading ? '保存中...' : '保存'}
        </Button>
      </div>
    </div>
  )
}

export default Settings
