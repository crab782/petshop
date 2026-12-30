import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Bell,
  Calendar,
  Check,
  CheckCheck,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  ShoppingCart,
  Trash2,
} from 'lucide-react'
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  markBatchAsRead,
  deleteNotification,
  deleteBatchNotifications,
  type Notification,
} from '@/api/notification'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'

const typeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'system', label: '系统通知' },
  { value: 'order', label: '订单通知' },
  { value: 'appointment', label: '预约通知' },
  { value: 'review', label: '评价通知' },
]

const typeLabels: Record<string, string> = {
  system: '系统通知',
  order: '订单通知',
  appointment: '预约通知',
  review: '评价通知',
}

const typeIcons: Record<string, typeof Bell> = {
  system: Mail,
  order: ShoppingCart,
  appointment: Calendar,
  review: MessageSquare,
}

const typeClasses: Record<string, string> = {
  system: 'bg-blue-100 text-blue-700',
  order: 'bg-green-100 text-green-700',
  appointment: 'bg-yellow-100 text-yellow-700',
  review: 'bg-red-100 text-red-700',
}

const parseList = (raw: unknown): Notification[] => {
  if (Array.isArray(raw)) return raw as Notification[]
  const data = (raw as { data?: unknown } | null)?.data
  if (Array.isArray(data)) return data as Notification[]
  return []
}

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('zh-CN')
}

const NotificationsPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [activeType, setActiveType] = useState('all')
  const [readFilter, setReadFilter] = useState('all')
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [detailItem, setDetailItem] = useState<Notification | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [confirmState, setConfirmState] = useState<{
    open: boolean
    title: string
    message: string
    action: (() => Promise<void>) | null
  }>({ open: false, title: '', message: '', action: null })

  const loadNotifications = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getNotifications()
      setNotifications(parseList(res))
    } catch {
      toast.error('获取通知列表失败')
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadNotifications()
  }, [loadNotifications])

  const filteredList = useMemo(() => {
    return notifications.filter((item) => {
      const typeMatched = activeType === 'all' || item.type === activeType
      const readMatched =
        readFilter === 'all' ||
        (readFilter === 'unread' && !item.isRead) ||
        (readFilter === 'read' && item.isRead)
      return typeMatched && readMatched
    })
  }, [notifications, activeType, readFilter])

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  )

  const openConfirm = (title: string, message: string, action: () => Promise<void>) => {
    setConfirmState({ open: true, title, message, action })
  }

  const closeConfirm = () => {
    setConfirmState({ open: false, title: '', message: '', action: null })
  }

  const runConfirm = async () => {
    if (confirmState.action) {
      await confirmState.action()
    }
    closeConfirm()
  }

  const handleOpenDetail = async (item: Notification) => {
    if (!item.isRead) {
      try {
        await markAsRead(item.id)
        setNotifications((prev) =>
          prev.map((row) => (row.id === item.id ? { ...row, isRead: true } : row))
        )
      } catch {
        toast.error('标记已读失败')
      }
    }
    setDetailItem({ ...item, isRead: true })
    setDetailOpen(true)
  }

  const handleSingleRead = async (item: Notification) => {
    if (item.isRead) return
    try {
      await markAsRead(item.id)
      setNotifications((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, isRead: true } : row))
      )
      toast.success('已标记为已读')
    } catch {
      toast.error('标记已读失败')
    }
  }

  const handleDelete = (item: Notification) => {
    openConfirm('删除通知', '确定删除该通知吗？删除后无法恢复。', async () => {
      try {
        await deleteNotification(item.id)
        setNotifications((prev) => prev.filter((row) => row.id !== item.id))
        setSelectedIds((prev) => prev.filter((id) => id !== item.id))
        toast.success('删除成功')
      } catch {
        toast.error('删除失败')
      }
    })
  }

  const handleMarkAll = () => {
    openConfirm('全部已读', '确定将所有通知标记为已读吗？', async () => {
      try {
        await markAllAsRead()
        setNotifications((prev) => prev.map((row) => ({ ...row, isRead: true })))
        toast.success('已全部标记为已读')
      } catch {
        toast.error('操作失败')
      }
    })
  }

  const handleToggleSelect = (id: number, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((item) => item !== id)
    )
  }

  const handleBatchRead = async () => {
    if (selectedIds.length === 0) {
      toast.warning('请先选择通知')
      return
    }
    try {
      await markBatchAsRead(selectedIds)
      setNotifications((prev) =>
        prev.map((row) => (selectedIds.includes(row.id) ? { ...row, isRead: true } : row))
      )
      setSelectedIds([])
      toast.success('批量标记已读成功')
    } catch {
      toast.error('批量操作失败')
    }
  }

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) {
      toast.warning('请先选择通知')
      return
    }
    openConfirm('批量删除', `确定删除选中的 ${selectedIds.length} 条通知吗？`, async () => {
      try {
        await deleteBatchNotifications(selectedIds)
        setNotifications((prev) => prev.filter((row) => !selectedIds.includes(row.id)))
        setSelectedIds([])
        toast.success('批量删除成功')
      } catch {
        toast.error('批量删除失败')
      }
    })
  }

  const renderList = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          加载中...
        </div>
      )
    }
    if (filteredList.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Inbox className="mb-3 h-12 w-12 opacity-40" />
          <p>暂无通知</p>
        </div>
      )
    }
    return (
      <div className="space-y-3">
        {filteredList.map((item) => {
          const Icon = typeIcons[item.type] || Bell
          const checked = selectedIds.includes(item.id)
          return (
            <div
              key={item.id}
              className={`flex items-start gap-4 rounded-lg border p-4 transition-colors ${
                item.isRead ? 'bg-background' : 'border-primary/30 bg-primary/5'
              }`}
            >
              <Checkbox
                checked={checked}
                onCheckedChange={(value) => handleToggleSelect(item.id, Boolean(value))}
                aria-label={`选择通知 ${item.title}`}
              />
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  typeClasses[item.type] || 'bg-gray-100 text-gray-700'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <button
                type="button"
                className="min-w-0 flex-1 text-left"
                onClick={() => void handleOpenDetail(item)}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{item.title}</span>
                  <Badge variant="outline">{typeLabels[item.type] || item.type}</Badge>
                  {!item.isRead && <Badge variant="destructive">未读</Badge>}
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {item.summary || item.content}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">{formatDate(item.createTime)}</p>
              </button>
              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                {!item.isRead && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleSingleRead(item)}
                  >
                    <Check className="mr-1 h-4 w-4" />
                    已读
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <Bell className="h-6 w-6 text-primary" />
              消息通知
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              未读通知 {unreadCount} 条，共 {notifications.length} 条
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => navigate('/user')}>
              返回首页
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={selectedIds.length === 0}
              onClick={() => void handleBatchRead()}
            >
              <CheckCheck className="mr-1 h-4 w-4" />
              批量已读
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={selectedIds.length === 0}
              onClick={handleBatchDelete}
            >
              <Trash2 className="mr-1 h-4 w-4" />
              批量删除
            </Button>
            <Button type="button" onClick={handleMarkAll} disabled={unreadCount === 0}>
              全部已读
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-lg">通知列表</CardTitle>
              <div className="flex flex-wrap gap-2">
                <Select value={activeType} onValueChange={setActiveType}>
                  <SelectTrigger className="w-36" aria-label="通知类型">
                    <SelectValue placeholder="通知类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {typeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={readFilter} onValueChange={setReadFilter}>
                  <SelectTrigger className="w-32" aria-label="读取状态">
                    <SelectValue placeholder="读取状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部</SelectItem>
                    <SelectItem value="unread">未读</SelectItem>
                    <SelectItem value="read">已读</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeType} onValueChange={setActiveType}>
              <TabsList>
                {typeOptions.map((option) => (
                  <TabsTrigger key={option.value} value={option.value}>
                    {option.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {typeOptions.map((option) => (
                <TabsContent key={option.value} value={option.value}>
                  {renderList()}
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{detailItem?.title}</DialogTitle>
          </DialogHeader>
          {detailItem && (
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{typeLabels[detailItem.type] || detailItem.type}</Badge>
                <span className="text-muted-foreground">{formatDate(detailItem.createTime)}</span>
              </div>
              {detailItem.summary && (
                <p className="rounded-md bg-muted p-3">{detailItem.summary}</p>
              )}
              <p className="whitespace-pre-wrap leading-relaxed">
                {detailItem.content || '暂无详细内容'}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDetailOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={confirmState.open}
        onOpenChange={(open) => {
          if (!open) closeConfirm()
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{confirmState.title}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{confirmState.message}</p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeConfirm}>
              取消
            </Button>
            <Button type="button" variant="destructive" onClick={() => void runConfirm()}>
              确认
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default NotificationsPage
