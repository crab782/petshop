// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/compliance-policy/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye, FileText, Upload } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import {
  getCompliancePolicies,
  createCompliancePolicy,
  updateCompliancePolicy,
  deleteCompliancePolicy,
  publishPolicy,
  getPolicyConsents,
  type CompliancePolicy,
  type PolicyConsent
} from '@/api/platform-operations'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'CompliancePolicy'
})

const loading = ref(false)
const dialogVisible = ref(false)
const consentDialogVisible = ref(false)
const dialogTitle = ref('添加政策')
const formLoading = ref(false)
const showDeleteConfirm = ref(false)
const showPublishConfirm = ref(false)
const pendingDeleteRow = ref<CompliancePolicy | null>(null)
const pendingPublishRow = ref<CompliancePolicy | null>(null)

const searchForm = ref({
  keyword: '',
  type: '',
  status: ''
})

const policyList = ref<CompliancePolicy[]>([])
const selectedRows = ref<CompliancePolicy[]>([])
const selectedPolicy = ref<CompliancePolicy | null>(null)
const consentRecords = ref<PolicyConsent[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const formData = ref<Partial<CompliancePolicy>>({
  title: '',
  type: '',
  content: '',
  version: '1.0.0',
  status: 'draft',
  effectiveDate: new Date().toISOString().split('T')[0]
})

const formErrors = ref<Record<string, string>>({})

const typeOptions = [
  { label: '隐私政策', value: 'privacy_policy' },
  { label: '用户协议', value: 'user_agreement' },
  { label: '数据保护政策', value: 'data_protection' },
  { label: 'Cookie 政策', value: 'cookie_policy' },
  { label: '服务条款', value: 'terms_of_service' },
  { label: '商家入驻协议', value: 'merchant_agreement' },
  { label: '其他', value: 'other' }
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '已发布', value: 'published' },
  { label: '已归档', value: 'archived' }
]

const filteredList = computed(() => {
  let result = policyList.value
  
  if (searchForm.value.keyword) {
    const keyword = searchForm.value.keyword.toLowerCase()
    result = result.filter(item => 
      item.title.toLowerCase().includes(keyword) ||
      item.type.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.value.type) {
    result = result.filter(item => item.type === searchForm.value.type)
  }
  
  if (searchForm.value.status) {
    result = result.filter(item => item.status === searchForm.value.status)
  }
  
  return result
})

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
})

const loadPolicies = async () => {
  loading.value = true
  try {
    const res = await getCompliancePolicies({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.status || undefined,
      type: searchForm.value.type || undefined
    })
    
    if (res.code === 200 && res.data) {
      policyList.value = Array.isArray(res.data) ? res.data : []
      pagination.value.total = policyList.value.length
    }
  } catch (error) {
    toast.error('加载政策列表失败')
    console.error('Error loading compliance policies:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadPolicies()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    type: '',
    status: ''
  }
  pagination.value.current = 1
  loadPolicies()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleRowSelect = (row: CompliancePolicy, checked: boolean) => {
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
    selectedRows.value = [...paginatedList.value]
  } else {
    selectedRows.value = []
  }
}

const isRowSelected = (row: CompliancePolicy) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const isAllSelected = computed(() => {
  return paginatedList.value.length > 0 && paginatedList.value.every(row => isRowSelected(row))
})

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!formData.value.title) {
    formErrors.value.title = '请输入政策标题'
  } else if (formData.value.title.length > 255) {
    formErrors.value.title = '长度不能超过 255 个字符'
  }
  
  if (!formData.value.type) {
    formErrors.value.type = '请选择政策类型'
  }
  
  if (!formData.value.content) {
    formErrors.value.content = '请输入政策内容'
  }
  
  if (!formData.value.version) {
    formErrors.value.version = '请输入版本号'
  } else if (!/^\d+\.\d+\.\d+$/.test(formData.value.version)) {
    formErrors.value.version = '版本号格式不正确 (例：1.0.0)'
  }
  
  if (!formData.value.effectiveDate) {
    formErrors.value.effectiveDate = '请选择生效日期'
  }
  
  return Object.keys(formErrors.value).length === 0
}

const handleAdd = () => {
  dialogTitle.value = '添加政策'
  formData.value = {
    title: '',
    type: '',
    content: '',
    version: '1.0.0',
    status: 'draft',
    effectiveDate: new Date().toISOString().split('T')[0]
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: CompliancePolicy) => {
  dialogTitle.value = '编辑政策'
  formData.value = { ...row }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!validateForm()) return
  
  formLoading.value = true
  try {
    if (formData.value.id) {
      await updateCompliancePolicy(formData.value.id, formData.value)
      toast.success('更新成功')
    } else {
      await createCompliancePolicy(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadPolicies()
  } catch (error) {
    toast.error(formData.value.id ? '更新失败' : '添加失败')
    console.error('Error saving compliance policy:', error)
  } finally {
    formLoading.value = false
  }
}

const confirmDelete = (row: CompliancePolicy) => {
  pendingDeleteRow.value = row
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!pendingDeleteRow.value) return
  
  try {
    await deleteCompliancePolicy(pendingDeleteRow.value.id)
    toast.success('删除成功')
    showDeleteConfirm.value = false
    pendingDeleteRow.value = null
    loadPolicies()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting compliance policy:', error)
  }
}

const confirmPublish = (row: CompliancePolicy) => {
  pendingPublishRow.value = row
  showPublishConfirm.value = true
}

const handlePublish = async () => {
  if (!pendingPublishRow.value) return
  
  try {
    await publishPolicy(pendingPublishRow.value.id)
    toast.success('发布成功')
    pendingPublishRow.value.status = 'published'
    pendingPublishRow.value.publishedAt = new Date().toISOString()
    showPublishConfirm.value = false
    pendingPublishRow.value = null
  } catch (error) {
    toast.error('发布失败')
    console.error('Error publishing policy:', error)
  }
}

const handleViewConsents = async (row: CompliancePolicy) => {
  selectedPolicy.value = row
  consentDialogVisible.value = true
  
  try {
    const res = await getPolicyConsents(row.id, {
      page: 1,
      size: 50
    })
    
    if (res.code === 200 && res.data) {
      consentRecords.value = Array.isArray(res.data) ? res.data : []
    }
  } catch (error) {
    toast.error('加载同意记录失败')
    console.error('Error loading consent records:', error)
  }
}

const getTypeLabel = (type: string) => {
  return typeOptions.find(opt => opt.value === type)?.label || type
}

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档'
  }
  return statusMap[status] || status
}

const getStatusVariant = (status: string): 'default' | 'success' | 'warning' | 'secondary' => {
  const variantMap: Record<string, 'default' | 'success' | 'warning' | 'secondary'> = {
    draft: 'secondary',
    published: 'success',
    archived: 'warning'
  }
  return variantMap[status] || 'secondary'
}

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  loadPolicies()
})

    return { __jsx: () => (
<div className={"vs-ypcts9 compliance-policy-page p-6 space-y-6"}><nav className={"text-sm text-muted-foreground mb-4"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span className={"mx-2"}>/</span>
<span >合规运营</span>
<span className={"mx-2"}>/</span>
<span className={"text-foreground"}>合规政策</span></nav>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>关键字</label>
<div className={"relative w-[200px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} placeholder={"政策标题或类型"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>政策类型</label>
<Select ><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>合规政策管理</CardTitle>
<Button onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 添加政策 </Button></div></CardHeader>
<CardContent ><div className={"mb-4 pb-4 border-b text-sm text-muted-foreground"}> 已选择 
{selectedRows.value?.length}
 项 </div>
<div className={"flex justify-center py-8"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>
null
<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10 / 页</SelectItem>
<SelectItem value={"20"}>20 / 页</SelectItem>
<SelectItem value={"50"}>50 / 页</SelectItem>
<SelectItem value={"100"}>100 / 页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog ><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>政策标题</label>
<Input placeholder={"请输入政策标题"} maxLength={"255"} className={cn("", formErrors.value?.title ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.title}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>政策类型</label>
<Select ><SelectTrigger className={cn("", formErrors.value?.type ? 'border-red-500' : '')}><SelectValue placeholder={"请选择政策类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select>
<p className={"text-xs text-red-500"}>{formErrors.value?.type}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>版本号</label>
<Input placeholder={"请输入版本号 (例：1.0.0)"} maxLength={"50"} className={cn("", formErrors.value?.version ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.version}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>生效日期</label>
<Input type={"date"} className={cn("", formErrors.value?.effectiveDate ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.effectiveDate}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>政策内容</label>
<textarea placeholder={"请输入政策内容（支持 HTML 格式）"} rows={"15"} className={cn("w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", formErrors.value?.content ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.content}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={"draft"} />
<span className={"text-sm"}>草稿</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={"published"} />
<span className={"text-sm"}>已发布</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={"archived"} />
<span className={"text-sm"}>已归档</span></label></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button disabled={formLoading.value} onClick={handleSubmit}>{formLoading.value ? '提交中...' : '确定'}</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[900px]"}><DialogHeader ><DialogTitle >政策同意记录</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4 border rounded-lg p-4"}><div ><span className={"text-sm text-muted-foreground"}>政策标题：</span>
<span className={"text-sm font-medium"}>{selectedPolicy.value?.title}</span></div>
<div ><span className={"text-sm text-muted-foreground"}>政策类型：</span>
<span className={"text-sm font-medium"}>{getTypeLabel(selectedPolicy.value?.type)}</span></div>
<div ><span className={"text-sm text-muted-foreground"}>版本号：</span>
<span className={"text-sm font-medium"}>{selectedPolicy.value?.version}</span></div>
<div ><span className={"text-sm text-muted-foreground"}>生效日期：</span>
<span className={"text-sm font-medium"}>{selectedPolicy.value?.effectiveDate}</span></div></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left"}>用户 ID</th>
<th className={"p-3 text-left"}>政策版本</th>
<th className={"p-3 text-left"}>同意</th>
<th className={"p-3 text-left"}>IP 地址</th>
<th className={"p-3 text-left"}>同意时间</th></tr></thead>
<tbody >{(consentRecords.value)?.map((record) => (<tr className={"border-b"} key={record.id}><td className={"p-3 text-sm"}>{record.userId}</td>
<td className={"p-3 text-sm"}>{record.policyVersion}</td>
<td className={"p-3"}><Badge variant={record.agreed ? 'success' : 'destructive'}>{record.agreed ? '是' : '否'}</Badge></td>
<td className={"p-3 text-sm"}>{record.ip}</td>
<td className={"p-3 text-sm"}>{record.createdAt}</td></tr>))}
<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"5"}> 暂无记录 </td></tr></tbody></table></div></div>
<DialogFooter ><Button onClick={(e) => { consentDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >删除确认</DialogTitle>
<DialogDescription > 确定要删除政策 "
{pendingDeleteRow.value?.title}
" 吗？此操作不可恢复！ </DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showDeleteConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleDelete}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >发布确认</DialogTitle>
<DialogDescription > 确定要发布政策 "
{pendingPublishRow.value?.title}
" 吗？发布后将无法直接修改。 </DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showPublishConfirm.value = false }}>取消</Button>
<Button onClick={handlePublish}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
