// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/settings/announcements.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Edit, Trash2, Eye } from '@/migration/compat/icons'
import {
  getAnnouncementList,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  type Announcement
} from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

export const Announcements = AnnouncementsPage
export default function AnnouncementsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const announcementList = ref<Announcement[]>([])
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const searchForm = reactive({
  title: '',
  type: '',
  status: ''
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增公告')
const announcementForm = reactive({
  id: null as number | null,
  title: '',
  content: '',
  type: 'notice' as string,
  priority: 'normal' as string,
  startDate: '',
  endDate: '',
  isActive: true
})

const typeOptions = [
  { value: '', label: '全部类型' },
  { value: 'notice', label: '通知' },
  { value: 'promotion', label: '促销' },
  { value: 'maintenance', label: '维护' },
  { value: 'event', label: '活动' }
]

const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'active', label: '已发布' },
  { value: 'draft', label: '草稿' },
  { value: 'expired', label: '已过期' }
]

const priorityOptions = [
  { value: 'high', label: '高' },
  { value: 'normal', label: '普通' },
  { value: 'low', label: '低' }
]

const fetchAnnouncements = async () => {
  loading.value = true
  try {
    const res = await getAnnouncementList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      title: searchForm.title,
      type: searchForm.type,
      status: searchForm.status
    })
    announcementList.value = res.data.records || []
    pagination.total = res.data.total || 0
  } catch (error) {
    toast.error('获取公告列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchAnnouncements()
}

const handleReset = () => {
  searchForm.title = ''
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 1
  fetchAnnouncements()
}

const handleCreate = () => {
  dialogTitle.value = '新增公告'
  Object.assign(announcementForm, {
    id: null,
    title: '',
    content: '',
    type: 'notice',
    priority: 'normal',
    startDate: '',
    endDate: '',
    isActive: true
  })
  dialogVisible.value = true
}

const handleEdit = (row: Announcement) => {
  dialogTitle.value = '编辑公告'
  Object.assign(announcementForm, {
    id: row.id,
    title: row.title,
    content: row.content,
    type: row.type,
    priority: row.priority || 'normal',
    startDate: row.startDate,
    endDate: row.endDate,
    isActive: row.isActive
  })
  dialogVisible.value = true
}

const handleView = (row: Announcement) => {
  alert(`
标题：${row.title}
类型：${getTypeLabel(row.type)}
优先级：${getPriorityLabel(row.priority)}
内容：${row.content}
开始时间：${row.startDate}
结束时间：${row.endDate}
状态：${row.isActive ? '已发布' : '草稿'}
  `.trim())
}

const handleDelete = async (row: Announcement) => {
  if (!confirm('确定要删除该公告吗？')) return
  
  try {
    await deleteAnnouncement(row.id)
    toast.success('删除成功')
    fetchAnnouncements()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleStatus = async (row: Announcement) => {
  try {
    await updateAnnouncement(row.id, {
      isActive: !row.isActive
    })
    toast.success(row.isActive ? '已下架' : '已发布')
    fetchAnnouncements()
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleSubmit = async () => {
  if (!announcementForm.title || !announcementForm.content) {
    toast.warning('请填写完整信息')
    return
  }

  try {
    if (announcementForm.id) {
      await updateAnnouncement(announcementForm.id, announcementForm)
      toast.success('更新成功')
    } else {
      await createAnnouncement(announcementForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    fetchAnnouncements()
  } catch (error) {
    toast.error(announcementForm.id ? '更新失败' : '创建失败')
  }
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    notice: '通知',
    promotion: '促销',
    maintenance: '维护',
    event: '活动'
  }
  return map[type] || type
}

const getTypeVariant = (type: string) => {
  const map: Record<string, any> = {
    notice: 'default',
    promotion: 'success',
    maintenance: 'warning',
    event: 'secondary'
  }
  return map[type] || 'default'
}

const getPriorityLabel = (priority: string) => {
  const map: Record<string, string> = {
    high: '高',
    normal: '普通',
    low: '低'
  }
  return map[priority] || priority
}

const getPriorityVariant = (priority: string) => {
  const map: Record<string, any> = {
    high: 'destructive',
    normal: 'default',
    low: 'secondary'
  }
  return map[priority] || 'default'
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    active: '已发布',
    draft: '草稿',
    expired: '已过期'
  }
  return map[status] || status
}

const getStatusVariant = (status: string) => {
  const map: Record<string, any> = {
    active: 'success',
    draft: 'secondary',
    expired: 'destructive'
  }
  return map[status] || 'default'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return dateStr
}

onMounted(() => {
  fetchAnnouncements()
})

    return { __jsx: () => (
<div className={"vs-fx7w2f announcement-settings p-6 space-y-6"}><div className={"page-header flex justify-between items-center"}><h2 className={"text-2xl font-semibold"}>公告管理</h2>
<Button onClick={handleCreate}><Plus className={"mr-1 h-4 w-4"} />
 新增公告 </Button></div>
<Card ><CardHeader ><CardTitle >搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>公告标题</label>
<Input className={"w-[200px]"} value={searchForm.title ?? ''} onChange={(e) => { searchForm.title = e.target?.value ?? e }} placeholder={"请输入公告标题"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>公告类型</label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>发布状态</label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"mr-1 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-1 h-4 w-4"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}>{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead >公告标题</TableHead>
<TableHead className={"w-[80px]"}>类型</TableHead>
<TableHead className={"w-[80px]"}>优先级</TableHead>
<TableHead className={"w-[120px]"}>开始时间</TableHead>
<TableHead className={"w-[120px]"}>结束时间</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[80px]"}>发布</TableHead>
<TableHead className={"w-[150px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(announcementList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell className={"max-w-[200px] truncate"}>{row.title}</TableCell>
<TableCell ><Badge variant={getTypeVariant(row.type)}>{getTypeLabel(row.type)}</Badge></TableCell>
<TableCell ><Badge variant={getPriorityVariant(row.priority)}>{getPriorityLabel(row.priority)}</Badge></TableCell>
<TableCell >{formatDate(row.startDate)}</TableCell>
<TableCell >{formatDate(row.endDate)}</TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell ><Switch checked={row.isActive} onCheckedChange={(e) => { handleToggleStatus(row) }} /></TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"ghost"} size={"icon"} onClick={(e) => { handleView(row) }}><Eye className={"h-4 w-4"} /></Button>
<Button variant={"ghost"} size={"icon"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4"} /></Button>
<Button className={"text-red-600"} variant={"ghost"} size={"icon"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4"} /></Button></div></TableCell></TableRow>))}
{announcementList.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table>)}
null
{pagination.total > 0 ? (<div className={"flex items-center justify-between p-4 border-t"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchAnnouncements() }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>{pagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { pagination.page++; fetchAnnouncements() }}> 下一页 </Button></div></div>) : null}</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>公告标题</Label>
<Input className={"col-span-3"} value={announcementForm.title ?? ''} onChange={(e) => { announcementForm.title = e.target?.value ?? e }} placeholder={"请输入公告标题"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>公告类型</Label>
<Select value={announcementForm.type} onValueChange={(v) => { announcementForm.type = v }}><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(typeOptions.filter(o => o.value))?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>优先级</Label>
<Select value={announcementForm.priority} onValueChange={(v) => { announcementForm.priority = v }}><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择优先级"} /></SelectTrigger>
<SelectContent >{(priorityOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>公告内容</Label>
<textarea className={"col-span-3 flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={announcementForm.content ?? ''} onChange={(e) => { announcementForm.content = e.target.value }} placeholder={"请输入公告内容"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>开始时间</Label>
<Input className={"col-span-3"} value={announcementForm.startDate ?? ''} onChange={(e) => { announcementForm.startDate = e.target?.value ?? e }} type={"datetime-local"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>结束时间</Label>
<Input className={"col-span-3"} value={announcementForm.endDate ?? ''} onChange={(e) => { announcementForm.endDate = e.target?.value ?? e }} type={"datetime-local"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>立即发布</Label>
<div className={"col-span-3 flex items-center gap-2"}><Switch modelValue={announcementForm.isActive} onUpdate={(v) => { announcementForm.isActive = v }} />
<span className={"text-sm text-muted-foreground"}>{announcementForm.isActive ? '已发布' : '保存为草稿'}</span></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
