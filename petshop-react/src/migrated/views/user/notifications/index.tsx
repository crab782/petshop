// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/notifications/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Mail, ShoppingCart, Calendar, MessageSquare, Loader2, Check, Trash2 } from '@/migration/compat/icons'
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  markBatchAsRead,
  deleteNotification,
  deleteBatchNotifications,
  type Notification
} from '@/api/notification'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const activeTab = ref('all')
const readFilter = ref<string>('all')
const notificationList = ref<Notification[]>([])
const detailDialogVisible = ref(false)
const confirmDialogVisible = ref(false)
const confirmDialogTitle = ref('')
const confirmDialogMessage = ref('')
const confirmDialogAction = ref<(() => Promise<void>) | null>(null)
const currentNotification = reactive<Notification>({
  id: 0,
  type: 'system',
  title: '',
  summary: '',
  content: '',
  isRead: false,
  createTime: ''
})

const selectedIds = ref<number[]>([])
const selectedRows = ref<Notification[]>([])

const filteredList = computed(() => {
  let list = notificationList.value

  if (activeTab.value !== 'all') {
    list = list.filter(item => item.type === activeTab.value)
  }

  if (readFilter.value === 'unread') {
    list = list.filter(item => !item.isRead)
  } else if (readFilter.value === 'read') {
    list = list.filter(item => item.isRead)
  }

  return list
})

const unreadCount = computed(() => {
  return notificationList.value.filter(item => !item.isRead).length
})

const notificationTypes = [
  { value: 'system', label: '系统通知', icon: Mail, color: '#3b82f6' },
  { value: 'order', label: '订单通知', icon: ShoppingCart, color: '#22c55e' },
  { value: 'appointment', label: '预约通知', icon: Calendar, color: '#f59e0b' },
  { value: 'review', label: '评价通知', icon: MessageSquare, color: '#ef4444' }
]

const getNotificationTypeInfo = (type: string) => {
  return notificationTypes.find(t => t.value === type) || notificationTypes[0]
}

const getNotificationIcon = (type: string) => {
  return getNotificationTypeInfo(type).icon
}

const getNotificationIconColor = (type: string) => {
  return getNotificationTypeInfo(type).color
}

const getTypeLabel = (type: string) => {
  return getNotificationTypeInfo(type).label
}

const getTypeBadgeColor = (type: string) => {
  const map: Record<string, string> = {
    'system': 'bg-blue-100 text-blue-800',
    'order': 'bg-green-100 text-green-800',
    'appointment': 'bg-yellow-100 text-yellow-800',
    'review': 'bg-red-100 text-red-800'
  }
  return map[type] || 'bg-gray-100 text-gray-800'
}

const fetchNotifications = async () => {
  try {
    loading.value = true
    const res = await getNotifications()
    notificationList.value = res || []
  } catch {
    toast.error('获取通知列表失败')
  } finally {
    loading.value = false
  }
}

const showConfirmDialog = (title: string, message: string, action: () => Promise<void>) => {
  confirmDialogTitle.value = title
  confirmDialogMessage.value = message
  confirmDialogAction.value = action
  confirmDialogVisible.value = true
}

const handleConfirmAction = async () => {
  if (confirmDialogAction.value) {
    await confirmDialogAction.value()
  }
  confirmDialogVisible.value = false
}

const handleViewDetail = async (row: Notification) => {
  if (!row.isRead) {
    try {
      await markAsRead(row.id)
      row.isRead = true
    } catch {
      toast.error('标记已读失败')
    }
  }
  currentNotification.id = row.id
  currentNotification.type = row.type
  currentNotification.title = row.title
  currentNotification.summary = row.summary
  currentNotification.content = row.content
  currentNotification.isRead = row.isRead
  currentNotification.createTime = row.createTime
  detailDialogVisible.value = true
}

const handleMarkAsRead = async (row: Notification) => {
  try {
    await markAsRead(row.id)
    row.isRead = true
    toast.success('已标记为已读')
  } catch {
    toast.error('操作失败')
  }
}

const handleDelete = async (row: Notification) => {
  showConfirmDialog(
    '删除确认',
    '确定要删除这条通知吗？删除后无法恢复',
    async () => {
      try {
        await deleteNotification(row.id)
        notificationList.value = notificationList.value.filter(item => item.id !== row.id)
        toast.success('删除成功')
      } catch {
        toast.error('删除失败')
      }
    }
  )
}

const handleMarkAllAsRead = async () => {
  showConfirmDialog(
    '标记全部已读',
    '确定要将所有通知标为已读吗？',
    async () => {
      try {
        await markAllAsRead()
        notificationList.value.forEach(item => {
          item.isRead = true
        })
        toast.success('已全部标为已读')
      } catch {
        toast.error('操作失败')
      }
    }
  )
}

const handleCheckboxChange = (row: Notification, checked: boolean) => {
  if (checked) {
    if (!selectedIds.value.includes(row.id)) {
      selectedIds.value.push(row.id)
      selectedRows.value.push(row)
    }
  } else {
    selectedIds.value = selectedIds.value.filter(id => id !== row.id)
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleBatchMarkRead = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要标记的通知')
    return
  }
  try {
    await markBatchAsRead(selectedIds.value)
    notificationList.value.forEach(item => {
      if (selectedIds.value.includes(item.id)) {
        item.isRead = true
      }
    })
    selectedIds.value = []
    selectedRows.value = []
    toast.success('批量标记成功')
  } catch {
    toast.error('操作失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要删除的通知')
    return
  }
  showConfirmDialog(
    '批量删除确认',
    `确定要删除选中的 ${selectedIds.value.length} 条通知吗？`,
    async () => {
      try {
        await deleteBatchNotifications(selectedIds.value)
        notificationList.value = notificationList.value.filter(item => !selectedIds.value.includes(item.id))
        selectedIds.value = []
        selectedRows.value = []
        toast.success('批量删除成功')
      } catch {
        toast.error('操作失败')
      }
    }
  )
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
}

onMounted(() => {
  fetchNotifications()
})

    return { __jsx: () => (
<div className={"vs-rt8rgn notifications max-w-[1100px] mx-auto p-5"}><h1 className={"text-2xl font-bold text-gray-800 mb-6"}>消息通知</h1>
<Card ><CardHeader className={"border-b"}><div className={"flex justify-between items-center flex-wrap gap-4"}><div className={"flex items-center flex-wrap gap-4"}><div className={"flex border-b border-gray-200"}><button onClick={(e) => { handleTabChange('all') }} className={cn("px-4 py-2 text-sm font-medium transition-colors relative", activeTab.value === 'all' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}> 全部 </button>
<button onClick={(e) => { handleTabChange('system') }} className={cn("px-4 py-2 text-sm font-medium transition-colors relative", activeTab.value === 'system' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}> 系统通知 </button>
<button onClick={(e) => { handleTabChange('order') }} className={cn("px-4 py-2 text-sm font-medium transition-colors relative", activeTab.value === 'order' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}> 订单通知 </button>
<button onClick={(e) => { handleTabChange('appointment') }} className={cn("px-4 py-2 text-sm font-medium transition-colors relative", activeTab.value === 'appointment' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}> 预约通知 </button>
<button onClick={(e) => { handleTabChange('review') }} className={cn("px-4 py-2 text-sm font-medium transition-colors relative", activeTab.value === 'review' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700')}> 评价通知 </button></div>
<Select value={readFilter.value} onValueChange={(v) => { readFilter.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"阅读状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"all"}>全部</SelectItem>
<SelectItem value={"unread"}>未读</SelectItem>
<SelectItem value={"read"}>已读</SelectItem></SelectContent></Select></div>
<div >{unreadCount.value > 0 ? (<Button variant={"outline"} size={"sm"} onClick={handleMarkAllAsRead}> 全部标为已读 </Button>) : null}</div></div></CardHeader>
<CardContent className={"pt-4"}>{selectedIds.value?.length > 0 ? (<div className={"flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-4"}><span className={"text-sm text-gray-600"}>已选择 
{selectedIds.value?.length}
 条</span>
<Button variant={"default"} size={"sm"} onClick={handleBatchMarkRead}><Check className={"h-4 w-4 mr-1"} />
 批量标记已读 </Button>
<Button variant={"destructive"} size={"sm"} onClick={handleBatchDelete}><Trash2 className={"h-4 w-4 mr-1"} />
 批量删除 </Button></div>) : null}
{loading.value ? (<div className={"min-h-[200px] flex items-center justify-center"}><div className={"flex items-center gap-2 text-gray-500"}><Loader2 className={"h-5 w-5 animate-spin"} />
 加载中... </div></div>) : ((filteredList.value?.length === 0 ? (<div className={"min-h-[200px] flex flex-col items-center justify-center gap-4"}><Mail className={"h-12 w-12 text-gray-300"} />
<p className={"text-gray-500"}>暂无通知</p></div>) : (<div className={"notification-list"}>{(filteredList.value)?.map((row) => (<div className={"notification-item border-b border-gray-100 last:border-b-0"} key={row.id}><div className={"flex items-center p-3 hover:bg-gray-50 transition-colors rounded-lg"}><Checkbox className={"mr-3"} modelValue={selectedIds.value?.includes(row.id)} onUpdate={(v) => { handleCheckboxChange(row, v) }} />
<div className={"mr-3"}><span className={cn("", ['px-2 py-1 rounded-full text-xs font-medium', getTypeBadgeColor(row.type)])}>{getTypeLabel(row.type)}</span></div>
<div className={"flex-1 cursor-pointer flex items-start gap-3"} onClick={(e) => { handleViewDetail(row) }}><div className={"notification-icon flex items-center justify-center w-10 h-10 rounded-lg flex-shrink-0"} style={[{ backgroundColor: getNotificationIconColor(row.type) + '20', color: getNotificationIconColor(row.type) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><DynamicComponent className={"h-5 w-5"} is={getNotificationIcon(row.type)} /></div>
<div className={"flex-1 min-w-0"}><div className={"flex items-center gap-2 mb-1"}><span className={"text-sm font-medium text-gray-800"}>{row.title}</span>
{!row.isRead ? (<span className={"px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-full"}> 未读 </span>) : null}</div>
<p className={"text-xs text-gray-600 truncate"}>{row.summary}</p>
<p className={"text-xs text-gray-400 mt-1"}>{row.createTime}</p></div></div>
<div className={"ml-3 flex items-center gap-1"}><span className={cn("", ['px-2 py-1 rounded-full text-xs font-medium', row.isRead ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800'])}>{row.isRead ? '已读' : '未读'}</span></div>
<div className={"ml-3 flex items-center gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>查看</Button>
{!row.isRead ? (<Button className={"text-green-600 hover:text-green-700 hover:bg-green-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleMarkAsRead(row) }}> 标记已读 </Button>) : null}
<Button className={"text-red-500 hover:text-red-600 hover:bg-red-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}> 删除 </Button></div></div></div>))}</div>)))}
{filteredList.value?.length === 0 ? (<div className={"min-h-[200px] flex flex-col items-center justify-center gap-4"}><Mail className={"h-12 w-12 text-gray-300"} />
<p className={"text-gray-500"}>暂无通知</p></div>) : (<div className={"notification-list"}>{(filteredList.value)?.map((row) => (<div className={"notification-item border-b border-gray-100 last:border-b-0"} key={row.id}><div className={"flex items-center p-3 hover:bg-gray-50 transition-colors rounded-lg"}><Checkbox className={"mr-3"} modelValue={selectedIds.value?.includes(row.id)} onUpdate={(v) => { handleCheckboxChange(row, v) }} />
<div className={"mr-3"}><span className={cn("", ['px-2 py-1 rounded-full text-xs font-medium', getTypeBadgeColor(row.type)])}>{getTypeLabel(row.type)}</span></div>
<div className={"flex-1 cursor-pointer flex items-start gap-3"} onClick={(e) => { handleViewDetail(row) }}><div className={"notification-icon flex items-center justify-center w-10 h-10 rounded-lg flex-shrink-0"} style={[{ backgroundColor: getNotificationIconColor(row.type) + '20', color: getNotificationIconColor(row.type) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><DynamicComponent className={"h-5 w-5"} is={getNotificationIcon(row.type)} /></div>
<div className={"flex-1 min-w-0"}><div className={"flex items-center gap-2 mb-1"}><span className={"text-sm font-medium text-gray-800"}>{row.title}</span>
{!row.isRead ? (<span className={"px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-full"}> 未读 </span>) : null}</div>
<p className={"text-xs text-gray-600 truncate"}>{row.summary}</p>
<p className={"text-xs text-gray-400 mt-1"}>{row.createTime}</p></div></div>
<div className={"ml-3 flex items-center gap-1"}><span className={cn("", ['px-2 py-1 rounded-full text-xs font-medium', row.isRead ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800'])}>{row.isRead ? '已读' : '未读'}</span></div>
<div className={"ml-3 flex items-center gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>查看</Button>
{!row.isRead ? (<Button className={"text-green-600 hover:text-green-700 hover:bg-green-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleMarkAsRead(row) }}> 标记已读 </Button>) : null}
<Button className={"text-red-500 hover:text-red-600 hover:bg-red-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}> 删除 </Button></div></div></div>))}</div>)}
null</CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >通知详情</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"flex items-start gap-4 mb-4"}><div className={"detail-icon flex items-center justify-center w-14 h-14 rounded-xl flex-shrink-0"} style={[{ backgroundColor: getNotificationIconColor(currentNotification.type) + '20', color: getNotificationIconColor(currentNotification.type) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><DynamicComponent className={"h-8 w-8"} is={getNotificationIcon(currentNotification.type)} /></div>
<div className={"flex-1"}><h2 className={"text-xl font-bold text-gray-800 mb-2"}>{currentNotification.title}</h2>
<div className={"flex items-center gap-3"}><span className={cn("", ['px-2 py-1 rounded-full text-xs font-medium', getTypeBadgeColor(currentNotification.type)])}>{getTypeLabel(currentNotification.type)}</span>
<span className={"text-sm text-gray-500"}>{currentNotification.createTime}</span></div></div></div>
<hr className={"border-gray-200 my-4"} />
<div className={"text-sm text-gray-600 leading-relaxed whitespace-pre-wrap"}>{currentNotification.content}</div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialogVisible.value} onOpenChange={(v) => { confirmDialogVisible.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >{confirmDialogTitle.value}</DialogTitle></DialogHeader>
<p className={"text-gray-600"}>{confirmDialogMessage.value}</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmAction}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
