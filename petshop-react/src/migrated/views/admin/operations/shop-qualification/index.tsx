// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/operations/shop-qualification/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye, Download, AlertTriangle } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  getShopQualifications,
  getShopQualification,
  createQualification,
  updateQualification,
  deleteQualification,
  batchDeleteQualifications,
  getExpiredQualifications,
  updateQualificationStatus,
  type ShopQualification
} from '@/api/platform-operations'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ShopQualification'
})

const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const qualificationTypeFilter = ref('')
const showExpiredOnly = ref(false)
const qualifications = ref<ShopQualification[]>([])
const filteredQualifications = ref<ShopQualification[]>([])
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const editMode = ref(false)
const showDeleteConfirm = ref(false)
const showBatchDeleteConfirm = ref(false)
const selectedQualification = ref<ShopQualification | null>(null)
const selectedIds = ref<number[]>([])
const imagePreviewUrl = ref('')
const imagePreviewVisible = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const form = ref({
  shopId: 0,
  shopName: '',
  merchantId: 0,
  merchantName: '',
  qualificationType: '',
  qualificationName: '',
  certificateNumber: '',
  images: [] as string[],
  validFrom: '',
  validTo: ''
})

const formErrors = ref<Record<string, string>>({})

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'destructive' | 'secondary' | 'warning' | 'outline' }> = {
  pending: { label: '待审核', variant: 'warning' },
  approved: { label: '已通过', variant: 'success' },
  rejected: { label: '已拒绝', variant: 'destructive' },
  expired: { label: '已过期', variant: 'secondary' }
}

const qualificationTypeOptions = [
  { value: 'business_license', label: '营业执照' },
  { value: 'food_license', label: '食品经营许可证' },
  { value: 'animal_license', label: '动物防疫合格证' },
  { value: 'fire_safety', label: '消防安全合格证' },
  { value: 'environmental', label: '环保许可证' },
  { value: 'other', label: '其他' }
]

const paginatedList = ref<ShopQualification[]>([])

const fetchQualifications = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      size: pagination.value.pageSize
    }
    if (statusFilter.value) params.status = statusFilter.value
    if (qualificationTypeFilter.value) params.qualificationType = qualificationTypeFilter.value

    let data: ShopQualification[]
    if (showExpiredOnly.value) {
      data = await getExpiredQualifications()
    } else {
      data = await getShopQualifications(params)
    }
    
    qualifications.value = data
    pagination.value.total = data.length
    handleSearch()
  } catch (error) {
    toast.error('获取资质列表失败')
    console.error('Error fetching qualifications:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = qualifications.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(q =>
      q.shopName.toLowerCase().includes(keyword) ||
      q.qualificationName.toLowerCase().includes(keyword) ||
      q.certificateNumber.toLowerCase().includes(keyword) ||
      q.merchantName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value && !showExpiredOnly.value) {
    result = result.filter(q => q.status === statusFilter.value)
  }
  if (qualificationTypeFilter.value) {
    result = result.filter(q => q.qualificationType === qualificationTypeFilter.value)
  }
  filteredQualifications.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
  updatePaginatedList()
}

const updatePaginatedList = () => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  paginatedList.value = filteredQualifications.value.slice(start, end)
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  qualificationTypeFilter.value = ''
  showExpiredOnly.value = false
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  updatePaginatedList()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  updatePaginatedList()
}

const handleSelectionChange = (id: number, checked: boolean) => {
  if (checked) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  } else {
    selectedIds.value = selectedIds.value.filter(i => i !== id)
  }
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedIds.value = paginatedList.value.map(item => item.id)
  } else {
    selectedIds.value = []
  }
}

const isRowSelected = (id: number) => {
  return selectedIds.value.includes(id)
}

const isAllSelected = computed(() => {
  return paginatedList.value.length > 0 && paginatedList.value.every(item => selectedIds.value.includes(item.id))
})

const handleViewDetail = async (row: ShopQualification) => {
  try {
    const data = await getShopQualification(row.id)
    selectedQualification.value = data
    detailDialogVisible.value = true
  } catch (error) {
    toast.error('获取资质详情失败')
  }
}

const handleAdd = () => {
  editMode.value = false
  form.value = {
    shopId: 0,
    shopName: '',
    merchantId: 0,
    merchantName: '',
    qualificationType: '',
    qualificationName: '',
    certificateNumber: '',
    images: [],
    validFrom: '',
    validTo: ''
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: ShopQualification) => {
  editMode.value = true
  form.value = {
    shopId: row.shopId,
    shopName: row.shopName,
    merchantId: row.merchantId,
    merchantName: row.merchantName,
    qualificationType: row.qualificationType,
    qualificationName: row.qualificationName,
    certificateNumber: row.certificateNumber,
    images: [...row.images],
    validFrom: row.validFrom.split('T')[0],
    validTo: row.validTo.split('T')[0]
  }
  selectedQualification.value = row
  formErrors.value = {}
  dialogVisible.value = true
}

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!form.value.shopName) {
    formErrors.value.shopName = '请输入店铺名称'
  }
  if (!form.value.qualificationType) {
    formErrors.value.qualificationType = '请选择资质类型'
  }
  if (!form.value.qualificationName) {
    formErrors.value.qualificationName = '请输入资质名称'
  }
  if (!form.value.certificateNumber) {
    formErrors.value.certificateNumber = '请输入证书编号'
  }
  if (!form.value.validFrom) {
    formErrors.value.validFrom = '请选择有效期开始日期'
  }
  if (!form.value.validTo) {
    formErrors.value.validTo = '请选择有效期结束日期'
  }
  
  return Object.keys(formErrors.value).length === 0
}

const handleDelete = async (row: ShopQualification) => {
  selectedQualification.value = row
  showDeleteConfirm.value = true
}

const confirmDelete = async () => {
  if (!selectedQualification.value) return
  try {
    await deleteQualification(selectedQualification.value.id)
    toast.success('删除成功')
    showDeleteConfirm.value = false
    selectedQualification.value = null
    fetchQualifications()
  } catch (err: unknown) {
    toast.error('操作失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要删除的资质')
    return
  }
  showBatchDeleteConfirm.value = true
}

const confirmBatchDelete = async () => {
  try {
    await batchDeleteQualifications(selectedIds.value)
    toast.success('批量删除成功')
    selectedIds.value = []
    showBatchDeleteConfirm.value = false
    fetchQualifications()
  } catch (err: unknown) {
    toast.error('操作失败')
  }
}

const handleSubmit = async () => {
  if (!validateForm()) return
  
  try {
    const data = {
      ...form.value,
      validFrom: new Date(form.value.validFrom).toISOString(),
      validTo: new Date(form.value.validTo).toISOString()
    }

    if (editMode.value && selectedQualification.value) {
      await updateQualification(selectedQualification.value.id, data)
      toast.success('更新成功')
    } else {
      await createQualification(data)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    fetchQualifications()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error saving qualification:', error)
  }
}

const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    if (e.target?.result) {
      form.value.images.push(e.target.result as string)
    }
  }
  reader.readAsDataURL(file)
  target.value = ''
}

const handleRemoveImage = (index: number) => {
  form.value.images.splice(index, 1)
}

const handlePreviewImage = (url: string) => {
  imagePreviewUrl.value = url
  imagePreviewVisible.value = true
}

const handleUpdateStatus = async (row: ShopQualification, status: string) => {
  try {
    await updateQualificationStatus(row.id, { status })
    toast.success('状态更新成功')
    fetchQualifications()
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleExportExpired = () => {
  toast.info('导出功能开发中')
}

const getQualificationTypeLabel = (type: string) => {
  return qualificationTypeOptions.find(opt => opt.value === type)?.label || type
}

onMounted(() => {
  fetchQualifications()
})

    return { __jsx: () => (
<div className={"vs-ub8tw2 shop-qualification-page p-6 space-y-6"}><nav className={"text-sm text-muted-foreground mb-4"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span className={"mx-2"}>/</span>
<span >店铺运营</span>
<span className={"mx-2"}>/</span>
<span className={"text-foreground"}>店铺资质管理</span></nav>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>关键词搜索</label>
<div className={"relative w-[250px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} placeholder={"请输入店铺名称/资质名称/证书编号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>资质状态</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem>
<SelectItem value={"expired"}>已过期</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>资质类型</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
{(qualificationTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-center space-x-2 pb-2"}><Checkbox id={"show-expired"} />
<label className={"text-sm"} htmlFor={"show-expired"}>仅看过期</label></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><div className={"flex flex-wrap items-center justify-between gap-2"}><CardTitle className={"text-lg"}>店铺资质管理</CardTitle>
<div className={"flex flex-wrap gap-2"}><Button size={"sm"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 添加资质 </Button>
<Button variant={"destructive"} size={"sm"} disabled={selectedIds.value?.length === 0} onClick={handleBatchDelete}><Trash2 className={"h-4 w-4 mr-2"} />
 批量删除 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { showExpiredOnly.value = true; fetchQualifications() }}><AlertTriangle className={"h-4 w-4 mr-2"} />
 查看过期资质 </Button>
<Button variant={"outline"} size={"sm"} onClick={handleExportExpired}><Download className={"h-4 w-4 mr-2"} />
 导出记录 </Button></div></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>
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
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{editMode.value && selectedQualification.value ? '编辑资质' : '添加资质'}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>店铺名称</label>
<Input placeholder={"请输入店铺名称"} className={cn("", formErrors.value?.shopName ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.shopName}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>商家名称</label>
<Input placeholder={"请输入商家名称"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>资质类型</label>
<Select ><SelectTrigger className={cn("", formErrors.value?.qualificationType ? 'border-red-500' : '')}><SelectValue placeholder={"请选择资质类型"} /></SelectTrigger>
<SelectContent >{(qualificationTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select>
<p className={"text-xs text-red-500"}>{formErrors.value?.qualificationType}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>资质名称</label>
<Input placeholder={"请输入资质名称"} className={cn("", formErrors.value?.qualificationName ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.qualificationName}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>证书编号</label>
<Input placeholder={"请输入证书编号"} className={cn("", formErrors.value?.certificateNumber ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.certificateNumber}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>有效期开始</label>
<Input type={"date"} className={cn("", formErrors.value?.validFrom ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.validFrom}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>有效期结束</label>
<Input type={"date"} className={cn("", formErrors.value?.validTo ? 'border-red-500' : '')} />
<p className={"text-xs text-red-500"}>{formErrors.value?.validTo}</p></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>资质图片</label>
<div className={"flex flex-wrap gap-2"}>{(form.value?.images)?.map((img, index) => (<div className={"relative w-24 h-24 rounded-md overflow-hidden border group cursor-pointer"} key={index} onClick={(e) => { handlePreviewImage(img) }}><img className={"w-full h-full object-cover"} src={img} />
<button className={"absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"} type={"button"} onClick={(e) => { e.stopPropagation(); handleRemoveImage(index) }}> × </button></div>))}
<label className={"w-24 h-24 rounded-md border-2 border-dashed border-muted-foreground/25 flex items-center justify-center cursor-pointer hover:border-primary transition-colors"}><input className={"hidden"} type={"file"} accept={"image/*"} onChange={handleImageUpload} />
<Plus className={"h-6 w-6 text-muted-foreground"} /></label></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确认</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >资质详情</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2"}><div className={"grid grid-cols-2 gap-4 border rounded-lg p-4"}><div ><span className={"text-sm text-muted-foreground"}>资质 ID：</span>
<span className={"text-sm font-medium"}>{selectedQualification.value?.id}</span></div>
<div ><span className={"text-sm text-muted-foreground"}>店铺名称：</span>
<span className={"text-sm font-medium"}>{selectedQualification.value?.shopName}</span></div>
<div ><span className={"text-sm text-muted-foreground"}>商家名称：</span>
<span className={"text-sm font-medium"}>{selectedQualification.value?.merchantName}</span></div>
<div ><span className={"text-sm text-muted-foreground"}>资质类型：</span>
<span className={"text-sm font-medium"}>{getQualificationTypeLabel(selectedQualification.value?.qualificationType)}</span></div>
<div className={"col-span-2"}><span className={"text-sm text-muted-foreground"}>资质名称：</span>
<span className={"text-sm font-medium"}>{selectedQualification.value?.qualificationName}</span></div>
<div className={"col-span-2"}><span className={"text-sm text-muted-foreground"}>证书编号：</span>
<span className={"text-sm font-medium"}>{selectedQualification.value?.certificateNumber}</span></div>
<div className={"col-span-2"}><span className={"text-sm text-muted-foreground"}>有效期：</span>
<span className={"text-sm font-medium"}>{selectedQualification.value?.validFrom.split('T')[0]}
 至 
{selectedQualification.value?.validTo.split('T')[0]}</span></div>
<div className={"col-span-2"}><span className={"text-sm text-muted-foreground"}>状态：</span>
<Badge variant={statusMap[selectedQualification.value?.status]?.variant || 'outline'}>{statusMap[selectedQualification.value?.status]?.label || selectedQualification.value?.status}</Badge></div>
<div className={"col-span-2"}><span className={"text-sm text-muted-foreground"}>资质图片：</span>
<div className={"flex flex-wrap gap-2 mt-2"}>{(selectedQualification.value?.images)?.map((img, index) => (<div className={"w-24 h-24 rounded-md overflow-hidden border cursor-pointer hover:scale-110 transition-transform"} key={index} onClick={(e) => { handlePreviewImage(img) }}><img className={"w-full h-full object-cover"} src={img} /></div>))}</div></div></div></div>
<DialogFooter ><Button onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >图片预览</DialogTitle></DialogHeader>
<div className={"py-4"}><img className={"w-full h-auto rounded-md"} src={imagePreviewUrl.value} /></div></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >删除确认</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要删除资质 "
{selectedQualification.value?.qualificationName}
" 吗？ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showDeleteConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmDelete}>确认</Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >批量删除</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要删除选中的 
{selectedIds.value?.length}
 个资质吗？ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showBatchDeleteConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmBatchDelete}>确认</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
