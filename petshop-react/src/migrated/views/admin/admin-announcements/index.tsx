// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-announcements/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getAnnouncements,
  addAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  publishAnnouncement,
  unpublishAnnouncement
} from '@/api/announcement'
import type { Announcement } from '@/api/announcement'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'AnnouncementManagement'
})

const loading = ref(false)
const announcementList = ref<Announcement[]>([])
const searchQuery = ref('')
const statusFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<Announcement[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加公告')
const isEdit = ref(false)
const currentId = ref<number | null>(null)
const formData = ref({
  title: '',
  content: ''
})
const formErrors = ref<Record<string, string>>({})

const statusMap: Record<string, { label: string; variant: 'success' | 'secondary' | 'default' | 'destructive' | 'warning' | 'outline' }> = {
  published: { label: '已发布', variant: 'success' },
  draft: { label: '草稿', variant: 'secondary' }
}

const filteredAnnouncements = computed(() => {
  let result = announcementList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.title.toLowerCase().includes(query)
    )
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
    const data = await getAnnouncements()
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
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (row: Announcement, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedRows.value = [...paginatedAnnouncements.value]
  } else {
    selectedRows.value = []
  }
}

const isRowSelected = (row: Announcement) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const isAllSelected = computed(() => {
  return paginatedAnnouncements.value.length > 0 && paginatedAnnouncements.value.every(row => isRowSelected(row))
})

const handleAdd = () => {
  dialogTitle.value = '添加公告'
  isEdit.value = false
  currentId.value = null
  formData.value = { title: '', content: '' }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: Announcement) => {
  dialogTitle.value = '编辑公告'
  isEdit.value = true
  currentId.value = row.id
  formData.value = { title: row.title, content: row.content }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleDelete = async (row: Announcement) => {
  try {
    await deleteAnnouncement(row.id)
    toast.success('删除成功')
    loadAnnouncements()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handlePublish = async (row: Announcement) => {
  try {
    await publishAnnouncement(row.id)
    toast.success('发布成功')
    loadAnnouncements()
  } catch (error) {
    toast.error('发布失败')
  }
}

const handleUnpublish = async (row: Announcement) => {
  try {
    await unpublishAnnouncement(row.id)
    toast.success('下架成功')
    loadAnnouncements()
  } catch (error) {
    toast.error('下架失败')
  }
}

const handleBatchPublish = async () => {
  const drafts = selectedRows.value.filter(row => row.status === 'draft')
  if (drafts.length === 0) {
    toast.info('所选公告都已发布')
    return
  }

  try {
    for (const row of drafts) {
      await publishAnnouncement(row.id)
    }
    toast.success(`成功发布 ${drafts.length} 篇公告`)
    selectedRows.value = []
    loadAnnouncements()
  } catch (error) {
    toast.error('批量发布失败')
  }
}

const handleBatchUnpublish = async () => {
  const published = selectedRows.value.filter(row => row.status === 'published')
  if (published.length === 0) {
    toast.info('所选公告都已下架')
    return
  }

  try {
    for (const row of published) {
      await unpublishAnnouncement(row.id)
    }
    toast.success(`成功下架 ${published.length} 篇公告`)
    selectedRows.value = []
    loadAnnouncements()
  } catch (error) {
    toast.error('批量下架失败')
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  if (!formData.value.title.trim()) {
    formErrors.value.title = '请输入公告标题'
  }
  if (!formData.value.content.trim()) {
    formErrors.value.content = '请输入公告内容'
  }
  return Object.keys(formErrors.value).length === 0
}

const handleSave = async () => {
  if (!validateForm()) return

  try {
    if (isEdit.value && currentId.value !== null) {
      await updateAnnouncement(currentId.value, formData.value)
      toast.success('更新成功')
    } else {
      await addAnnouncement(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadAnnouncements()
  } catch (error) {
    toast.error('保存失败')
  }
}

const getContentSummary = (content: string, maxLength = 50) => {
  if (content.length <= maxLength) return content
  return content.substring(0, maxLength) + '...'
}

onMounted(() => {
  loadAnnouncements()
})

    return { __jsx: () => (
<div className={"vs-a844v5 announcement-management p-6 space-y-6"}><nav className={"text-sm text-muted-foreground mb-4"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground"}>公告管理</span></nav>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>关键词搜索</label>
<div className={"relative w-[200px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入公告标题"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态筛选</label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部状态</SelectItem>
<SelectItem value={"published"}>已发布</SelectItem>
<SelectItem value={"draft"}>草稿</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
{selectedRows.value?.length > 0 ? (<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><span className={"text-sm text-muted-foreground"}>已选择 
{selectedRows.value?.length}
 项</span>
<Button size={"sm"} onClick={handleBatchPublish}>批量发布</Button>
<Button variant={"outline"} size={"sm"} onClick={handleBatchUnpublish}>批量下架</Button></div></CardContent></Card>) : null}
<Card ><CardHeader className={"pb-3"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>公告列表</CardTitle>
<Button size={"sm"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 添加公告 </Button></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left w-12"}><Checkbox checked={isAllSelected.value} onCheckedChange={handleSelectAll} /></th>
<th className={"p-3 text-left w-24"}>公告 ID</th>
<th className={"p-3 text-left"}>标题</th>
<th className={"p-3 text-left"}>内容摘要</th>
<th className={"p-3 text-left w-24"}>状态</th>
<th className={"p-3 text-left w-48"}>发布时间</th>
<th className={"p-3 text-left w-80"}>操作</th></tr></thead>
<tbody >{(paginatedAnnouncements.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"p-3"}><Checkbox checked={isRowSelected(row)} onCheckedChange={(checked) => { handleSelectionChange(row, checked) }} /></td>
<td className={"p-3 text-sm"}>{row.id}</td>
<td className={"p-3 text-sm font-medium"}>{row.title}</td>
<td className={"p-3 text-sm truncate max-w-[250px]"}>{getContentSummary(row.content)}</td>
<td className={"p-3"}><Badge variant={statusMap[row.status]?.variant || 'outline'}>{statusMap[row.status]?.label || row.status}</Badge></td>
<td className={"p-3 text-sm"}>{row.publishTime}</td>
<td className={"p-3"}><div className={"flex gap-2"}>{row.status === 'draft' ? (<Button className={"bg-green-600 hover:bg-green-700"} size={"sm"} onClick={(e) => { handlePublish(row) }}> 发布 </Button>) : (<Button variant={"outline"} size={"sm"} onClick={(e) => { handleUnpublish(row) }}> 下架 </Button>)}
null
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3.5 w-3.5 mr-1"} />
 编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-3.5 w-3.5 mr-1"} />
 删除 </Button></div></td></tr>))}
{paginatedAnnouncements.value?.length === 0 ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"7"}>暂无数据</td></tr>) : null}</tbody></table></div>)}
null
{pagination.value?.total > 0 ? (<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}>共 
{pagination.value?.total}
 条记录</div>
<div className={"flex items-center gap-4"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10 / 页</SelectItem>
<SelectItem value={"20"}>20 / 页</SelectItem>
<SelectItem value={"50"}>50 / 页</SelectItem>
<SelectItem value={"100"}>100 / 页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></div>) : null}</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>标题</label>
<Input value={formData.value?.title ?? ''} onChange={(e) => { formData.value.title = e.target?.value ?? e }} placeholder={"请输入公告标题"} maxLength={"100"} className={cn("", formErrors.value?.title ? 'border-red-500' : '')} />
{formErrors.value?.title ? (<p className={"text-xs text-red-500"}>{formErrors.value?.title}</p>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>内容</label>
<textarea value={formData.value?.content ?? ''} onChange={(e) => { formData.value.content = e.target.value }} placeholder={"请输入公告内容"} rows={"6"} maxLength={"2000"} className={cn("w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", formErrors.value?.content ? 'border-red-500' : '')} />
{formErrors.value?.content ? (<p className={"text-xs text-red-500"}>{formErrors.value?.content}</p>) : null}</div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSave}>保存</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
