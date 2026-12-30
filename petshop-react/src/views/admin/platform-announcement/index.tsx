import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Plus, Edit, Trash2, Pin, Send } from 'lucide-react'
import {
  getPlatformAnnouncements,
  addPlatformAnnouncement,
  updatePlatformAnnouncement,
  deletePlatformAnnouncement,
  pinPlatformAnnouncement,
  publishPlatformAnnouncement,
  type PlatformAnnouncement,
} from '@/api/admin/platformInfo'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Badge } from '@/components/ui/Badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

interface AnnouncementForm {
  title: string
  content: string
  status: string
}

const emptyForm: AnnouncementForm = {
  title: '',
  content: '',
  status: 'draft',
}

const statusLabel: Record<string, string> = {
  draft: '草稿',
  published: '已发布',
}

const extractList = (res: any): PlatformAnnouncement[] => {
  if (Array.isArray(res)) return res
  return res?.records ?? res?.list ?? []
}

const formatDateTime = (value?: string | null) => {
  if (!value) return '-'
  return String(value).replace('T', ' ').slice(0, 19)
}

export default function PlatformAnnouncementPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<PlatformAnnouncement[]>([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<PlatformAnnouncement | null>(null)
  const [form, setForm] = useState<AnnouncementForm>(emptyForm)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPlatformAnnouncements(statusFilter === 'all' ? undefined : { status: statusFilter })
      setList(extractList(res))
    } catch {
      toast.error('加载平台公告失败')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const filteredList = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    if (!kw) return list
    return list.filter(
      (item) =>
        String(item?.title ?? '').toLowerCase().includes(kw) ||
        String(item?.content ?? '').toLowerCase().includes(kw),
    )
  }, [list, keyword])

  const pagedList = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredList.slice(start, start + pageSize)
  }, [filteredList, page, pageSize])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm })
    setDialogOpen(true)
  }

  const openEdit = (row: PlatformAnnouncement) => {
    setEditing(row)
    setForm({
      title: row?.title ?? '',
      content: row?.content ?? '',
      status: row?.status || 'draft',
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.warning('请输入公告标题')
      return
    }
    if (!form.content.trim()) {
      toast.warning('请输入公告内容')
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await updatePlatformAnnouncement(editing.id, {
          title: form.title.trim(),
          content: form.content.trim(),
        })
        toast.success('公告更新成功')
      } else {
        await addPlatformAnnouncement({
          title: form.title.trim(),
          content: form.content.trim(),
          status: form.status,
        })
        toast.success('公告创建成功')
      }
      setDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('保存公告失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (row: PlatformAnnouncement) => {
    if (!window.confirm(`确定删除公告「${row?.title || row?.id}」吗？`)) return
    try {
      await deletePlatformAnnouncement(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除公告失败')
    }
  }

  const handlePin = async (row: PlatformAnnouncement) => {
    try {
      await pinPlatformAnnouncement(row.id)
      toast.success('已置顶')
      setTick((t) => t + 1)
    } catch {
      toast.error('置顶失败')
    }
  }

  const handlePublish = async (row: PlatformAnnouncement) => {
    try {
      await publishPlatformAnnouncement(row.id)
      toast.success('已发布')
      setTick((t) => t + 1)
    } catch {
      toast.error('发布失败')
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-2">
                <Label>关键词</Label>
                <Input
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value)
                    setPage(1)
                  }}
                  placeholder="搜索标题或内容"
                  className="w-[220px]"
                />
              </div>
              <div className="space-y-2">
                <Label>状态</Label>
                <Select
                  value={statusFilter}
                  onValueChange={(v) => {
                    setStatusFilter(v)
                    setPage(1)
                  }}
                >
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="全部状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="draft">草稿</SelectItem>
                    <SelectItem value="published">已发布</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" /> 新建公告
              </Button>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">标题</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">内容摘要</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">发布时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : pagedList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      暂无平台公告
                    </td>
                  </tr>
                ) : (
                  pagedList.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row?.title || '-'}</td>
                      <td className="max-w-[320px] px-4 py-3 text-sm text-muted-foreground">
                        {row?.content ? (row.content.length > 50 ? `${row.content.slice(0, 50)}...` : row.content) : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={row?.status === 'published' ? 'success' : 'secondary'}>
                          {statusLabel[row?.status] ?? row?.status ?? '-'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row?.publishTime ?? row?.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          {row?.status !== 'published' && (
                            <Button size="sm" variant="outline" onClick={() => handlePublish(row)}>
                              <Send className="mr-1 h-4 w-4" /> 发布
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => handlePin(row)}>
                            <Pin className="mr-1 h-4 w-4" /> 置顶
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
                            <Trash2 className="mr-1 h-4 w-4" /> 删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={filteredList.length}
              onPageChange={setPage}
              onSizeChange={(s) => {
                setPageSize(s)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? '编辑公告' : '新建公告'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2">
            <div className="space-y-2">
              <Label>
                标题 <span className="text-destructive">*</span>
              </Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="请输入公告标题"
              />
            </div>
            <div className="space-y-2">
              <Label>
                内容 <span className="text-destructive">*</span>
              </Label>
              <Textarea
                rows={5}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="请输入公告内容"
              />
            </div>
            {!editing && (
              <div className="space-y-2">
                <Label>状态</Label>
                <Select
                  value={form.status || 'draft'}
                  onValueChange={(v) => setForm({ ...form, status: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">草稿</SelectItem>
                    <SelectItem value="published">已发布</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
