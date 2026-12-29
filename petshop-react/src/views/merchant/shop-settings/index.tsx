import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Store, Clock, Bell, Lock, User, Eye, EyeOff } from 'lucide-react'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/Dialog'
import {
  getMerchantSettings, updateMerchantSettings, getMerchantInfo,
  changePassword, bindPhone, bindEmail, sendVerifyCode,
  type MerchantSettings, type MerchantProfileInfo,
} from '@/api/merchant'
import './shop-settings.css'

const weekDays = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 0 },
]

const defaultSettings: MerchantSettings = {
  businessDays: [1, 2, 3, 4, 5],
  startTime: '09:00',
  endTime: '18:00',
  legalHolidayRest: false,
  customRestDays: [],
  maxAppointments: 10,
  advanceBookingHours: 24,
  isOpen: true,
  notificationSettings: {
    appointmentReminder: true,
    orderReminder: true,
    reviewReminder: true,
    notifyViaSms: false,
    notifyViaEmail: true,
  },
}

const tabs = [
  { value: 'info', label: '店铺信息', icon: Store },
  { value: 'business', label: '营业设置', icon: Clock },
  { value: 'notification', label: '通知设置', icon: Bell },
  { value: 'security', label: '账户安全', icon: Lock },
]

const statusTypeMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  approved: 'secondary',
  rejected: 'destructive',
}
const statusTextMap: Record<string, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已拒绝',
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  })
}

const Switch = ({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) => (
  <button
    type="button"
    role="switch"
    aria-label={label}
    aria-checked={checked}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${checked ? 'bg-primary' : 'bg-gray-200'}`}
    onClick={onChange}
  >
    <span className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
)

export default function ShopSettingsPage() {
  const [activeTab, setActiveTab] = useState('info')
  const [settings, setSettings] = useState<MerchantSettings>(defaultSettings)
  const [settingsLoading, setSettingsLoading] = useState(false)
  const [merchantInfo, setMerchantInfo] = useState<MerchantProfileInfo | null>(null)
  const [infoLoading, setInfoLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [passwordDialogVisible, setPasswordDialogVisible] = useState(false)
  const [phoneDialogVisible, setPhoneDialogVisible] = useState(false)
  const [emailDialogVisible, setEmailDialogVisible] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' })
  const [phoneForm, setPhoneForm] = useState({ phone: '', verifyCode: '' })
  const [emailForm, setEmailForm] = useState({ email: '', verifyCode: '' })
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({})
  const [phoneErrors, setPhoneErrors] = useState<Record<string, string>>({})
  const [emailErrors, setEmailErrors] = useState<Record<string, string>>({})

  const [passwordLoading, setPasswordLoading] = useState(false)
  const [bindLoading, setBindLoading] = useState(false)
  const [verifyCodeSending, setVerifyCodeSending] = useState(false)
  const [verifyCodeCountdown, setVerifyCodeCountdown] = useState(0)
  const verifyCodeTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (verifyCodeTimer.current) window.clearInterval(verifyCodeTimer.current)
  }, [])

  const fetchSettings = useCallback(async () => {
    setSettingsLoading(true)
    try {
      const result = await getMerchantSettings()
      setSettings(result || defaultSettings)
    } catch {
      toast.error('获取店铺设置失败')
      setSettings(defaultSettings)
    } finally {
      setSettingsLoading(false)
    }
  }, [])

  const fetchMerchantInfo = useCallback(async () => {
    setInfoLoading(true)
    try {
      setMerchantInfo(await getMerchantInfo())
    } catch {
      toast.error('获取商家信息失败')
    } finally {
      setInfoLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchMerchantInfo()
    void fetchSettings()
  }, [fetchMerchantInfo, fetchSettings])

  const updateSettings = <K extends keyof MerchantSettings>(key: K, value: MerchantSettings[K]) =>
    setSettings((prev) => ({ ...prev, [key]: value }))

  const updateNotification = <K extends keyof MerchantSettings['notificationSettings']>(
    key: K, value: MerchantSettings['notificationSettings'][K]
  ) => setSettings((prev) => ({
    ...prev,
    notificationSettings: { ...prev.notificationSettings, [key]: value },
  }))

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateMerchantSettings(settings)
      toast.success('保存成功')
    } catch {
      toast.error('保存失败，请稍后重试')
    } finally {
      setSaving(false)
    }
  }

  const toggleDay = (dayValue: number) => {
    const days = [...(settings.businessDays || [])]
    const index = days.indexOf(dayValue)
    if (index === -1) days.push(dayValue)
    else days.splice(index, 1)
    updateSettings('businessDays', days)
  }

  const validatePasswordForm = () => {
    const errors: Record<string, string> = {}
    if (!passwordForm.oldPassword) errors.oldPassword = '请输入原密码'
    if (!passwordForm.newPassword) errors.newPassword = '请输入新密码'
    else if (passwordForm.newPassword.length < 6) errors.newPassword = '新密码长度不能少于6位'
    if (!passwordForm.confirmPassword) errors.confirmPassword = '请再次输入新密码'
    else if (passwordForm.confirmPassword !== passwordForm.newPassword) errors.confirmPassword = '两次输入的密码不一致'
    setPasswordErrors(errors)
    return Object.keys(errors).length === 0
  }

  const validatePhoneForm = () => {
    const errors: Record<string, string> = {}
    if (!phoneForm.phone) errors.phone = '请输入手机号'
    else if (!/^1[3-9]\d{9}$/.test(phoneForm.phone)) errors.phone = '请输入正确的手机号格式'
    if (!phoneForm.verifyCode) errors.verifyCode = '请输入验证码'
    else if (!/^\d{6}$/.test(phoneForm.verifyCode)) errors.verifyCode = '验证码为6位数字'
    setPhoneErrors(errors)
    return Object.keys(errors).length === 0
  }

  const validateEmailForm = () => {
    const errors: Record<string, string> = {}
    if (!emailForm.email) errors.email = '请输入邮箱'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailForm.email)) errors.email = '请输入正确的邮箱格式'
    if (!emailForm.verifyCode) errors.verifyCode = '请输入验证码'
    else if (!/^\d{6}$/.test(emailForm.verifyCode)) errors.verifyCode = '验证码为6位数字'
    setEmailErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleChangePassword = async () => {
    if (!validatePasswordForm()) return
    setPasswordLoading(true)
    try {
      await changePassword({ oldPassword: passwordForm.oldPassword, newPassword: passwordForm.newPassword })
      toast.success('密码修改成功')
      setPasswordDialogVisible(false)
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
    } catch {
      toast.error('密码修改失败')
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleSendVerifyCode = async (type: 'phone' | 'email') => {
    const value = type === 'phone' ? phoneForm.phone : emailForm.email
    if (!value) {
      toast.warning(`请输入${type === 'phone' ? '手机号' : '邮箱'}`)
      return
    }
    if (type === 'phone' && !/^1[3-9]\d{9}$/.test(value)) {
      toast.warning('请输入正确的手机号格式')
      return
    }
    if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.warning('请输入正确的邮箱格式')
      return
    }
    setVerifyCodeSending(true)
    try {
      await sendVerifyCode(type, value)
      toast.success('验证码发送成功')
      setVerifyCodeCountdown(60)
      if (verifyCodeTimer.current) window.clearInterval(verifyCodeTimer.current)
      verifyCodeTimer.current = window.setInterval(() => {
        setVerifyCodeCountdown((prev) => {
          if (prev <= 1) {
            if (verifyCodeTimer.current) window.clearInterval(verifyCodeTimer.current)
            verifyCodeTimer.current = null
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } catch {
      toast.error('验证码发送失败')
    } finally {
      setVerifyCodeSending(false)
    }
  }

  const handleBindPhone = async () => {
    if (!validatePhoneForm()) return
    setBindLoading(true)
    try {
      await bindPhone({ phone: phoneForm.phone, verifyCode: phoneForm.verifyCode })
      toast.success('手机号绑定成功')
      setPhoneDialogVisible(false)
      setPhoneForm({ phone: '', verifyCode: '' })
      void fetchMerchantInfo()
    } catch {
      toast.error('手机号绑定失败')
    } finally {
      setBindLoading(false)
    }
  }

  const handleBindEmail = async () => {
    if (!validateEmailForm()) return
    setBindLoading(true)
    try {
      await bindEmail({ email: emailForm.email, verifyCode: emailForm.verifyCode })
      toast.success('邮箱绑定成功')
      setEmailDialogVisible(false)
      setEmailForm({ email: '', verifyCode: '' })
      void fetchMerchantInfo()
    } catch {
      toast.error('邮箱绑定失败')
    } finally {
      setBindLoading(false)
    }
  }

  const verifyCodeText = verifyCodeCountdown > 0 ? `${verifyCodeCountdown}秒后重新发送` : '发送验证码'

  const PasswordField = ({ id, label, value, visible, onToggle, onChange, error, placeholder }: {
    id: string
    label: string
    value: string
    visible: boolean
    onToggle: () => void
    onChange: (value: string) => void
    error?: string
    placeholder: string
  }) => (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} type={visible ? 'text' : 'password'}
          placeholder={placeholder} className={error ? 'border-red-500' : ''} />
        <button type="button" aria-label={`切换${label}显示`}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" onClick={onToggle}>
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )

  return (
    <div className="shop-settings">
      <div className="page-header"><h2 className="page-title">店铺设置</h2></div>

      <div className="mb-4 border-b border-gray-200">
        <div className="flex gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              className={`px-4 py-3 text-sm font-medium transition-colors relative border-b-2 ${activeTab === tab.value ? 'text-primary border-primary' : 'text-gray-500 hover:text-gray-700 border-transparent'}`}
              onClick={() => setActiveTab(tab.value)}
            >
              <tab.icon className="inline-block w-4 h-4 mr-1" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'info' && (
        <Card className="info-card">
          <CardHeader><CardTitle>基本信息</CardTitle></CardHeader>
          <CardContent>
            {infoLoading ? (
              <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
            ) : merchantInfo ? (
              <div className="flex gap-6">
                <div className="w-[100px] h-[100px] rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                  {merchantInfo.logo ? <img src={merchantInfo.logo} className="w-full h-full object-cover" alt="" /> : <User className="w-12 h-12 text-gray-400" />}
                </div>
                <div className="flex-1">
                  <div className="rounded-md border divide-y">
                    {[
                      ['商家名称', merchantInfo.name],
                      ['联系人', merchantInfo.contactPerson || '-'],
                      ['联系电话', merchantInfo.phone || '-'],
                      ['邮箱', merchantInfo.email || '-'],
                      ['地址', merchantInfo.address || '-'],
                    ].map(([label, value]) => (
                      <div key={label} className="grid grid-cols-[120px_1fr] gap-2 p-3">
                        <span className="text-sm font-medium text-gray-500">{label}</span>
                        <span className="text-sm">{value}</span>
                      </div>
                    ))}
                    <div className="grid grid-cols-[120px_1fr] gap-2 p-3">
                      <span className="text-sm font-medium text-gray-500">审核状态</span>
                      <Badge variant={statusTypeMap[merchantInfo.status || ''] || 'secondary'}>
                        {statusTextMap[merchantInfo.status || ''] || merchantInfo.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-[120px_1fr] gap-2 p-3">
                      <span className="text-sm font-medium text-gray-500">注册时间</span>
                      <span className="text-sm">{formatDate(merchantInfo.createdAt || '')}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">暂无店铺信息</div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'business' && (
        <Card className="settings-card">
          <CardHeader><CardTitle>营业设置</CardTitle></CardHeader>
          <CardContent>
            {settingsLoading ? (
              <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
            ) : (
              <form onSubmit={handleSave} className="space-y-6 max-w-[600px]">
                <div className="space-y-3">
                  <Label>店铺状态</Label>
                  <div className="flex items-center gap-3">
                    <Switch checked={settings.isOpen} label="店铺状态" onChange={() => updateSettings('isOpen', !settings.isOpen)} />
                    <span className={`text-sm ${settings.isOpen ? 'text-green-600' : 'text-gray-500'}`}>
                      {settings.isOpen ? '店铺正在营业中' : '店铺已关闭，暂时不接受预约'}
                    </span>
                  </div>
                </div>

                <div className="border-t pt-6 space-y-3">
                  <Label>营业日设置</Label>
                  <div className="flex flex-wrap gap-3">
                    {weekDays.map((day) => (
                      <button key={day.value} type="button" onClick={() => toggleDay(day.value)}
                        className={`px-3 py-1.5 rounded-md text-sm border transition-colors ${(settings.businessDays || []).includes(day.value) ? 'bg-primary text-primary-foreground border-primary' : 'border-gray-200 hover:border-gray-300'}`}>
                        {day.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>每日营业时间</Label>
                  <div className="flex items-center gap-3">
                    <Input type="time" value={settings.startTime} onChange={(e) => updateSettings('startTime', e.target.value)} className="w-[150px]" />
                    <span className="text-gray-500">至</span>
                    <Input type="time" value={settings.endTime} onChange={(e) => updateSettings('endTime', e.target.value)} className="w-[150px]" />
                  </div>
                </div>

                <div className="border-t pt-6 flex items-center gap-3">
                  <Switch checked={settings.legalHolidayRest} label="法定节假日休息" onChange={() => updateSettings('legalHolidayRest', !settings.legalHolidayRest)} />
                  <Label className="cursor-pointer">法定节假日休息</Label>
                </div>

                <div className="space-y-3">
                  <Label>自定义休息日</Label>
                  <p className="text-sm text-gray-500">请在日历中选择休息日期（多选）</p>
                  <Input type="date" multiple className="w-full" value={settings.customRestDays?.[0] || ''}
                    onChange={(e) => updateSettings('customRestDays', e.target.value ? [...(settings.customRestDays || []), e.target.value] : [])} />
                </div>

                <div className="border-t pt-6 space-y-3">
                  <Label>最大预约人数</Label>
                  <Input type="number" min={1} max={100} value={settings.maxAppointments}
                    onChange={(e) => updateSettings('maxAppointments', Number(e.target.value))} className="w-[200px]" />
                </div>

                <div className="space-y-3">
                  <Label>预约提前时间</Label>
                  <div className="flex items-center gap-2">
                    <Input type="number" min={1} max={168} value={settings.advanceBookingHours}
                      onChange={(e) => updateSettings('advanceBookingHours', Number(e.target.value))} className="w-[200px]" />
                    <span className="text-sm text-gray-500">小时</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-4"><Button type="submit" loading={saving}>保存设置</Button></div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'notification' && (
        <Card className="settings-card">
          <CardHeader><CardTitle>通知设置</CardTitle></CardHeader>
          <CardContent>
            {settingsLoading ? (
              <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
            ) : (
              <form onSubmit={handleSave} className="space-y-6 max-w-[600px]">
                <div className="space-y-4">
                  {([
                    ['appointmentReminder', '预约提醒', '收到新预约时通知'],
                    ['orderReminder', '订单提醒', '收到新订单时通知'],
                    ['reviewReminder', '评价提醒', '收到新评价时通知'],
                  ] as const).map(([key, title, desc]) => (
                    <div key={key} className="flex items-center justify-between">
                      <div><Label>{title}</Label><p className="text-sm text-gray-500">{desc}</p></div>
                      <Switch checked={settings.notificationSettings[key]} label={title}
                        onChange={() => updateNotification(key, !settings.notificationSettings[key])} />
                    </div>
                  ))}
                </div>

                <div className="border-t pt-6 space-y-3">
                  <Label>通知方式</Label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={settings.notificationSettings.notifyViaSms}
                        onChange={(e) => updateNotification('notifyViaSms', e.target.checked)} />
                      <span className="text-sm">短信通知</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={settings.notificationSettings.notifyViaEmail}
                        onChange={(e) => updateNotification('notifyViaEmail', e.target.checked)} />
                      <span className="text-sm">邮件通知</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-2 pt-4"><Button type="submit" loading={saving}>保存设置</Button></div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'security' && (
        <Card className="settings-card">
          <CardHeader><CardTitle>账户安全</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold mb-3">修改密码</h3>
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div><p className="font-medium">登录密码</p><p className="text-sm text-gray-500">定期修改密码可以提高账户安全性</p></div>
                  <Button variant="outline" onClick={() => {
                    setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
                    setPasswordErrors({})
                    setPasswordDialogVisible(true)
                  }}>修改密码</Button>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-3">绑定手机号</h3>
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div><p className="font-medium">当前手机</p><p className="text-sm text-gray-500">{merchantInfo?.phone || '未绑定'}</p></div>
                  <Button variant="outline" onClick={() => {
                    setPhoneForm({ phone: '', verifyCode: '' })
                    setPhoneErrors({})
                    setPhoneDialogVisible(true)
                  }}>{merchantInfo?.phone ? '更换手机号' : '绑定手机号'}</Button>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-3">绑定邮箱</h3>
                <div className="flex items-center justify-between p-4 rounded-lg border">
                  <div><p className="font-medium">当前邮箱</p><p className="text-sm text-gray-500">{merchantInfo?.email || '未绑定'}</p></div>
                  <Button variant="outline" onClick={() => {
                    setEmailForm({ email: '', verifyCode: '' })
                    setEmailErrors({})
                    setEmailDialogVisible(true)
                  }}>{merchantInfo?.email ? '更换邮箱' : '绑定邮箱'}</Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={passwordDialogVisible} onOpenChange={setPasswordDialogVisible}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader><DialogTitle>修改密码</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">修改商家登录密码</DialogDescription>
          <div className="space-y-4">
            <PasswordField id="oldPassword" label="原密码" value={passwordForm.oldPassword} visible={showPassword}
              onToggle={() => setShowPassword(!showPassword)} onChange={(v) => setPasswordForm((p) => ({ ...p, oldPassword: v }))}
              error={passwordErrors.oldPassword} placeholder="请输入原密码" />
            <PasswordField id="newPassword" label="新密码" value={passwordForm.newPassword} visible={showNewPassword}
              onToggle={() => setShowNewPassword(!showNewPassword)} onChange={(v) => setPasswordForm((p) => ({ ...p, newPassword: v }))}
              error={passwordErrors.newPassword} placeholder="请输入新密码（至少6位）" />
            <PasswordField id="confirmPassword" label="确认密码" value={passwordForm.confirmPassword} visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword(!showConfirmPassword)} onChange={(v) => setPasswordForm((p) => ({ ...p, confirmPassword: v }))}
              error={passwordErrors.confirmPassword} placeholder="请再次输入新密码" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPasswordDialogVisible(false)}>取消</Button>
            <Button loading={passwordLoading} onClick={handleChangePassword}>确认修改</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={phoneDialogVisible} onOpenChange={setPhoneDialogVisible}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader><DialogTitle>绑定手机号</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">通过短信验证码绑定手机号</DialogDescription>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">新手机号</Label>
              <Input id="phone" value={phoneForm.phone} onChange={(e) => setPhoneForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="请输入手机号" className={phoneErrors.phone ? 'border-red-500' : ''} />
              {phoneErrors.phone && <p className="text-sm text-red-500">{phoneErrors.phone}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phoneCode">验证码</Label>
              <div className="flex gap-2">
                <Input id="phoneCode" value={phoneForm.verifyCode} onChange={(e) => setPhoneForm((p) => ({ ...p, verifyCode: e.target.value }))}
                  placeholder="请输入验证码" maxLength={6} className={`flex-1 ${phoneErrors.verifyCode ? 'border-red-500' : ''}`} />
                <Button variant="outline" disabled={verifyCodeSending || verifyCodeCountdown > 0}
                  onClick={() => void handleSendVerifyCode('phone')}>{verifyCodeText}</Button>
              </div>
              {phoneErrors.verifyCode && <p className="text-sm text-red-500">{phoneErrors.verifyCode}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPhoneDialogVisible(false)}>取消</Button>
            <Button loading={bindLoading} onClick={handleBindPhone}>确认绑定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={emailDialogVisible} onOpenChange={setEmailDialogVisible}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader><DialogTitle>绑定邮箱</DialogTitle></DialogHeader>
          <DialogDescription className="sr-only">通过邮件验证码绑定邮箱</DialogDescription>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">新邮箱</Label>
              <Input id="email" value={emailForm.email} onChange={(e) => setEmailForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="请输入邮箱" className={emailErrors.email ? 'border-red-500' : ''} />
              {emailErrors.email && <p className="text-sm text-red-500">{emailErrors.email}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="emailCode">验证码</Label>
              <div className="flex gap-2">
                <Input id="emailCode" value={emailForm.verifyCode} onChange={(e) => setEmailForm((p) => ({ ...p, verifyCode: e.target.value }))}
                  placeholder="请输入验证码" maxLength={6} className={`flex-1 ${emailErrors.verifyCode ? 'border-red-500' : ''}`} />
                <Button variant="outline" disabled={verifyCodeSending || verifyCodeCountdown > 0}
                  onClick={() => void handleSendVerifyCode('email')}>{verifyCodeText}</Button>
              </div>
              {emailErrors.verifyCode && <p className="text-sm text-red-500">{emailErrors.verifyCode}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmailDialogVisible(false)}>取消</Button>
            <Button loading={bindLoading} onClick={handleBindEmail}>确认绑定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
