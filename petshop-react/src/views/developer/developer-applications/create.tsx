import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import {
  createDeveloperApplication,
  resolveDeveloperId,
  type DeveloperApplicationPayload,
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

const initialForm: DeveloperApplicationPayload = {
  name: '',
  description: '',
  appType: 'external',
  callbackUrl: '',
  icon: '',
  website: '',
  contactName: '',
  contactEmail: '',
  contactPhone: '',
}

export function DeveloperApplicationCreate() {
  const navigate = useNavigate()
  const [form, setForm] = useState<DeveloperApplicationPayload>(initialForm)
  const [submitting, setSubmitting] = useState(false)

  const updateField = (field: keyof DeveloperApplicationPayload, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.warning('请输入应用名称')
      return
    }
    if (!form.contactName.trim()) {
      toast.warning('请输入联系人')
      return
    }
    if (!form.contactEmail.trim()) {
      toast.warning('请输入联系邮箱')
      return
    }
    if (form.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      toast.warning('请输入有效的联系邮箱')
      return
    }
    setSubmitting(true)
    try {
      const developerId = await resolveDeveloperId()
      const created = await createDeveloperApplication(
        {
          ...form,
          name: form.name.trim(),
          description: form.description?.trim() || undefined,
          callbackUrl: form.callbackUrl?.trim() || undefined,
          icon: form.icon?.trim() || undefined,
          website: form.website?.trim() || undefined,
          contactName: form.contactName.trim(),
          contactEmail: form.contactEmail.trim(),
          contactPhone: form.contactPhone?.trim() || undefined,
        },
        developerId,
        'user'
      )
      toast.success('应用创建成功，等待审核')
      if (created?.id) {
        navigate(`/developer/applications/${created.id}`)
      } else {
        navigate('/developer/applications')
      }
    } catch {
      toast.error('创建应用失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/developer/applications')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">创建应用</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>应用信息</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mx-auto max-w-2xl space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>应用名称 *</Label>
                <Input
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  placeholder="请输入应用名称"
                />
              </div>
              <div className="space-y-2">
                <Label>应用类型 *</Label>
                <Select value={form.appType} onValueChange={(value) => updateField('appType', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择应用类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="internal">内部应用</SelectItem>
                    <SelectItem value="external">外部应用</SelectItem>
                    <SelectItem value="partner">合作伙伴应用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>联系人 *</Label>
                <Input
                  value={form.contactName}
                  onChange={(event) => updateField('contactName', event.target.value)}
                  placeholder="请输入联系人姓名"
                />
              </div>
              <div className="space-y-2">
                <Label>联系邮箱 *</Label>
                <Input
                  value={form.contactEmail}
                  onChange={(event) => updateField('contactEmail', event.target.value)}
                  placeholder="请输入联系邮箱"
                />
              </div>
              <div className="space-y-2">
                <Label>联系电话</Label>
                <Input
                  value={form.contactPhone}
                  onChange={(event) => updateField('contactPhone', event.target.value)}
                  placeholder="请输入联系电话"
                />
              </div>
              <div className="space-y-2">
                <Label>应用官网</Label>
                <Input
                  value={form.website}
                  onChange={(event) => updateField('website', event.target.value)}
                  placeholder="https://example.com"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>回调地址</Label>
                <Input
                  value={form.callbackUrl}
                  onChange={(event) => updateField('callbackUrl', event.target.value)}
                  placeholder="https://example.com/callback"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>应用图标</Label>
                <Input
                  value={form.icon}
                  onChange={(event) => updateField('icon', event.target.value)}
                  placeholder="图标图片地址"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>应用描述</Label>
                <Textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) => updateField('description', event.target.value)}
                  placeholder="请描述应用的用途和场景"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => navigate('/developer/applications')}>
                取消
              </Button>
              <Button loading={submitting} onClick={handleSubmit}>
                提交申请
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default DeveloperApplicationCreate
