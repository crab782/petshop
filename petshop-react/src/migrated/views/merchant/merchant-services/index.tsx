// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/merchant-services/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, RotateCcw, Check, X } from '@/migration/compat/icons'
import { toast } from 'sonner'
import {
  getMerchantServices,
  addService,
  updateService,
  deleteService,
  batchUpdateServiceStatus,
  batchDeleteServices,
  type MerchantService
} from '@/api/merchant'
<<<<<<< HEAD
import { usePagination } from '@/migration/compat/hooks'
=======
import { usePagination } from '@/migration/compat/composables'
>>>>>>> 4a06154d0bf7a0ff067065b92a21d15075c74f74

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const serviceList = ref<MerchantService[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加服务')
const selectedServices = ref<MerchantService[]>([])
const serviceForm = ref({
  id: 0,
  name: '',
  description: '',
  price: 0,
  duration: 0,
  category: '',
  image: ''
})

const formErrors = ref<Record<string, string>>({})

const serviceTypes = ['美容', '健康', '寄养', '饮食', '接送', '训练']

const searchForm = ref({
  keyword: '',
  minPrice: '',
  maxPrice: '',
  status: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const fetchServices = async () => {
  loading.value = true
  try {
    const res = await getMerchantServices()
    let data = res || []

    if (searchForm.value.keyword) {
      data = data.filter(s => s.name.toLowerCase().includes(searchForm.value.keyword.toLowerCase()))
    }
    if (searchForm.value.minPrice) {
      data = data.filter(s => s.price >= Number(searchForm.value.minPrice))
    }
    if (searchForm.value.maxPrice) {
      data = data.filter(s => s.price <= Number(searchForm.value.maxPrice))
    }
    if (searchForm.value.status) {
      data = data.filter(s => s.status === searchForm.value.status)
    }

    serviceList.value = data
    setTotal(data.length)
  } catch (error) {
    console.error('获取服务列表失败:', error)
    toast.error('获取服务列表失败，请稍后重试')
    serviceList.value = []
  } finally {
    loading.value = false
  }
}

const paginatedServices = () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return serviceList.value.slice(start, end)
}

const handleSearch = () => {
  setPage(1)
  fetchServices()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    minPrice: '',
    maxPrice: '',
    status: ''
  }
  resetPagination()
  fetchServices()
}

const handleSelectionChange = (row: MerchantService, isSelected: boolean) => {
  if (isSelected) {
    selectedServices.value.push(row)
  } else {
    selectedServices.value = selectedServices.value.filter(s => s.id !== row.id)
  }
}

const toggleSelectAll = (isSelected: boolean) => {
  if (isSelected) {
    selectedServices.value = [...paginatedServices()]
  } else {
    selectedServices.value = []
  }
}

const isRowSelected = (row: MerchantService) => {
  return selectedServices.value.some(s => s.id === row.id)
}

const isAllSelected = () => {
  return paginatedServices().length > 0 && paginatedServices().every(s => selectedServices.value.some(sel => sel.id === s.id))
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const handleAdd = () => {
  dialogTitle.value = '添加服务'
  serviceForm.value = { id: 0, name: '', description: '', price: 0, duration: 0, category: '', image: '' }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: MerchantService) => {
  dialogTitle.value = '编辑服务'
  serviceForm.value = { ...row }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleDelete = async (row: MerchantService) => {
  if (!confirm(`确定要删除服务"${row.name}"吗？`)) {
    return
  }
  try {
    await deleteService(row.id)
    toast.success('删除成功')
    fetchServices()
  } catch (error: any) {
    console.error('删除失败:', error)
    toast.error('删除失败，请稍后重试')
  }
}

const handleStatusChange = async (row: MerchantService, status: boolean) => {
  try {
    const newStatus = status ? 'enabled' : 'disabled'
    await updateService(row.id, { status: newStatus } as any)
    toast.success(newStatus === 'enabled' ? '已启用' : '已禁用')
    fetchServices()
  } catch (error) {
    console.error('状态更新失败:', error)
    toast.error('状态更新失败，请稍后重试')
    fetchServices()
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!serviceForm.value.name) {
    formErrors.value.name = '请输入服务名称'
  }
  if (!serviceForm.value.price) {
    formErrors.value.price = '请输入服务价格'
  }
  if (!serviceForm.value.duration) {
    formErrors.value.duration = '请输入服务时长'
  }

  return Object.keys(formErrors.value).length === 0
}

const submitForm = async () => {
  if (!validateForm()) return
  
  try {
    const data = {
      name: serviceForm.value.name,
      description: serviceForm.value.description,
      price: serviceForm.value.price,
      duration: serviceForm.value.duration,
      category: serviceForm.value.category,
      image: serviceForm.value.image
    }
    if (serviceForm.value.id === 0) {
      await addService(data)
      toast.success('添加成功')
    } else {
      await updateService(serviceForm.value.id, data)
      toast.success('更新成功')
    }
    dialogVisible.value = false
    fetchServices()
  } catch (error) {
    console.error('操作失败:', error)
    toast.error(dialogTitle.value === '添加服务' ? '添加失败，请稍后重试' : '更新失败，请稍后重试')
  }
}

const handleBatchEnable = async () => {
  if (selectedServices.value.length === 0) {
    toast.warning('请选择要启用的服务')
    return
  }
  if (!confirm(`确定要启用选中的 ${selectedServices.value.length} 项服务吗？`)) {
    return
  }
  try {
    const ids = selectedServices.value.map(s => s.id)
    await batchUpdateServiceStatus(ids, 'enabled')
    toast.success('批量启用成功')
    fetchServices()
  } catch (error: any) {
    console.error('批量启用失败:', error)
    toast.error('批量启用失败，请稍后重试')
  }
}

const handleBatchDisable = async () => {
  if (selectedServices.value.length === 0) {
    toast.warning('请选择要禁用的服务')
    return
  }
  if (!confirm(`确定要禁用选中的 ${selectedServices.value.length} 项服务吗？`)) {
    return
  }
  try {
    const ids = selectedServices.value.map(s => s.id)
    await batchUpdateServiceStatus(ids, 'disabled')
    toast.success('批量禁用成功')
    fetchServices()
  } catch (error: any) {
    console.error('批量禁用失败:', error)
    toast.error('批量禁用失败，请稍后重试')
  }
}

const handleBatchDelete = async () => {
  if (selectedServices.value.length === 0) {
    toast.warning('请选择要删除的服务')
    return
  }
  if (!confirm(`确定要删除选中的 ${selectedServices.value.length} 项服务吗？此操作不可恢复！`)) {
    return
  }
  try {
    const ids = selectedServices.value.map(s => s.id)
    await batchDeleteServices(ids)
    toast.success('批量删除成功')
    fetchServices()
  } catch (error: any) {
    console.error('批量删除失败:', error)
    toast.error('批量删除失败，请稍后重试')
  }
}

const formatDuration = (minutes: number | undefined) => {
  if (!minutes) return '0分钟'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0]
}

onMounted(() => {
  fetchServices()
})

    return { __jsx: () => (
<div className={"vs-wvipi7 p-6"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-xl font-semibold text-gray-800"}>服务管理</h2>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 添加服务 </Button></div>
<div className={"bg-white p-4 rounded-lg shadow mb-4"}><div className={"flex flex-wrap gap-4 items-end"}><div ><label className={"block text-sm font-medium mb-1"}>服务名称</label>
<input className={"w-[180px] px-3 py-2 border rounded-md"} value={searchForm.value?.keyword ?? ''} onChange={(e) => { searchForm.value.keyword = e.target.value }} type={"text"} placeholder={"请输入服务名称"} /></div>
<div ><label className={"block text-sm font-medium mb-1"}>价格区间</label>
<div className={"flex gap-2 items-center"}><input className={"w-[100px] px-3 py-2 border rounded-md"} value={searchForm.value?.minPrice ?? ''} onChange={(e) => { searchForm.value.minPrice = e.target.value }} type={"number"} placeholder={"最低价"} />
<span >-</span>
<input className={"w-[100px] px-3 py-2 border rounded-md"} value={searchForm.value?.maxPrice ?? ''} onChange={(e) => { searchForm.value.maxPrice = e.target.value }} type={"number"} placeholder={"最高价"} /></div></div>
<div ><label className={"block text-sm font-medium mb-1"}>状态</label>
<select className={"w-[120px] px-3 py-2 border rounded-md"} value={searchForm.value?.status ?? ''} onChange={(e) => { searchForm.value.status = e.target.value }}><option value={true}>全部</option>
<option value={"enabled"}>启用</option>
<option value={"disabled"}>禁用</option></select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RotateCcw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div></div>
{selectedServices.value?.length > 0 ? (<div className={"bg-white p-3 rounded-lg shadow mb-4 flex items-center gap-3"}><span className={"text-sm text-gray-600"}>已选择 
{selectedServices.value?.length}
 项</span>
<Button variant={"outline"} size={"sm"} onClick={handleBatchEnable}><Check className={"w-4 h-4 mr-1"} />
 批量启用 </Button>
<Button variant={"outline"} size={"sm"} onClick={handleBatchDisable}><X className={"w-4 h-4 mr-1"} />
 批量禁用 </Button>
<Button variant={"destructive"} size={"sm"} onClick={handleBatchDelete}><Trash2 className={"w-4 h-4 mr-1"} />
 批量删除 </Button></div>) : null}
<div className={"bg-white rounded-lg shadow overflow-hidden"}>{loading.value ? (<div className={"flex justify-center items-center p-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"} /></div>) : (<table className={"w-full"}><thead className={"bg-gray-50 border-b"}><tr ><th className={"px-4 py-3 w-[50px]"}><input className={"w-4 h-4"} type={"checkbox"} checked={isAllSelected()} onChange={(e) => { toggleSelectAll((e.target as HTMLInputElement).checked) }} /></th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>服务图片</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>服务名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>描述</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>价格（元）</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>时长</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>创建时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody >{(paginatedServices())?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3"}><input className={"w-4 h-4"} type={"checkbox"} checked={isRowSelected(row)} onChange={(e) => { handleSelectionChange(row, (e.target as HTMLInputElement).checked) }} /></td>
<td className={"px-4 py-3"}><img className={"w-20 h-20 rounded-lg object-cover"} src={row.image || 'https://placeholder.com/100'} alt={"服务图片"} /></td>
<td className={"px-4 py-3 text-sm"}>{row.name}</td>
<td className={"px-4 py-3 text-sm max-w-[200px] truncate"} title={row.description}>{row.description}</td>
<td className={"px-4 py-3 text-sm"}>¥
{row.price?.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm"}>{formatDuration(row.duration)}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Badge variant={row.status === 'enabled' ? 'default' : 'secondary'} size={"sm"}>{row.status === 'enabled' ? '启用' : '禁用'}</Badge>
<input className={"w-4 h-4"} type={"checkbox"} checked={row.status === 'enabled'} onChange={(e) => { handleStatusChange(row, (e.target as HTMLInputElement).checked) }} /></div></td>
<td className={"px-4 py-3 text-sm"}>{formatDate(row.createdAt)}</td>
<td className={"px-4 py-3"}><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Pencil className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button className={"text-red-500"} variant={"link"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></td></tr>))}
{paginatedServices().length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"9"}>暂无服务数据</td></tr>) : null}</tbody></table>)}
null</div>
<div className={"flex justify-end items-center gap-4 mt-4"}><span className={"text-sm text-gray-600"}>共 
{total.value}
 条</span>
<select className={"px-2 py-1 border rounded-md"} value={pageSize.value} onChange={(e) => { handleSizeChange(Number((e.target as HTMLSelectElement).value)) }}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={page.value === 1} onClick={(e) => { handlePageChange(page.value - 1) }}> 上一页 </Button>
<span className={"px-3 py-1 text-sm"}>第 
{page.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={page.value * pageSize.value >= total.value} onClick={(e) => { handlePageChange(page.value + 1) }}> 下一页 </Button></div></div>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div ><label className={"block text-sm font-medium mb-1"}>服务名称 
<span className={"text-red-500"}>*</span></label>
<input value={serviceForm.value?.name ?? ''} onChange={(e) => { serviceForm.value.name = e.target.value }} type={"text"} placeholder={"请输入服务名称"} className={cn("w-full px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.name })} />
{formErrors.value?.name ? (<p className={"text-red-500 text-sm mt-1"}>{formErrors.value?.name}</p>) : null}</div>
<div ><label className={"block text-sm font-medium mb-1"}>服务价格 
<span className={"text-red-500"}>*</span></label>
<input value={serviceForm.value?.price ?? ''} onChange={(e) => { serviceForm.value.price = Number(e.target.value) }} type={"number"} placeholder={"请输入服务价格"} className={cn("w-full px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.price })} />
{formErrors.value?.price ? (<p className={"text-red-500 text-sm mt-1"}>{formErrors.value?.price}</p>) : null}</div>
<div ><label className={"block text-sm font-medium mb-1"}>服务时长 
<span className={"text-red-500"}>*</span></label>
<input value={serviceForm.value?.duration ?? ''} onChange={(e) => { serviceForm.value.duration = Number(e.target.value) }} type={"number"} placeholder={"请输入服务时长（分钟）"} className={cn("w-full px-3 py-2 border rounded-md", { 'border-red-500': formErrors.value?.duration })} />
{formErrors.value?.duration ? (<p className={"text-red-500 text-sm mt-1"}>{formErrors.value?.duration}</p>) : null}</div>
<div ><label className={"block text-sm font-medium mb-1"}>服务类型</label>
<select className={"w-full px-3 py-2 border rounded-md"} value={serviceForm.value?.category ?? ''} onChange={(e) => { serviceForm.value.category = e.target.value }}><option value={true}>请选择</option>
{(serviceTypes)?.map((type) => (<option key={type} value={type}>{type}</option>))}</select></div>
<div ><label className={"block text-sm font-medium mb-1"}>描述</label>
<textarea className={"w-full px-3 py-2 border rounded-md"} value={serviceForm.value?.description ?? ''} onChange={(e) => { serviceForm.value.description = e.target.value }} rows={"3"} placeholder={"请输入服务描述"} /></div>
<div ><label className={"block text-sm font-medium mb-1"}>图片URL</label>
<input className={"w-full px-3 py-2 border rounded-md"} value={serviceForm.value?.image ?? ''} onChange={(e) => { serviceForm.value.image = e.target.value }} type={"text"} placeholder={"请输入图片URL"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={submitForm}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
