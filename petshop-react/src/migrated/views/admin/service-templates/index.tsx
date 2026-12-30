// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-templates/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Upload, Download, Trash2, Eye, Edit, Copy, Check, X } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  getServiceTemplates,
  deleteServiceTemplate,
  toggleServiceTemplate,
  copyServiceTemplate
} from '@/api/serviceTemplate'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface ServiceTemplate {
  id: number | string
  name: string
  description: string
  category: string
  serviceItemCount: number
  usageCount: number
  status: 'enabled' | 'disabled'
  createdAt: string
}

interface SearchForm {
  keyword: string
  category: string
  status: string
}

interface Pagination {
  page: number
  pageSize: number
  total: number
}

const loading = ref(false)
const templateList = ref<ServiceTemplate[]>([])
const selectedTemplates = ref<Set<number | string>>(new Set())
const allSelected = ref(false)

const searchForm = reactive<SearchForm>({
  keyword: '',
  category: '',
  status: ''
})

const pagination = reactive<Pagination>({
  page: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const dialogTitle = ref('')
const dialogContent = ref('')

const categoryMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' }> = {
  grooming: { label: '宠物美容', variant: 'default' },
  medical: { label: '宠物医疗', variant: 'destructive' },
  training: { label: '宠物训练', variant: 'warning' },
  boarding: { label: '宠物寄养', variant: 'secondary' },
  photography: { label: '宠物摄影', variant: 'success' },
  other: { label: '其他', variant: 'outline' }
}

const getCategoryLabel = (category: string): string => {
  return categoryMap[category]?.label || category
}

const getCategoryVariant = (category: string): 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' => {
  return categoryMap[category]?.variant || 'outline'
}

const formatDate = (dateString: string): string => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const fetchTemplates = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await getServiceTemplates(params)
    templateList.value = res.data?.list || []
    pagination.total = res.data?.total || 0
  } catch (error) {
    toast.error('获取模板列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchTemplates()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.category = ''
  searchForm.status = ''
  pagination.page = 1
  fetchTemplates()
}

const handleCreate = () => {
  window.location.href = '/admin/service-templates/edit'
}

const handleEdit = (row: ServiceTemplate) => {
  window.location.href = `/admin/service-templates/edit?id=${row.id}`
}

const handleViewDetail = (row: ServiceTemplate) => {
  window.location.href = `/admin/service-templates/detail?id=${row.id}`
}

const handleCopy = async (row: ServiceTemplate) => {
  try {
    await copyServiceTemplate(row.id)
    toast.success('复制成功')
    fetchTemplates()
  } catch (error) {
    toast.error('复制失败')
  }
}

const handleToggleStatus = async (row: ServiceTemplate) => {
  const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'
  
  if (!confirm(`确定要${action}该模板吗？`)) return
  
  try {
    await toggleServiceTemplate(row.id, { status: newStatus })
    toast.success(`${action}成功`)
    fetchTemplates()
  } catch (error: any) {
    toast.error(`${action}失败`)
  }
}

const handleDelete = async (row: ServiceTemplate) => {
  if (!confirm('确定要删除该模板吗？此操作不可恢复！')) return
  
  try {
    await deleteServiceTemplate(row.id)
    toast.success('删除成功')
    fetchTemplates()
  } catch (error: any) {
    toast.error('删除失败')
  }
}

const handleSelectAll = (checked: boolean) => {
  allSelected.value = checked
  if (checked) {
    templateList.value.forEach(t => selectedTemplates.value.add(t.id))
  } else {
    selectedTemplates.value.clear()
  }
}

const handleSelectRow = (id: number | string, checked: boolean) => {
  if (checked) {
    selectedTemplates.value.add(id)
  } else {
    selectedTemplates.value.delete(id)
  }
  allSelected.value = selectedTemplates.value.size === templateList.value.length && templateList.value.length > 0
}

const handleBatchDelete = async () => {
  if (selectedTemplates.value.size === 0) {
    toast.warning('请选择要删除的模板')
    return
  }

  if (!confirm(`确定要删除选中的 ${selectedTemplates.value.size} 个模板吗？`)) return
  
  try {
    const deletePromises = Array.from(selectedTemplates.value).map(id => 
      deleteServiceTemplate(id)
    )
    
    await Promise.all(deletePromises)
    toast.success('批量删除成功')
    selectedTemplates.value.clear()
    fetchTemplates()
  } catch (error: any) {
    toast.error('批量删除失败')
  }
}

const handleBatchImport = () => {
  dialogTitle.value = '批量导入'
  dialogContent.value = '批量导入功能开发中...'
  dialogVisible.value = true
}

const handleBatchExport = () => {
  dialogTitle.value = '批量导出'
  dialogContent.value = '批量导出功能开发中...'
  dialogVisible.value = true
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchTemplates()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchTemplates()
}

onMounted(() => {
  fetchTemplates()
})

    return { __jsx: () => (
<div className={"vs-hda4uk p-6"}><Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>搜索模板</label>
<Input className={"w-64"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"搜索模板名称或描述"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>类目</label>
<Select value={searchForm.category} onValueChange={(v) => { searchForm.category = v }}><SelectTrigger className={"w-40"}><SelectValue placeholder={"选择类目"} /></SelectTrigger>
<SelectContent ><SelectItem value={"grooming"}>宠物美容</SelectItem>
<SelectItem value={"medical"}>宠物医疗</SelectItem>
<SelectItem value={"training"}>宠物训练</SelectItem>
<SelectItem value={"boarding"}>宠物寄养</SelectItem>
<SelectItem value={"photography"}>宠物摄影</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"enabled"}>启用</SelectItem>
<SelectItem value={"disabled"}>禁用</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
{selectedTemplates.value?.size > 0 ? (<Card className={"mb-4"}><CardContent className={"pt-4 pb-4"}><div className={"flex items-center gap-3"}><span className={"text-sm text-muted-foreground"}>已选择 
{selectedTemplates.value?.size}
 项</span>
<Button variant={"destructive"} size={"sm"} onClick={handleBatchDelete}><Trash2 className={"h-3 w-3 mr-1"} />
 批量删除 </Button></div></CardContent></Card>) : null}
<Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-4"}><div className={"flex gap-2"}><Button onClick={handleCreate}><Plus className={"h-4 w-4 mr-2"} />
 新建模板 </Button>
<Button variant={"outline"} onClick={handleBatchImport}><Upload className={"h-4 w-4 mr-2"} />
 批量导入 </Button>
<Button variant={"outline"} onClick={handleBatchExport}><Download className={"h-4 w-4 mr-2"} />
 批量导出 </Button></div></div>
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left w-12"}><input className={"rounded"} type={"checkbox"} checked={allSelected.value} onChange={(e) => { handleSelectAll((e.target as HTMLInputElement).checked) }} /></th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>模板名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>描述</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-28"}>类目</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24"}>服务项数量</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24"}>使用次数</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24"}>状态</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-40"}>创建时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-64"}>操作</th></tr></thead>
<tbody >{(templateList.value)?.map((row) => (<tr className={"border-b last:border-0 hover:bg-muted/50"} key={row.id}><td className={"py-3 px-4"}><input className={"rounded"} type={"checkbox"} checked={selectedTemplates.value?.has(row.id)} onChange={(e) => { handleSelectRow(row.id, (e.target as HTMLInputElement).checked) }} /></td>
<td className={"py-3 px-4 text-sm font-medium"}>{row.name}</td>
<td className={"py-3 px-4 text-sm text-muted-foreground"}>{row.description || '-'}</td>
<td className={"py-3 px-4"}><Badge variant={getCategoryVariant(row.category)}>{getCategoryLabel(row.category)}</Badge></td>
<td className={"py-3 px-4 text-sm text-center"}>{row.serviceItemCount}</td>
<td className={"py-3 px-4 text-sm text-center"}>{row.usageCount}</td>
<td className={"py-3 px-4 text-center"}><Badge variant={row.status === 'enabled' ? 'success' : 'secondary'}>{row.status === 'enabled' ? '启用' : '禁用'}</Badge></td>
<td className={"py-3 px-4 text-sm text-center"}>{formatDate(row.createdAt)}</td>
<td className={"py-3 px-4"}><div className={"flex gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"h-3 w-3 mr-1"} />
 详情 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3 w-3 mr-1"} />
 编辑 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleCopy(row) }}><Copy className={"h-3 w-3 mr-1"} />
 复制 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }}>{row.status === 'enabled' ? '禁用' : '启用'}</Button>
<Button className={"text-destructive hover:text-destructive"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-3 w-3 mr-1"} />
 删除 </Button></div></td></tr>))}
{templateList.value?.length === 0 ? (<tr ><td className={"py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : null}</tbody></table></div>)}
null
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-2 items-center"}><Select modelValue={pagination.pageSize} onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-muted-foreground"}>条/页</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}> 上一页 </Button>
<span className={"px-3 py-1 text-sm text-muted-foreground"}>{pagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { handlePageChange(pagination.page + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"py-4"}><p className={"text-muted-foreground"}>{dialogContent.value}</p></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={(e) => { dialogVisible.value = false }}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
