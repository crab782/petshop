// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-services/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { Search, RefreshCw, Check, X, Edit, Trash2, Plus } from '@/migration/compat/icons'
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
import { Switch } from '@/components/ui/switch'
import { useRouter } from '@/migration/compat/router'
import type { Merchant, AdminService } from '@/api/admin'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ServiceManagement'
})

const router = useRouter()
const loading = ref(false)
const serviceList = ref<AdminService[]>([])
const merchantList = ref<Merchant[]>([])
const selectedServices = ref<AdminService[]>([])

const searchForm = ref({
  keyword: '',
  merchantId: null as number | null,
  minPrice: '',
  maxPrice: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredList = ref<AdminService[]>([])

const showDeleteConfirm = ref(false)
const pendingDeleteRow = ref<AdminService | null>(null)
const showBatchEnableConfirm = ref(false)
const showBatchDisableConfirm = ref(false)
const showBatchDeleteConfirm = ref(false)

const loadMerchants = async () => {
  try {
    const response = await fetch('/api/admin/merchants')
    if (!response.ok) throw new Error('加载商家列表失败')
    const data = await response.json()
    merchantList.value = data.map((merchant: any) => ({
      id: merchant.id,
      name: merchant.name
    }))
  } catch (error) {
    console.error('加载商家列表失败:', error)
    toast.error('加载商家列表失败')
  }
}

const loadServices = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/services')
    if (!response.ok) throw new Error('加载服务列表失败')
    const data = await response.json()
    serviceList.value = data.map((service: any) => ({
      id: service.id,
      name: service.name,
      merchantId: service.merchantId,
      merchantName: '',
      price: service.price,
      duration: service.duration,
      category: service.category,
      status: service.status,
      createdAt: service.createdAt
    }))
    serviceList.value.forEach(service => {
      const merchant = merchantList.value.find(m => m.id === service.merchantId)
      if (merchant) {
        service.merchantName = merchant.name
      }
    })
    filterData()
  } catch (error) {
    toast.error('加载服务列表失败')
    console.error('Error loading services:', error)
  } finally {
    loading.value = false
  }
}

const filterData = () => {
  let result = [...serviceList.value]

  if (searchForm.value.keyword) {
    result = result.filter(item =>
      item.name.toLowerCase().includes(searchForm.value.keyword.toLowerCase())
    )
  }

  if (searchForm.value.merchantId) {
    result = result.filter(item => item.merchantId === searchForm.value.merchantId)
  }

  if (searchForm.value.minPrice) {
    result = result.filter(item => item.price >= Number(searchForm.value.minPrice))
  }

  if (searchForm.value.maxPrice) {
    result = result.filter(item => item.price <= Number(searchForm.value.maxPrice))
  }

  if (searchForm.value.status) {
    result = result.filter(item => item.status === searchForm.value.status)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  filteredList.value = result.slice(start, end)
}

const handleSearch = () => {
  pagination.value.current = 1
  filterData()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    merchantId: null,
    minPrice: '',
    maxPrice: '',
    status: ''
  }
  pagination.value.current = 1
  filterData()
}

const handleSelectionChange = (row: AdminService, checked: boolean) => {
  if (checked) {
    if (!selectedServices.value.find(s => s.id === row.id)) {
      selectedServices.value.push(row)
    }
  } else {
    selectedServices.value = selectedServices.value.filter(s => s.id !== row.id)
  }
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedServices.value = [...filteredList.value]
  } else {
    selectedServices.value = []
  }
}

const isRowSelected = (id: number) => {
  return selectedServices.value.some(s => s.id === id)
}

const isAllSelected = computed(() => {
  return filteredList.value.length > 0 && filteredList.value.every(item => isRowSelected(item.id))
})

const handlePageChange = (page: number) => {
  pagination.value.current = page
  filterData()
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  filterData()
}

const handleStatusChange = async (row: AdminService, checked: boolean) => {
  const status = checked ? 'enabled' : 'disabled'
  try {
    const response = await fetch(`/api/admin/services/${row.id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status })
    })
    if (!response.ok) throw new Error('状态更新失败')
    row.status = status as 'enabled' | 'disabled'
    toast.success(`服务已${status === 'enabled' ? '启用' : '禁用'}`)
  } catch (error) {
    toast.error('状态更新失败')
    console.error('Error updating service status:', error)
    filterData()
  }
}

const handleEdit = (row: AdminService) => {
  router.push({ path: '/admin/service-edit', query: { id: row.id } })
}

const confirmDelete = (row: AdminService) => {
  pendingDeleteRow.value = row
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!pendingDeleteRow.value) return
  try {
    const response = await fetch(`/api/admin/services/${pendingDeleteRow.value.id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('删除失败')
    toast.success('删除成功')
    showDeleteConfirm.value = false
    pendingDeleteRow.value = null
    loadServices()
  } catch (error) {
    toast.error('删除失败，请重试')
    console.error('Error deleting service:', error)
  }
}

const confirmBatchEnable = () => {
  if (selectedServices.value.length === 0) {
    toast.warning('请选择要启用的服务')
    return
  }
  showBatchEnableConfirm.value = true
}

const handleBatchEnable = async () => {
  try {
    const ids = selectedServices.value.map(s => s.id)
    const response = await fetch('/api/admin/services/batch/status', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids, status: 'enabled' })
    })
    if (!response.ok) throw new Error('批量启用失败')
    toast.success('批量启用成功')
    selectedServices.value = []
    showBatchEnableConfirm.value = false
    loadServices()
  } catch (error: any) {
    toast.error('批量启用失败')
    console.error('Error batch enabling services:', error)
  }
}

const confirmBatchDisable = () => {
  if (selectedServices.value.length === 0) {
    toast.warning('请选择要禁用的服务')
    return
  }
  showBatchDisableConfirm.value = true
}

const handleBatchDisable = async () => {
  try {
    const ids = selectedServices.value.map(s => s.id)
    const response = await fetch('/api/admin/services/batch/status', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids, status: 'disabled' })
    })
    if (!response.ok) throw new Error('批量禁用失败')
    toast.success('批量禁用成功')
    selectedServices.value = []
    showBatchDisableConfirm.value = false
    loadServices()
  } catch (error: any) {
    toast.error('批量禁用失败')
    console.error('Error batch disabling services:', error)
  }
}

const confirmBatchDelete = () => {
  if (selectedServices.value.length === 0) {
    toast.warning('请选择要删除的服务')
    return
  }
  showBatchDeleteConfirm.value = true
}

const handleBatchDelete = async () => {
  try {
    const ids = selectedServices.value.map(s => s.id)
    const response = await fetch('/api/admin/services/batch', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ ids })
    })
    if (!response.ok) throw new Error('批量删除失败')
    toast.success('批量删除成功')
    selectedServices.value = []
    showBatchDeleteConfirm.value = false
    loadServices()
  } catch (error: any) {
    toast.error('批量删除失败')
    console.error('Error batch deleting services:', error)
  }
}

const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

const formatDuration = (minutes: number | undefined) => {
  if (!minutes) return '-'
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

onMounted(() => {
  loadServices()
  loadMerchants()
})

    return { __jsx: () => (
<div className={"vs-y9pum7 services-container p-6 space-y-6"}><nav className={"text-sm text-muted-foreground mb-4"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground"}>服务管理</span></nav>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>服务名称</label>
<div className={"relative w-[200px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={searchForm.value?.keyword ?? ''} onChange={(e) => { searchForm.value.keyword = e.target?.value ?? e }} placeholder={"请输入服务名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>商家名称</label>
<Select value={searchForm.value?.merchantId} onValueChange={(v) => { searchForm.value.merchantId = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择商家"} /></SelectTrigger>
<SelectContent >{(merchantList.value)?.map((merchant) => (<SelectItem key={merchant.id} value={merchant.id}>{merchant.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>价格区间</label>
<div className={"flex items-center gap-2"}><Input className={"w-[100px]"} value={searchForm.value?.minPrice ?? ''} onChange={(e) => { searchForm.value.minPrice = e.target?.value ?? e }} placeholder={"最低价"} type={"number"} />
<span className={"text-sm"}>-</span>
<Input className={"w-[100px]"} value={searchForm.value?.maxPrice ?? ''} onChange={(e) => { searchForm.value.maxPrice = e.target?.value ?? e }} placeholder={"最高价"} type={"number"} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={searchForm.value?.status} onValueChange={(v) => { searchForm.value.status = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"enabled"}>启用</SelectItem>
<SelectItem value={"disabled"}>禁用</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
{selectedServices.value?.length > 0 ? (<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><span className={"text-sm text-muted-foreground"}>已选择 
{selectedServices.value?.length}
 项</span>
<Button size={"sm"} onClick={confirmBatchEnable}><Check className={"h-3.5 w-3.5 mr-1"} />
 批量启用 </Button>
<Button variant={"outline"} size={"sm"} onClick={confirmBatchDisable}><X className={"h-3.5 w-3.5 mr-1"} />
 批量禁用 </Button>
<Button variant={"destructive"} size={"sm"} onClick={confirmBatchDelete}><Trash2 className={"h-3.5 w-3.5 mr-1"} />
 批量删除 </Button></div></CardContent></Card>) : null}
<Card ><CardContent className={"pt-6"}>{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left w-12"}><Checkbox checked={isAllSelected.value} onCheckedChange={handleSelectAll} /></th>
<th className={"p-3 text-left w-20"}>服务 ID</th>
<th className={"p-3 text-left"}>服务名称</th>
<th className={"p-3 text-left"}>商家名称</th>
<th className={"p-3 text-left w-28"}>价格</th>
<th className={"p-3 text-left w-28"}>时长</th>
<th className={"p-3 text-left w-32"}>服务类型</th>
<th className={"p-3 text-left w-32"}>状态</th>
<th className={"p-3 text-left w-40"}>操作</th></tr></thead>
<tbody >{(filteredList.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"p-3"}><Checkbox checked={isRowSelected(row.id)} onCheckedChange={(checked) => { handleSelectionChange(row, checked) }} /></td>
<td className={"p-3 text-sm"}>{row.id}</td>
<td className={"p-3 text-sm"}>{row.name}</td>
<td className={"p-3 text-sm"}>{row.merchantName}</td>
<td className={"p-3 text-sm text-red-500 font-medium"}>{formatPrice(row.price)}</td>
<td className={"p-3 text-sm"}>{formatDuration(row.duration)}</td>
<td className={"p-3"}>{row.category ? (<Badge variant={"outline"}>{row.category}</Badge>) : (<span className={"text-sm text-muted-foreground"}>-</span>)}
null</td>
<td className={"p-3"}><Switch checked={row.status === 'enabled'} onCheckedChange={(e) => { handleStatusChange(row, e) }} /></td>
<td className={"p-3"}><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3.5 w-3.5 mr-1"} />
 编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { confirmDelete(row) }}><Trash2 className={"h-3.5 w-3.5 mr-1"} />
 删除 </Button></div></td></tr>))}
{filteredList.value?.length === 0 ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : null}</tbody></table></div>)}
null
{pagination.value?.total > 0 ? (<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10 / 页</SelectItem>
<SelectItem value={"20"}>20 / 页</SelectItem>
<SelectItem value={"50"}>50 / 页</SelectItem>
<SelectItem value={"100"}>100 / 页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></div>) : null}</CardContent></Card>
<Dialog open={showDeleteConfirm.value} onOpenChange={(v) => { showDeleteConfirm.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >删除确认</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要删除服务 "
{pendingDeleteRow.value?.name}
" 吗？此操作不可恢复！ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showDeleteConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleDelete}>确定删除</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showBatchEnableConfirm.value} onOpenChange={(v) => { showBatchEnableConfirm.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >批量启用</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要启用选中的 
{selectedServices.value?.length}
 项服务吗？ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showBatchEnableConfirm.value = false }}>取消</Button>
<Button onClick={handleBatchEnable}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showBatchDisableConfirm.value} onOpenChange={(v) => { showBatchDisableConfirm.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >批量禁用</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要禁用选中的 
{selectedServices.value?.length}
 项服务吗？ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showBatchDisableConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleBatchDisable}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showBatchDeleteConfirm.value} onOpenChange={(v) => { showBatchDeleteConfirm.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >批量删除</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要删除选中的 
{selectedServices.value?.length}
 项服务吗？此操作不可恢复！ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showBatchDeleteConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleBatchDelete}>确定删除</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
