import * as React from 'react'
import { Bell, Calendar, Check, FileText, RefreshCw, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from './ui/Button'
import { Badge } from './ui/Badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/Tabs'
import { getReminderList, getUnreadCount, markAsRead, clearReadReminders, deleteReminder } from '@/api/merchant/oa/reminder'

interface Reminder {
  id: number
  type: 'approval' | 'meeting' | 'task' | 'document'
  title: string
  content: string
  isRead: boolean
  createdAt: string
}

export interface MessageCenterProps {
  visible: boolean
  onOpenChange?: (visible: boolean) => void
}

const typeMap = {
  approval: { label: '审批', icon: Check, color: '#409EFF' },
  meeting: { label: '会议', icon: Calendar, color: '#E6A23C' },
  task: { label: '任务', icon: FileText, color: '#67C23A' },
  document: { label: '公文', icon: FileText, color: '#F56C6C' },
} as const

const formatTime = (dateString: string): string => {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  return date.toLocaleDateString('zh-CN')
}

/** 对应 Vue MessageCenter/index.vue：v-model:visible → visible + onOpenChange，轮询 timer 纳入 useEffect 清理 */
export function MessageCenter({ visible, onOpenChange }: MessageCenterProps) {
  const [reminders, setReminders] = React.useState<Reminder[]>([])
  const [unreadCount, setUnreadCount] = React.useState(0)
  const [loading, setLoading] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState('all')
  const lastReminderIdRef = React.useRef<number | null>(null)
  const remindersRef = React.useRef<Reminder[]>([])

  React.useEffect(() => {
    remindersRef.current = reminders
  }, [reminders])

  const loadReminders = React.useCallback(async (showNotification = false) => {
    setLoading(true)
    try {
      const result = await getReminderList({ pageSize: 10 })
      const newReminders = ((result as any)?.data || []) as Reminder[]

      if (showNotification && newReminders.length > 0) {
        const firstReminder = newReminders[0]
        if (lastReminderIdRef.current === null || firstReminder.id !== lastReminderIdRef.current) {
          const typeInfo = typeMap[firstReminder.type as keyof typeof typeMap]
          toast.info(`${typeInfo?.label || '消息'}: ${firstReminder.title}`, {
            duration: 4000,
            description: '新消息提醒',
          })
          lastReminderIdRef.current = firstReminder.id
        }
      }
      setReminders(newReminders)
    } catch (error) {
      console.error('加载消息失败:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  const loadUnreadCount = React.useCallback(async () => {
    try {
      const result = await getUnreadCount()
      setUnreadCount((result as any)?.data?.total || 0)
    } catch (error) {
      console.error('获取未读数量失败:', error)
    }
  }, [])

  React.useEffect(() => {
    if (!visible) return
    void loadReminders()
    void loadUnreadCount()
    if (remindersRef.current.length > 0) {
      lastReminderIdRef.current = remindersRef.current[0].id
    }
    const timer = window.setInterval(() => {
      void loadReminders(true)
      void loadUnreadCount()
    }, 30000)
    return () => window.clearInterval(timer)
  }, [visible, loadReminders, loadUnreadCount])

  const filteredReminders = React.useMemo(
    () => activeTab === 'all' ? reminders : reminders.filter((r) => r.type === activeTab),
    [activeTab, reminders]
  )

  const unreadCountByType = React.useMemo(() => {
    const count: Record<string, number> = { approval: 0, meeting: 0, task: 0, document: 0 }
    reminders.forEach((r) => {
      if (!r.isRead && count[r.type] !== undefined) count[r.type]++
    })
    return count
  }, [reminders])

  const handleMarkAsRead = async (id: number) => {
    try {
      await markAsRead(id)
      setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, isRead: true } : r)))
      await loadUnreadCount()
      toast.success('已标记为已读')
    } catch {
      toast.error('操作失败')
    }
  }

  const handleClearRead = async () => {
    try {
      await clearReadReminders()
      setReminders((prev) => prev.filter((r) => !r.isRead))
      await loadUnreadCount()
      toast.success('已清除已读消息')
    } catch {
      toast.error('清除失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteReminder(id)
      setReminders((prev) => prev.filter((r) => r.id !== id))
      await loadUnreadCount()
      toast.success('删除成功')
    } catch {
      toast.error('删除失败')
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      setReminders((prev) => prev.map((r) => ({ ...r, isRead: true })))
      await loadUnreadCount()
      toast.success('全部标记为已读')
    } catch {
      toast.error('操作失败')
    }
  }

  const handleRefresh = () => {
    void loadReminders()
    void loadUnreadCount()
    toast.success('刷新成功')
  }

  if (!visible) return null

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-[400px] bg-white dark:bg-gray-900 shadow-xl border-l">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">消息中心</h2>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={handleMarkAllAsRead} title="全部标记已读">
            <Check className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleRefresh} title="刷新">
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleClearRead} title="清除已读">
            <Trash2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange?.(false)} title="关闭">
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-4 text-center">
          <Badge variant="destructive" className="text-sm">未读 {unreadCount} 条</Badge>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full mb-4">
            <TabsTrigger value="all" className="flex-1">全部</TabsTrigger>
            {(Object.keys(typeMap) as Array<keyof typeof typeMap>).map((type) => {
              const IconComp = typeMap[type].icon
              return (
                <TabsTrigger key={type} value={type} className="flex-1 relative">
                  {typeMap[type].label}
                  {unreadCountByType[type] > 0 && (
                    <Badge variant="destructive" className="ml-1 text-xs">{unreadCountByType[type]}</Badge>
                  )}
                </TabsTrigger>
              )
            })}
          </TabsList>

          {(['all', ...Object.keys(typeMap)] as string[]).map((type) => (
            <TabsContent key={type} value={type}>
              {filteredReminders.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  暂无消息
                </div>
              ) : (
                <div className="space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto">
                  {filteredReminders.map((message) => {
                    const info = typeMap[message.type]
                    const IconComp = info?.icon || Bell
                    return (
                      <div
                        key={message.id}
                        className={[
                          'flex gap-3 p-3 rounded-lg border transition-all cursor-pointer',
                          message.isRead ? 'opacity-70' : '',
                          'hover:bg-gray-50 dark:hover:bg-gray-800 hover:translate-x-1 hover:shadow-md',
                        ].join(' ')}
                      >
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                          style={{ background: info?.color }}
                        >
                          <IconComp className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm truncate">{message.title}</span>
                            <Badge variant={message.isRead ? 'secondary' : 'destructive'} className="text-xs">
                              {message.isRead ? '已读' : '未读'}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{message.content}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">{formatTime(message.createdAt)}</span>
                            <div className="flex gap-2">
                              {!message.isRead && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-xs"
                                  onClick={(e) => { e.stopPropagation(); void handleMarkAsRead(message.id) }}
                                >
                                  标记已读
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-xs text-destructive"
                                onClick={(e) => { e.stopPropagation(); void handleDelete(message.id) }}
                              >
                                删除
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  )
}

export default MessageCenter
