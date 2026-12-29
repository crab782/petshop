// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/treatment/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { RefreshCw, Plus, Eye, Edit, Check, X, Play } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { getMerchantTreatmentOrders } from '@/api/merchant-medical'
import { createAsync } from '@/migration/compat/useAsync'
import { computed } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const searchForm = reactive({
  keyword: '',
  treatmentType: '',
  status: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const {
  data: treatmentsData,
  loading: tableLoading,
  execute: fetchTreatments
} = createAsync<any>(async () => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: searchForm.keyword || undefined,
    treatmentType: searchForm.treatmentType || undefined,
    status: searchForm.status || undefined,
    startDate: searchForm.startDate || undefined,
    endDate: searchForm.endDate || undefined
  }
  const res = await getMerchantTreatmentOrders(params)
  pagination.total = res.total || 0
  return res.data || []
})

const statusMap: Record<string, { text: string; class: string }> = {
  pending: { text: '待接诊', class: 'bg-blue-100 text-blue-800' },
  in_progress: { text: '治疗中', class: 'bg-yellow-100 text-yellow-800' },
  completed: { text: '已完成', class: 'bg-green-100 text-green-800' },
  cancelled: { text: '已取消', class: 'bg-red-100 text-red-800' }
}

const handleView = (row: any) => {
  router.push(`/merchant/his/treatment/detail/${row.id}`)
}

const handleEdit = (row: any) => {
  router.push(`/merchant/his/treatment/edit/${row.id}`)
}

const handleCreate = () => {
  router.push('/merchant/his/treatment/edit')
}

const handleAdmit = (row: any) => {
  if (confirm('确定要接诊该病例吗？')) {
    toast.success('接诊成功')
    fetchTreatments()
  }
}

const handleComplete = (row: any) => {
  if (confirm('确定要完成该诊疗吗？')) {
    toast.success('完成诊疗')
    fetchTreatments()
  }
}

const handleCancel = (row: any) => {
  if (confirm('确定要取消该诊疗吗？')) {
    toast.success('取消诊疗')
    fetchTreatments()
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchTreatments()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.treatmentType = ''
  searchForm.status = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 1
  fetchTreatments()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchTreatments()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchTreatments()
}

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

onMounted(() => {
  fetchTreatments()
})

    return { __jsx: () => (
<div className={"vs-rbeh61 p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-800"}>诊疗管理</h2>
<Button onClick={handleCreate}><Plus className={"h-4 w-4 mr-2"} />
 新建诊疗 </Button></div>
<Card className={"mb-6"}><CardContent className={"p-4"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><Label >关键字</Label>
<Input className={"w-48"} placeholder={"宠物名称/诊断"} /></div>
<div className={"space-y-2"}><Label >治疗类型</Label>
<Select ><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"internal"}>内科治疗</SelectItem>
<SelectItem value={"surgical"}>外科治疗</SelectItem>
<SelectItem value={"rehabilitation"}>康复治疗</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select ><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待接诊</SelectItem>
<SelectItem value={"in_progress"}>治疗中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >开始日期</Label>
<Input className={"w-36"} type={"date"} /></div>
<div className={"space-y-2"}><Label >结束日期</Label>
<Input className={"w-36"} type={"date"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}><div className={"flex items-center justify-center py-12"}><RefreshCw className={"h-6 w-6 animate-spin text-gray-400"} />
<span className={"ml-2 text-gray-500"}>加载中...</span></div>
null
<div className={"flex items-center justify-between px-4 py-4 border-t"}><div className={"text-sm text-gray-500"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}> 上一页 </Button>
<span className={"text-sm text-gray-600"}>{pagination.page}
 / 
{totalPages.value}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= totalPages.value} onClick={(e) => { handlePageChange(pagination.page + 1) }}> 下一页 </Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
