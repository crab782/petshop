// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/treatment/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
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
import { useAsync } from '@/migration/compat/composables'
import { computed } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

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
} = useAsync<any>(async () => {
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
<Input className={"w-48"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"宠物名称/诊断"} /></div>
<div className={"space-y-2"}><Label >治疗类型</Label>
<Select value={searchForm.treatmentType} onValueChange={(v) => { searchForm.treatmentType = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"internal"}>内科治疗</SelectItem>
<SelectItem value={"surgical"}>外科治疗</SelectItem>
<SelectItem value={"rehabilitation"}>康复治疗</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待接诊</SelectItem>
<SelectItem value={"in_progress"}>治疗中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >开始日期</Label>
<Input className={"w-36"} value={searchForm.startDate ?? ''} onChange={(e) => { searchForm.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"space-y-2"}><Label >结束日期</Label>
<Input className={"w-36"} value={searchForm.endDate ?? ''} onChange={(e) => { searchForm.endDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}>{tableLoading.value ? (<div className={"flex items-center justify-center py-12"}><RefreshCw className={"h-6 w-6 animate-spin text-gray-400"} />
<span className={"ml-2 text-gray-500"}>加载中...</span></div>) : (<table className={"w-full"}><thead ><tr className={"border-b bg-gray-50"}><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>诊疗编号</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>宠物名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>主人</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>治疗类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>诊断</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>创建时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>操作</th></tr></thead>
<tbody >{(treatmentsData.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-sm"}>{row.id}</td>
<td className={"px-4 py-3 text-sm"}>{row.petName}</td>
<td className={"px-4 py-3 text-sm"}>{row.petType}</td>
<td className={"px-4 py-3 text-sm"}>{row.ownerName}</td>
<td className={"px-4 py-3 text-sm"}>{row.treatmentType === 'internal' ? '内科治疗' : 
                   row.treatmentType === 'surgical' ? '外科治疗' : 
                   row.treatmentType === 'rehabilitation' ? '康复治疗' : '其他'}</td>
<td className={"px-4 py-3 text-sm"}>{row.diagnosis}</td>
<td className={"px-4 py-3 text-sm"}><span className={cn("", `px-2 py-1 rounded text-xs font-medium ${statusMap[row.status]?.class}`)}>{statusMap[row.status]?.text}</span></td>
<td className={"px-4 py-3 text-sm text-gray-500"}>{row.createTime}</td>
<td className={"px-4 py-3 text-sm"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleView(row) }}><Eye className={"h-3 w-3 mr-1"} />
 查看 </Button>
<Button size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3 w-3 mr-1"} />
 编辑 </Button>
{row.status === 'pending' ? (<Button size={"sm"} variant={"secondary"} onClick={(e) => { handleAdmit(row) }}><Play className={"h-3 w-3 mr-1"} />
 接诊 </Button>) : null}
{row.status === 'in_progress' ? (<Button size={"sm"} variant={"secondary"} onClick={(e) => { handleComplete(row) }}><Check className={"h-3 w-3 mr-1"} />
 完成 </Button>) : null}
{row.status !== 'completed' && row.status !== 'cancelled' ? (<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleCancel(row) }}><X className={"h-3 w-3 mr-1"} />
 取消 </Button>) : null}</div></td></tr>))}
{!treatmentsData.value?.length ? (<tr ><td className={"px-4 py-12 text-center text-gray-500"} colSpan={"9"}> 暂无数据 </td></tr>) : null}</tbody></table>)}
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
