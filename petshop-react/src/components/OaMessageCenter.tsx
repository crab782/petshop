import * as React from 'react'
import { createPortal } from 'react-dom'
import {
  Bell, Check, CheckCircle, ClipboardList, Clock, FileCheck,
  RefreshCw, Trash2, X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge, type BadgeProps } from './ui/Badge'
import { Button } from './ui/Button'
import {
  getReminderList, getUnreadCount, markAsRead,
  clearReadReminders, deleteReminder,
} from '@/api/merchant/oa/reminder'
import './OaMessageCenter.css'

interface Reminder {
  id: number
  type: 'approval' | 'meeting' | 'task' | 'document'
  title: string
  content: string
  isRead: boolean
  createdAt: string
}

interface Toast {
  id: number
  message: string
  type: 'success' | 'error'
}

export interface OaMessageCenterProps {
  visible: boolean
  onOpenChange?: (visible: boolean) => void
}

const typeMap = {
  approval: { label: '审批', icon: CheckCircle, color: 'bg-blue-500' },
  meeting: { label: '会议', icon: Clock, color: 'bg-amber-500' },
  task: { label: '任务', icon: ClipboardList, color: 'bg-green-500' },
  document: { label: '公文', icon: FileCheck, color: 'bg-red-500' },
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

/** 对应 Vue OaMessageCenter.vue：Teleport → createPortal，轮询与 toast 定时器纳入 useEffect 清理 */
export function OaMessageCenter({ visible, onOpenChange }: OaMessageCenterProps) {
  const [reminders, setReminders] = React.useState<Reminder[]>([])
  const [unreadCount, setUnreadCount] = React.useState(0)
  const [loading, setLoading] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState<string>('all')
  const [toasts, setToasts] = React.useState<Toast[]>([])
  const toastIdRef = React.useRef(0)
  const timersRef = React.useRef<Set<ReturnType<typeof setTimeout>>>(new Set())
  const lastReminderIdRef = React.useRef<number | null>(null)
  const remindersRef = React.useRef<Reminder[]>([])

  React.useEffect(() => {
    remindersRef.current = reminders
  }, [reminders])

  React.useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const showToast = React.useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = ++toastIdRef.current
    setToasts((prev) => [...prev, { id, message, type }])
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
      timersRef.current.delete(timer)
    }, 3000)
    timersRef.current.add(timer)
  }, [])

  const loadReminders = React.useCallback(async (showNotification = false) => {
    setLoading(true)
    try {
      const result = await getReminderList({ pageSize: 10 })
      const newReminders = ((result as any)?.data || []) as Reminder[]

      if (showNotification && newReminders.length > 0) {
        const firstReminder = newReminders[0]
        if (lastReminderIdRef.current === null || firstReminder.id !== lastReminderIdRef.current) {
          const typeInfo = typeMap[firstReminder.type as keyof typeof typeMap]
          showToast(`${typeInfo?.label || '消息'}: ${firstReminder.title}`, 'success')
          lastReminderIdRef.current = firstReminder.id
        }
      }
      setReminders(newReminders)
    } catch (error) {
      console.error('加载消息失败:', error)
    } finally {
      setLoading(false)
    }
  }, [showToast])

  const loadUnreadCount = React.useCallback(async () => {
    try {
      const result = await getUnreadCount()
      setUnreadCount((result as any)?.data?.count || 0)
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

  const closeDrawer = () => onOpenChange?.(false)

  const handleMarkAsRead = async (id: number) => {
    try {
      await markAsRead(id)
      setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, isRead: true } : r)))
      await loadUnreadCount()
      showToast('已标记为已读')
    } catch {
      showToast('操作失败', 'error')
    }
  }

  const handleClearRead = async () => {
    try {
      await clearReadReminders()
      setReminders((prev) => prev.filter((r) => !r.isRead))
      await loadUnreadCount()
      showToast('已清除已读消息')
    } catch {
      showToast('清除失败', 'error')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteReminder(id)
      setReminders((prev) => prev.filter((r) => r.id !== id))
      await loadUnreadCount()
      showToast('删除成功')
    } catch {
      showToast('删除失败', 'error')
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      setReminders((prev) => prev.map((r) => ({ ...r, isRead: true })))
      await loadUnreadCount()
      showToast('全部标记为已读')
    } catch {
      showToast('操作失败', 'error')
    }
  }

  const handleRefresh = () => {
    void loadReminders()
    void loadUnreadCount()
    showToast('刷新成功')
  }

  if (typeof document === 'undefined') return null

  return createPortal(
    <>
      {visible && (
        <div className="fixed inset-0 z-50">
          <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={closeDrawer} />
          <div className="fixed right-0 top-0 h-full w-[400px] bg-white shadow-xl flex flex-col oa-drawer-panel">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">消息中心</h2>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleMarkAllAsRead} title="全部标记已读">
                  <Check className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleRefresh} title="刷新">
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleClearRead} title="清除已读">
                  <Trash2 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={closeDrawer}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col p-4">
              <div className="flex justify-center mb-4">
                <Badge variant="destructive" className="px-3 py-1 text-sm">未读 {unreadCount} 条</Badge>
              </div>

              <div className="flex border-b border-gray-200 mb-4">
                <button
                  type="button"
                  className={cn(
                    'px-4 py-2 text-sm font-medium transition-colors relative',
                    activeTab === 'all' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'
                  )}
                  onClick={() => setActiveTab('all')}
                >
                  全部
                </button>
                {(Object.keys(typeMap) as Array<keyof typeof typeMap>).map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={cn(
                      'px-4 py-2 text-sm font-medium transition-colors relative',
                      activeTab === type ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'
                    )}
                    onClick={() => setActiveTab(type)}
                  >
                    <span className="flex items-center gap-1">
                      {typeMap[type].label}
                      {unreadCountByType[type] > 0 && (
                        <Badge variant="destructive" className="ml-1 h-5 min-w-5 px-1.5 text-xs">
                          {unreadCountByType[type]}
                        </Badge>
                      )}
                    </span>
                  </button>
                ))}
              </div>

              {filteredReminders.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                  <Bell className="h-12 w-12 mb-2" />
                  <p className="text-sm">暂无消息</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto pr-2">
                  <div className="flex flex-col gap-3">
                    {filteredReminders.map((message) => {
                      const info = typeMap[message.type]
                      const IconComp = info?.icon || Bell
                      return (
                        <div
                          key={message.id}
                          className={cn(
                            'flex gap-3 p-3 rounded-lg border border-gray-200 transition-all cursor-pointer hover:bg-gray-50 hover:translate-x-1 hover:shadow-sm',
                            message.isRead && 'opacity-70'
                          )}
                        >
                          <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center text-white flex-shrink-0', info?.color)}>
                            <IconComp className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-semibold text-gray-900">{message.title}</span>
                              <Badge variant={(message.isRead ? 'secondary' : 'destructive') as BadgeProps['variant']} className="text-xs">
                                {message.isRead ? '已读' : '未读'}
                              </Badge>
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 mb-2">{message.content}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-400">{formatTime(message.createdAt)}</span>
                              <div className="flex items-center gap-2">
                                {!message.isRead && (
                                  <Button
                                    variant="link"
                                    size="sm"
                                    className="h-auto p-0 text-xs text-primary"
                                    onClick={(e) => { e.stopPropagation(); void handleMarkAsRead(message.id) }}
                                  >
                                    标记已读
                                  </Button>
                                )}
                                <Button
                                  variant="link"
                                  size="sm"
                                  className="h-auto p-0 text-xs text-destructive"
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
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        {toasts.map((item) => (
          <div
            key={item.id}
            className={cn(
              'px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 text-sm font-medium',
              item.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
            )}
          >
            {item.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <X className="h-4 w-4" />}
            {item.message}
          </div>
        ))}
      </div>
    </>,
    document.body
  )
}

export default OaMessageCenter
