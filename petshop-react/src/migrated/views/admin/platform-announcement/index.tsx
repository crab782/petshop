// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/platform-announcement/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getPlatformAnnouncements,
  addPlatformAnnouncement,
  updatePlatformAnnouncement,
  deletePlatformAnnouncement,
  togglePlatformAnnouncementTop,
  publishPlatformAnnouncement,
  archivePlatformAnnouncement
} from '@/api/admin/platformInfo'
import type { PlatformAnnouncement } from '@/api/admin/platformInfo'
import { Plus, Edit, Trash2, Search, RefreshCw, ArrowUp, ArrowDown } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const announcementList = ref<PlatformAnnouncement[]>([])
const searchQuery = ref('')
const typeFilter = ref('')
const statusFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<PlatformAnnouncement[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加公告')
const isEdit = ref(false)
const currentId = ref<number | null>(null)
const formData = ref({
  title: '',
  content: '',
  type: 'notice' as 'system' | 'activity' | 'notice' | 'update',
  status: 'draft' as 'published' | 'draft' | 'archived',
  isTop: false
})

const typeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  system: { label: '系统公告', variant: 'destructive' },
  activity: { label: '活动公告', variant: 'default' },
  notice: { label: '普通通知', variant: 'outline' },
  update: { label: '更新公告', variant: 'outline' }
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  published: { label: '已发布', variant: 'default' },
  draft: { label: '草稿', variant: 'outline' },
  archived: { label: '已归档', variant: 'secondary' }
}

const filteredAnnouncements = computed(() => {
  let result = announcementList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.title.toLowerCase().includes(query)
    )
  }

  if (typeFilter.value) {
    result = result.filter(item => item.type === typeFilter.value)
  }

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  return result
})

const paginatedAnnouncements = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredAnnouncements.value.length
  return filteredAnnouncements.value.slice(start, end)
})

const loadAnnouncements = async () => {
  loading.value = true
  try {
    const data = await getPlatformAnnouncements()
    announcementList.value = data
    pagination.value.total = filteredAnnouncements.value.length
    pagination.value.current = 1
  } catch (error) {
    toast.error('加载公告列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.total = filteredAnnouncements.value.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  typeFilter.value = ''
  statusFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (row: PlatformAnnouncement, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleAdd = () => {
  dialogTitle.value = '添加公告'
  isEdit.value = false
  currentId.value = null
  formData.value = {
    title: '',
    content: '',
    type: 'notice',
    status: 'draft',
    isTop: false
  }
  dialogVisible.value = true
}

const handleEdit = (row: PlatformAnnouncement) => {
  dialogTitle.value = '编辑公告'
  isEdit.value = true
  currentId.value = row.id
  formData.value = {
    title: row.title,
    content: row.content,
    type: row.type,
    status: row.status,
    isTop: row.isTop
  }
  dialogVisible.value = true
}

const handleDelete = async (row: PlatformAnnouncement) => {
  try {
    if (confirm(`确定要删除公告 "${row.title}" 吗？`)) {
      await deletePlatformAnnouncement(row.id)
      toast.success('删除成功')
      loadAnnouncements()
    }
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleTop = async (row: PlatformAnnouncement) => {
  try {
    await togglePlatformAnnouncementTop(row.id)
    row.isTop = !row.isTop
    toast.success(row.isTop ? '置顶成功' : '取消置顶成功')
  } catch (error) {
    toast.error('操作失败')
  }
}

const handlePublish = async (row: PlatformAnnouncement) => {
  try {
    if (confirm(`确定要发布公告 "${row.title}" 吗？`)) {
      await publishPlatformAnnouncement(row.id)
      row.status = 'published'
      row.publishTime = new Date().toISOString()
      toast.success('发布成功')
    }
  } catch (error) {
    toast.error('发布失败')
  }
}

const handleArchive = async (row: PlatformAnnouncement) => {
  try {
    if (confirm(`确定要归档公告 "${row.title}" 吗？`)) {
      await archivePlatformAnnouncement(row.id)
      row.status = 'archived'
      toast.success('归档成功')
    }
  } catch (error) {
    toast.error('归档失败')
  }
}

const handleSave = async () => {
  if (!formData.value.title.trim()) {
    toast.warning('请输入公告标题')
    return
  }
  if (!formData.value.content.trim()) {
    toast.warning('请输入公告内容')
    return
  }

  try {
    if (isEdit.value && currentId.value !== null) {
      await updatePlatformAnnouncement(currentId.value, formData.value)
      toast.success('更新成功')
    } else {
      await addPlatformAnnouncement(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadAnnouncements()
  } catch (error) {
    toast.error('保存失败')
  }
}

const getContentSummary = (content: string, maxLength = 50) => {
  const text = content.replace(/<[^>]*>/g, '')
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

onMounted(() => {
  loadAnnouncements()
})

    return { __jsx: () => (
<div className={"vs-ar0lo p-6 space-y-6"}><nav className={"flex text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground font-medium"}>公告管理</span></nav>
<Card ><CardHeader ><CardTitle >筛选搜索</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"relative w-[200px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入公告标题"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Select value={typeFilter.value} onValueChange={(v) => { typeFilter.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"system"}>系统公告</SelectItem>
<SelectItem value={"activity"}>活动公告</SelectItem>
<SelectItem value={"notice"}>普通通知</SelectItem>
<SelectItem value={"update"}>更新公告</SelectItem></SelectContent></Select>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"published"}>已发布</SelectItem>
<SelectItem value={"draft"}>草稿</SelectItem>
<SelectItem value={"archived"}>已归档</SelectItem></SelectContent></Select>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"mr-2 h-4 w-4"} />
搜索</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-2 h-4 w-4"} />
重置</Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex gap-2"}><Button onClick={handleAdd}><Plus className={"mr-2 h-4 w-4"} />
添加公告</Button></div>
{selectedRows.value?.length > 0 ? (<span className={"text-sm text-blue-600"}>已选择 
{selectedRows.value?.length}
 项</span>) : null}</div></CardHeader>
<CardContent ><div className={"rounded-md border"}>{!loading.value ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-[55px]"} />
<TableHead className={"w-[100px]"}>公告 ID</TableHead>
<TableHead >标题</TableHead>
<TableHead >内容摘要</TableHead>
<TableHead className={"w-[100px]"}>类型</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[80px]"}>置顶</TableHead>
<TableHead className={"w-[180px]"}>发布时间</TableHead>
<TableHead className={"w-[320px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedAnnouncements.value)?.map((row) => (<TableRow key={row.id}><TableCell ><Checkbox checked={selectedRows.value?.some(r => r.id === row.id)} onCheckedChange={(checked) => { handleSelectionChange(row, checked) }} /></TableCell>
<TableCell >{row.id}</TableCell>
<TableCell >{row.title}</TableCell>
<TableCell className={"max-w-[250px] truncate"}>{getContentSummary(row.content)}</TableCell>
<TableCell ><Badge variant={typeMap[row.type]?.variant || 'outline'}>{typeMap[row.type]?.label || row.type}</Badge></TableCell>
<TableCell ><Badge variant={statusMap[row.status]?.variant || 'outline'}>{statusMap[row.status]?.label || row.status}</Badge></TableCell>
<TableCell ><button className={"cursor-pointer"} onClick={(e) => { handleToggleTop(row) }}>{row.isTop ? (<ArrowUp className={"h-5 w-5 text-red-500"} />) : (<ArrowDown className={"h-5 w-5 text-gray-300"} />)}
null</button></TableCell>
<TableCell >{row.publishTime}</TableCell>
<TableCell ><div className={"flex gap-2"}>{row.status === 'draft' ? (<Button variant={"secondary"} size={"sm"} onClick={(e) => { handlePublish(row) }}>发布</Button>) : ((row.status === 'published' ? (<Button variant={"outline"} size={"sm"} onClick={(e) => { handleArchive(row) }}>归档</Button>) : null))}
{row.status === 'published' ? (<Button variant={"outline"} size={"sm"} onClick={(e) => { handleArchive(row) }}>归档</Button>) : null}
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"mr-1 h-3 w-3"} />
编辑</Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"mr-1 h-3 w-3"} />
删除</Button></div></TableCell></TableRow>))}
{paginatedAnnouncements.value?.length === 0 ? (<TableRow ><TableCell className={"text-center text-muted-foreground"} colSpan={"9"}>暂无数据</TableCell></TableRow>) : null}</TableBody></Table>) : (<div className={"flex items-center justify-center py-8"}><RefreshCw className={"h-8 w-8 animate-spin text-muted-foreground"} /></div>)}
null</div>
<div className={"flex items-center justify-end mt-4 gap-2"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.value?.total}
 条</span>
<Select modelValue={pagination.value?.pageSize.toString()} onValueChange={(v) => { handlePageSizeChange(parseInt(v)) }}><SelectTrigger className={"w-[80px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}>上一页</Button>
<span className={"text-sm"}>第 
{pagination.value?.current}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}>下一页</Button></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >标题</Label>
<Input value={formData.value?.title ?? ''} onChange={(e) => { formData.value.title = e.target?.value ?? e }} placeholder={"请输入公告标题"} maxLength={"100"} /></div>
<div className={"space-y-2"}><Label >类型</Label>
<Select value={formData.value?.type} onValueChange={(v) => { formData.value.type = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"system"}>系统公告</SelectItem>
<SelectItem value={"activity"}>活动公告</SelectItem>
<SelectItem value={"notice"}>普通通知</SelectItem>
<SelectItem value={"update"}>更新公告</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={formData.value?.status} onValueChange={(v) => { formData.value.status = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"draft"}>草稿</SelectItem>
<SelectItem value={"published"}>已发布</SelectItem>
<SelectItem value={"archived"}>已归档</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Switch modelValue={formData.value?.isTop} onUpdate={(v) => { formData.value.isTop = v }} />
<Label >置顶</Label></div>
<div className={"space-y-2"}><Label >内容</Label>
<Input value={formData.value?.content ?? ''} onChange={(e) => { formData.value.content = e.target?.value ?? e }} type={"textarea"} placeholder={"请输入公告内容（支持 HTML 格式）"} maxLength={"5000"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSave}>保存</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
