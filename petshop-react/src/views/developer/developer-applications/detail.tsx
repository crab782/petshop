import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Edit, Loader2, Trash2 } from 'lucide-react'
import {
  deleteDeveloperApplication,
  getDeveloperApplication,
  updateDeveloperApplication,
  type DeveloperApplication,
  type DeveloperApplicationPayload,
} from '@/api/developer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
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

const appTypeText: Record<string, string> = {
  internal: '内部应用',
  external: '外部应用',
  partner: '合作伙伴应用',
}

const statusText: Record<string, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已拒绝',
  suspended: '已暂停',
}

const statusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (status === 'approved') return 'default'
  if (status === 'rejected') return 'destructive'
  if (status === 'pending') return 'secondary'
  return 'outline'
}

const formatDateTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
}

export function DeveloperApplicationDetail() {
  const navigate = useNavigate()
  const params = useParams<{ id: string }>()
  const appId = Number(params.id)
  const validId = Number.isFinite(appId) && appId > 0
  const [loading, setLoading] = useState(false)
  const [application, setApplication] = useState<DeveloperApplication | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState<DeveloperApplicationPayload>({
    name: '',
    description: '',
    appType: 'external',
    callbackUrl: '',
    icon: '',
    website: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
  })

  const loadApplication = useCallback(async () => {
    if (!validId) {
      setApplication(null)
      return
    }
    setLoading(true)
    try {
      const data = await getDeveloperApplication(appId)
      setApplication(data || null)
    } catch {
      setApplication(null)
      toast.error('加载应用详情失败')
    } finally {
      setLoading(false)
    }
  }, [appId, validId])

  useEffect(() => {
    void loadApplication()
  }, [loadApplication])

  const openEdit = () => {
    if (!application) return
    setForm({
      name: application.name || '',
      description: application.description || '',
      appType: application.appType || 'external',
      callbackUrl: application.callbackUrl || '',
      icon: application.icon || '',
      website: application.website || '',
      contactName: application.contactName || '',
      contactEmail: application.contactEmail || '',
      contactPhone: application.contactPhone || '',
    })
    setEditOpen(true)
  }

  const updateField = (field: keyof DeveloperApplicationPayload, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.warning('请输入应用名称')
      return
    }
    if (!form.contactName.trim() || !form.contactEmail.trim()) {
      toast.warning('请填写联系人和联系邮箱')
      return
    }
    setSaving(true)
    try {
      const updated = await updateDeveloperApplication(appId, {
        ...form,
        name: form.name.trim(),
        description: form.description?.trim() || undefined,
        callbackUrl: form.callbackUrl?.trim() || undefined,
        icon: form.icon?.trim() || undefined,
        website: form.website?.trim() || undefined,
        contactName: form.contactName.trim(),
        contactEmail: form.contactEmail.trim(),
        contactPhone: form.contactPhone?.trim() || undefined,
      })
      toast.success('应用信息已更新')
      setEditOpen(false)
      if (updated) {
        setApplication(updated)
      } else {
        await loadApplication()
      }
    } catch {
      toast.error('更新应用失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteDeveloperApplication(appId)
      toast.success('应用已删除')
      navigate('/developer/applications')
    } catch {
      toast.error('删除应用失败')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/developer/applications')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">应用详情</h1>
        </div>
        {application ? (
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={openEdit}>
              <Edit className="mr-1 h-4 w-4" />
              编辑
            </Button>
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="mr-1 h-4 w-4" />
              删除
            </Button>
          </div>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : !application ? (
            <div className="py-10 text-center text-muted-foreground">应用不存在</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">应用名称</div>
                <div className="flex-1 px-4 py-3 text-sm">{application.name}</div>
              </div>
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">应用类型</div>
                <div className="flex-1 px-4 py-3 text-sm">
                  {appTypeText[application.appType] || application.appType}
                </div>
              </div>
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">状态</div>
                <div className="flex-1 px-4 py-3 text-sm">
                  <Badge variant={statusVariant(application.status)}>
                    {statusText[application.status] || application.status}
                  </Badge>
                </div>
              </div>
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">Access Key</div>
                <div className="flex-1 px-4 py-3 text-sm break-all">{application.accessKey || '-'}</div>
              </div>
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">联系人</div>
                <div className="flex-1 px-4 py-3 text-sm">{application.contactName || '-'}</div>
              </div>
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">联系电话</div>
                <div className="flex-1 px-4 py-3 text-sm">{application.contactPhone || '-'}</div>
              </div>
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">联系邮箱</div>
                <div className="flex-1 px-4 py-3 text-sm break-all">{application.contactEmail || '-'}</div>
              </div>
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">应用官网</div>
                <div className="flex-1 px-4 py-3 text-sm break-all">{application.website || '-'}</div>
              </div>
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">回调地址</div>
                <div className="flex-1 px-4 py-3 text-sm break-all">{application.callbackUrl || '-'}</div>
              </div>
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">创建时间</div>
                <div className="flex-1 px-4 py-3 text-sm">{formatDateTime(application.createdAt)}</div>
              </div>
              <div className="flex rounded-md border">
                <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">审核时间</div>
                <div className="flex-1 px-4 py-3 text-sm">{formatDateTime(application.auditedAt)}</div>
              </div>
              <div className="flex rounded-md border md:col-span-2">
                <div className="w-32 shrink-0 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">应用描述</div>
                <div className="flex-1 px-4 py-3 text-sm whitespace-pre-wrap">{application.description || '-'}</div>
              </div>
              <div className="flex rounded-md border md:col-span-2">
                <div className="w-32 shrink-0 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">审核意见</div>
                <div className="flex-1 px-4 py-3 text-sm whitespace-pre-wrap">{application.auditRemark || '-'}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>编辑应用</DialogTitle>
          </DialogHeader>
          <div className="grid max-h-[60vh] grid-cols-2 gap-4 overflow-y-auto py-2">
            <div className="space-y-2">
              <Label>应用名称 *</Label>
              <Input value={form.name} onChange={(event) => updateField('name', event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>应用类型 *</Label>
              <Select value={form.appType} onValueChange={(value) => updateField('appType', value)}>
                <SelectTrigger>
                  <SelectValue />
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
              <Input value={form.contactName} onChange={(event) => updateField('contactName', event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>联系邮箱 *</Label>
              <Input value={form.contactEmail} onChange={(event) => updateField('contactEmail', event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>联系电话</Label>
              <Input value={form.contactPhone} onChange={(event) => updateField('contactPhone', event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>应用官网</Label>
              <Input value={form.website} onChange={(event) => updateField('website', event.target.value)} />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>回调地址</Label>
              <Input value={form.callbackUrl} onChange={(event) => updateField('callbackUrl', event.target.value)} />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>应用图标</Label>
              <Input value={form.icon} onChange={(event) => updateField('icon', event.target.value)} />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>应用描述</Label>
              <Textarea
                rows={3}
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              取消
            </Button>
            <Button loading={saving} onClick={handleSave}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>删除应用</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm">确定要删除应用「{application?.name}」吗？删除后不可恢复。</div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" loading={deleting} onClick={handleDelete}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DeveloperApplicationDetail
