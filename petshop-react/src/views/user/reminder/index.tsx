import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Bell,
  CalendarClock,
  Check,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import {
  createUserReminder,
  deleteUserReminder,
  getUserReminders,
  markUserReminderAsSent,
  type UserReminder,
} from '@/api/user-medical'
import { getUserPets, type Pet } from '@/api/user'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { DataPagination } from '@/components/business/DataPagination'

const reminderTypes = [
  { value: 'vaccination', label: '疫苗接种' },
  { value: 'deworming', label: '驱虫提醒' },
  { value: 'checkup', label: '体检提醒' },
  { value: 'medication', label: '用药提醒' },
  { value: 'other', label: '其他' },
]

const statusLabels: Record<string, string> = {
  pending: '待提醒',
  sent: '已发送',
  completed: '已完成',
  cancelled: '已取消',
}

const statusVariants: Record<string, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  pending: 'warning',
  sent: 'default',
  completed: 'success',
  cancelled: 'secondary',
}

const parsePets = (raw: unknown): Pet[] => {
  if (Array.isArray(raw)) return raw as Pet[]
  const data = (raw as { data?: unknown } | null)?.data
  if (Array.isArray(data)) return data as Pet[]
  return []
}

const parseReminders = (raw: unknown): { list: UserReminder[]; total: number } => {
  if (Array.isArray(raw)) return { list: raw as UserReminder[], total: raw.length }
  const source = raw as { data?: unknown; total?: unknown } | null
  if (Array.isArray(source?.data)) {
    return {
      list: source.data as UserReminder[],
      total: Number(source.total) || source.data.length,
    }
  }
  return { list: [], total: 0 }
}

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('zh-CN')
}

const ReminderPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [reminders, setReminders] = useState<UserReminder[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [pets, setPets] = useState<Pet[]>([])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<UserReminder | null>(null)
  const [formPetId, setFormPetId] = useState('')
  const [formType, setFormType] = useState('vaccination')
  const [formDate, setFormDate] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<UserReminder | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const petNameMap = new Map(pets.map((pet) => [String(pet.id), pet.name]))
  const typeLabelMap = new Map(reminderTypes.map((item) => [item.value, item.label]))

  const loadReminders = useCallback(
    async (nextPage: number, nextSize: number, nextStatus: string, nextType: string) => {
      setLoading(true)
      try {
        const res = await getUserReminders({
          page: nextPage,
          size: nextSize,
          status: nextStatus === 'all' ? undefined : nextStatus,
          reminderType: nextType === 'all' ? undefined : nextType,
        })
        const parsed = parseReminders(res)
        setReminders(parsed.list)
        setTotal(parsed.total)
      } catch {
        toast.error('获取提醒列表失败')
        setReminders([])
        setTotal(0)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const loadPets = useCallback(async () => {
    try {
      const res = await getUserPets()
      setPets(parsePets(res))
    } catch {
      toast.error('获取宠物列表失败')
    }
  }, [])

  useEffect(() => {
    void loadPets()
  }, [loadPets])

  useEffect(() => {
    void loadReminders(page, pageSize, statusFilter, typeFilter)
  }, [loadReminders, page, pageSize, statusFilter, typeFilter])

  const openCreate = () => {
    setEditing(null)
    setFormPetId(pets[0] ? String(pets[0].id) : '')
    setFormType('vaccination')
    setFormDate('')
    setFormMessage('')
    setDialogOpen(true)
  }

  const openEdit = (reminder: UserReminder) => {
    setEditing(reminder)
    setFormPetId(String(reminder.petId ?? ''))
    setFormType(reminder.reminderType || 'other')
    setFormDate(reminder.reminderDate ? String(reminder.reminderDate).slice(0, 10) : '')
    setFormMessage(reminder.message || '')
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formPetId) {
      toast.warning('请选择宠物')
      return
    }
    if (!formType) {
      toast.warning('请选择提醒类型')
      return
    }
    if (!formDate) {
      toast.warning('请选择提醒日期')
      return
    }
    const payload = {
      petId: Number(formPetId),
      reminderType: formType,
      reminderDate: formDate,
      message: formMessage.trim(),
    }
    setSaving(true)
    try {
      await createUserReminder(payload)
      if (editing) {
        await deleteUserReminder(editing.id)
        toast.success('提醒修改成功')
      } else {
        toast.success('提醒创建成功')
      }
      setDialogOpen(false)
      setEditing(null)
      await loadReminders(page, pageSize, statusFilter, typeFilter)
    } catch {
      toast.error(editing ? '提醒修改失败' : '提醒创建失败')
    } finally {
      setSaving(false)
    }
  }

  const handleMarkSent = async (reminder: UserReminder) => {
    try {
      await markUserReminderAsSent(reminder.id)
      toast.success('已标记为已发送')
      await loadReminders(page, pageSize, statusFilter, typeFilter)
    } catch {
      toast.error('标记失败')
    }
  }

  const openDelete = (reminder: UserReminder) => {
    setDeleteTarget(reminder)
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteUserReminder(deleteTarget.id)
      toast.success('删除成功')
      setDeleteOpen(false)
      setDeleteTarget(null)
      await loadReminders(page, pageSize, statusFilter, typeFilter)
    } catch {
      toast.error('删除失败')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="返回"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold">
                <Bell className="h-6 w-6 text-primary" />
                提醒管理
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">管理疫苗接种、驱虫、体检等提醒</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => navigate('/user')}>
              返回个人中心
            </Button>
            <Button type="button" onClick={openCreate}>
              <Plus className="mr-1 h-4 w-4" />
              新增提醒
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-lg">提醒列表</CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1) }}>
                  <SelectTrigger className="w-36" aria-label="提醒类型">
                    <SelectValue placeholder="提醒类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部类型</SelectItem>
                    {reminderTypes.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1) }}>
                  <SelectTrigger className="w-32" aria-label="提醒状态">
                    <SelectValue placeholder="提醒状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="pending">待提醒</SelectItem>
                    <SelectItem value="sent">已发送</SelectItem>
                    <SelectItem value="completed">已完成</SelectItem>
                    <SelectItem value="cancelled">已取消</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                加载中...
              </div>
            ) : reminders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <CalendarClock className="mb-3 h-12 w-12 opacity-30" />
                <p>暂无提醒</p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {reminders.map((reminder) => (
                    <div
                      key={reminder.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">
                            {typeLabelMap.get(reminder.reminderType) || reminder.reminderType}
                          </span>
                          <Badge variant={statusVariants[reminder.status || 'pending'] || 'secondary'}>
                            {statusLabels[reminder.status || 'pending'] || reminder.status || '-'}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            宠物：{petNameMap.get(String(reminder.petId)) || `#${reminder.petId}`}
                          </span>
                        </div>
                        <div className="mt-1 text-sm text-muted-foreground">
                          提醒日期：{formatDate(reminder.reminderDate)}
                        </div>
                        {reminder.message && (
                          <p className="mt-1 text-sm">{reminder.message}</p>
                        )}
                      </div>
                      <div className="flex shrink-0 gap-2">
                        {reminder.status === 'pending' && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => void handleMarkSent(reminder)}
                          >
                            <Check className="mr-1 h-4 w-4" />
                            标记已发送
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(reminder)}
                        >
                          <Pencil className="mr-1 h-4 w-4" />
                          编辑
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openDelete(reminder)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <DataPagination
                    currentPage={page}
                    pageSize={pageSize}
                    total={total}
                    onPageChange={setPage}
                    onSizeChange={(size) => {
                      setPageSize(size)
                      setPage(1)
                    }}
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? '编辑提醒' : '新增提醒'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reminder-pet">宠物</Label>
              {pets.length === 0 ? (
                <p className="text-sm text-muted-foreground">暂无宠物，请先添加宠物</p>
              ) : (
                <Select value={formPetId} onValueChange={setFormPetId}>
                  <SelectTrigger id="reminder-pet" aria-label="宠物">
                    <SelectValue placeholder="请选择宠物" />
                  </SelectTrigger>
                  <SelectContent>
                    {pets.map((pet) => (
                      <SelectItem key={pet.id} value={String(pet.id)}>
                        {pet.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="reminder-type">提醒类型</Label>
              <Select value={formType} onValueChange={setFormType}>
                <SelectTrigger id="reminder-type" aria-label="提醒类型">
                  <SelectValue placeholder="请选择类型" />
                </SelectTrigger>
                <SelectContent>
                  {reminderTypes.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reminder-date">提醒日期</Label>
              <Input
                id="reminder-date"
                type="date"
                value={formDate}
                onChange={(event) => setFormDate(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reminder-message">提醒内容</Label>
              <Textarea
                id="reminder-message"
                value={formMessage}
                onChange={(event) => setFormMessage(event.target.value)}
                placeholder="请输入提醒内容"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setDialogOpen(false)}
            >
              取消
            </Button>
            <Button type="button" disabled={saving} onClick={() => void handleSave()}>
              {saving ? '保存中...' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>删除提醒</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">确定删除该提醒吗？删除后无法恢复。</p>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteOpen(false)}
            >
              取消
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={() => void handleDelete()}
            >
              {deleting ? '删除中...' : '确认删除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ReminderPage
