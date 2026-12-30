import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Save, Upload } from 'lucide-react'
import {
  getPlatformInfo,
  updatePlatformInfo,
  updatePlatformStatus,
  uploadPlatformLogo,
  type PlatformInfo,
} from '@/api/admin/platformInfo'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

interface InfoForm {
  siteName: string
  logo: string
  siteDescription: string
  siteKeywords: string
  footerText: string
  contactEmail: string
  contactPhone: string
  icpNumber: string
  platformStatus: string
}

const emptyForm: InfoForm = {
  siteName: '',
  logo: '',
  siteDescription: '',
  siteKeywords: '',
  footerText: '',
  contactEmail: '',
  contactPhone: '',
  icpNumber: '',
  platformStatus: 'normal',
}

const statusOptions = [
  { value: 'normal', label: '正常' },
  { value: 'operating', label: '运营中' },
  { value: 'maintenance', label: '维护中' },
  { value: 'closed', label: '已关闭' },
]

const toForm = (data: Partial<PlatformInfo> | null | undefined): InfoForm => ({
  siteName: data?.siteName ?? '',
  logo: data?.logo ?? '',
  siteDescription: data?.siteDescription ?? '',
  siteKeywords: data?.siteKeywords ?? '',
  footerText: data?.footerText ?? '',
  contactEmail: data?.contactEmail ?? '',
  contactPhone: data?.contactPhone ?? '',
  icpNumber: data?.icpNumber ?? '',
  platformStatus: data?.platformStatus || 'normal',
})

export default function PlatformInfoPage() {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [statusSaving, setStatusSaving] = useState(false)
  const [form, setForm] = useState<InfoForm>(emptyForm)
  const [loaded, setLoaded] = useState<InfoForm>(emptyForm)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPlatformInfo()
      const next = toForm(res)
      setForm(next)
      setLoaded(next)
    } catch {
      toast.error('加载平台信息失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSave = async () => {
    if (!form.siteName.trim()) {
      toast.warning('请输入平台名称')
      return
    }
    if (form.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      toast.warning('请输入正确的联系邮箱')
      return
    }
    setSaving(true)
    try {
      await updatePlatformInfo({
        siteName: form.siteName.trim(),
        logo: form.logo.trim(),
        siteDescription: form.siteDescription.trim(),
        siteKeywords: form.siteKeywords.trim(),
        footerText: form.footerText.trim(),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone.trim(),
        icpNumber: form.icpNumber.trim(),
      })
      toast.success('平台信息保存成功')
      await loadData()
    } catch {
      toast.error('平台信息保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setForm(loaded)
    toast.success('已重置为当前加载值')
  }

  const handleStatusChange = async (value: string) => {
    const prev = form.platformStatus
    setForm((f) => ({ ...f, platformStatus: value }))
    setStatusSaving(true)
    try {
      await updatePlatformStatus(value)
      toast.success('平台状态更新成功')
      await loadData()
    } catch {
      setForm((f) => ({ ...f, platformStatus: prev }))
      toast.error('平台状态更新失败')
    } finally {
      setStatusSaving(false)
    }
  }

  const handleLogoFile = async (file: File | null | undefined) => {
    if (!file) return
    setUploading(true)
    try {
      const res = await uploadPlatformLogo(file)
      const logoUrl = res?.logoUrl ?? ''
      if (!logoUrl) {
        toast.error('上传成功但未返回 Logo 地址')
        return
      }
      setForm((f) => ({ ...f, logo: logoUrl }))
      toast.success('Logo 上传成功')
    } catch {
      toast.error('Logo 上传失败')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-lg">平台信息</CardTitle>
          <Button variant="outline" onClick={loadData} disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" /> 刷新
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">加载中...</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>
                  平台名称 <span className="text-destructive">*</span>
                </Label>
                <Input
                  value={form.siteName}
                  onChange={(e) => setForm({ ...form, siteName: e.target.value })}
                  placeholder="请输入平台名称"
                />
              </div>

              <div className="space-y-2">
                <Label>平台状态</Label>
                <Select
                  value={form.platformStatus || 'normal'}
                  onValueChange={handleStatusChange}
                  disabled={statusSaving}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择平台状态" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>平台 Logo</Label>
                <div className="flex flex-wrap items-start gap-3">
                  <Input
                    value={form.logo}
                    onChange={(e) => setForm({ ...form, logo: e.target.value })}
                    placeholder="请输入 Logo 地址或上传图片"
                    className="flex-1 min-w-[240px]"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-accent">
                    <Upload className="h-4 w-4" />
                    {uploading ? '上传中...' : '上传图片'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        handleLogoFile(file)
                        e.target.value = ''
                      }}
                    />
                  </label>
                </div>
                {form.logo ? (
                  <div className="mt-2">
                    <img
                      src={form.logo}
                      alt="Logo 预览"
                      className="h-16 max-w-[200px] rounded border object-contain"
                    />
                  </div>
                ) : null}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>平台描述</Label>
                <Textarea
                  rows={3}
                  value={form.siteDescription}
                  onChange={(e) => setForm({ ...form, siteDescription: e.target.value })}
                  placeholder="请输入平台描述"
                />
              </div>

              <div className="space-y-2">
                <Label>平台关键词</Label>
                <Input
                  value={form.siteKeywords}
                  onChange={(e) => setForm({ ...form, siteKeywords: e.target.value })}
                  placeholder="多个关键词用逗号分隔"
                />
              </div>

              <div className="space-y-2">
                <Label>底部版权信息</Label>
                <Input
                  value={form.footerText}
                  onChange={(e) => setForm({ ...form, footerText: e.target.value })}
                  placeholder="请输入底部版权信息"
                />
              </div>

              <div className="space-y-2">
                <Label>联系邮箱</Label>
                <Input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  placeholder="请输入联系邮箱"
                />
              </div>

              <div className="space-y-2">
                <Label>联系电话</Label>
                <Input
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  placeholder="请输入联系电话"
                />
              </div>

              <div className="space-y-2">
                <Label>ICP 备案号</Label>
                <Input
                  value={form.icpNumber}
                  onChange={(e) => setForm({ ...form, icpNumber: e.target.value })}
                  placeholder="请输入 ICP 备案号"
                />
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-2">
            <Button variant="outline" onClick={handleReset} disabled={loading || saving}>
              重置
            </Button>
            <Button onClick={handleSave} disabled={loading || saving}>
              <Save className="mr-2 h-4 w-4" /> {saving ? '保存中...' : '保存'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
