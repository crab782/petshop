// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/services/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Eye, CheckCircle, XCircle } from '@/migration/compat/icons'
import { createPagination } from '@/migration/compat/hooks'
import { createAsync } from '@/migration/compat/useAsync'
import {
  getServiceList,
  deleteService,
  batchDeleteService,
  toggleServiceStatus,
  type Service,
  type ServiceListParams
} from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const statusOptions = [
  { label: '全部', value: '' },
  { label: '上架', value: '1' },
  { label: '下架', value: '0' }
]

const sortOptions = [
  { label: '默认排序', value: 'default' },
  { label: '价格升序', value: 'price_asc' },
  { label: '价格降序', value: 'price_desc' }
]

const categoryOptions = ref<{ id: number; name: string }[]>([])
const categoryIdOptions = [{ id: 0, name: '全部分类' }, ...categoryOptions.value]

const searchParams = ref<Partial<ServiceListParams>>({
  status: '',
  categoryId: 0,
  keyword: '',
  sort: 'default'
})

const {
  loading,
  data: services,
  total,
  page,
  size,
  loadData,
  setPage,
  resetParams
} = createPagination<ServiceListParams, Service>({
  fetchData: async (params) => {
    const mergedParams: ServiceListParams = {
      page: params.page,
      size: params.size,
      ...searchParams.value
    }
    const response = await getServiceList(mergedParams)
    return {
      list: response.list || [],
      total: response.total || 0
    }
  },
  pageSize: 10,
  immediate: true
})

const selectedIds = ref<number[]>([])
const deleteDialogVisible = ref(false)
const deleteType = ref<'single' | 'batch'>('single')
const currentService = ref<Service | null>(null)

const handleSearch = () => {
  setPage(1)
  loadData()
}

const handleReset = () => {
  searchParams.value = {
    status: '',
    categoryId: 0,
    keyword: '',
    sort: 'default'
  }
  setPage(1)
  loadData()
}

const handleToggleStatus = async (service: Service) => {
  try {
    await toggleServiceStatus(service.id, service.status === 1 ? 0 : 1)
    toast.success('状态切换成功')
    loadData()
  } catch (error) {
    toast.error('状态切换失败')
  }
}

const openDeleteDialog = (service: Service) => {
  currentService.value = service
  deleteType.value = 'single'
  deleteDialogVisible.value = true
}

const handleDelete = async () => {
  if (deleteType.value === 'single' && currentService.value) {
    try {
      await deleteService(currentService.value.id)
      toast.success('删除成功')
      deleteDialogVisible.value = false
      loadData()
    } catch (error) {
      toast.error('删除失败')
    }
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要删除的服务')
    return
  }

  try {
    await batchDeleteService(selectedIds.value)
    toast.success('批量删除成功')
    selectedIds.value = []
    deleteDialogVisible.value = false
    loadData()
  } catch (error) {
    toast.error('批量删除失败')
  }
}

const handleSelectAll = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.checked) {
    selectedIds.value = services.value.map(item => item.id)
  } else {
    selectedIds.value = []
  }
}

const handleSelectRow = (id: number) => {
  const index = selectedIds.value.indexOf(id)
  if (index === -1) {
    selectedIds.value.push(id)
  } else {
    selectedIds.value.splice(index, 1)
  }
}

const handleAddService = () => {
  router.push('/merchant/services/edit')
}

const handleEditService = (id: number) => {
  router.push(`/merchant/services/edit?id=${id}`)
}

const handleDetail = (id: number) => {
  router.push(`/merchant/services/detail?id=${id}`)
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const formatCurrency = (value: number) => {
  return `￥${value.toFixed(2)}`
}

onMounted(() => {
  loadData()
})

    return { __jsx: () => (
<div className={"vs-1hshug services-page"}><div className={"page-header"}><h2 className={"page-title"}>服务管理</h2>
<div className={"header-actions"}><Button variant={"outline"} onClick={handleAddService}><Plus className={"w-4 h-4 mr-1"} />
 添加服务 </Button></div></div>
<div className={"filter-section mb-4 p-4 rounded-lg border bg-gray-50/50"}><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><div ><label className={"text-sm font-medium mb-1 block"}>服务状态</label>
<select className={"flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"}>{(statusOptions)?.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}</select></div>
<div ><label className={"text-sm font-medium mb-1 block"}>分类</label>
<select className={"flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"}>{(categoryIdOptions)?.map((opt) => (<option key={opt.id} value={opt.id}>{opt.name}</option>))}</select></div>
<div ><label className={"text-sm font-medium mb-1 block"}>排序</label>
<select className={"flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"}>{(sortOptions)?.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}</select></div>
<div ><label className={"text-sm font-medium mb-1 block"}>关键词</label>
<Input placeholder={"搜索服务名称/描述"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"mt-4 flex gap-2"}><Button variant={"default"} onClick={handleSearch}> 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}> 重置 </Button></div></div>
<div className={"mb-4 p-3 rounded-lg border bg-blue-50"}><span className={"text-sm"}>已选择 
{selectedIds.value?.length}
 项</span>
<Button className={"ml-3"} variant={"destructive"} size={"sm"} onClick={(e) => { deleteDialogVisible.value = true }}> 批量删除 </Button></div>
<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
<AlertDialog ><AlertDialogContent ><AlertDialogHeader ><AlertDialogTitle >确认删除</AlertDialogTitle>
<AlertDialogDescription ><> 确定要删除服务 "
{currentService.value?.name}
" 吗？此操作不可恢复。 </>
<> 确定要删除选中的 
{selectedIds.value?.length}
 个服务吗？此操作不可恢复。 </></AlertDialogDescription></AlertDialogHeader>
<AlertDialogFooter ><AlertDialogCancel onClick={(e) => { deleteDialogVisible.value = false }}>取消</AlertDialogCancel>
<AlertDialogAction className={"bg-destructive text-destructive-foreground hover:bg-destructive/90"} onClick={(e) => { deleteType.value === 'single' ? handleDelete() : handleBatchDelete() }}> 确定 </AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div>
    ) }
  })
  return __vm.__jsx()
}
