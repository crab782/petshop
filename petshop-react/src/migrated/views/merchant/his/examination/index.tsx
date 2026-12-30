// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/examination/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { RefreshCw, Plus, Eye, Edit, FileInput } from '@/migration/compat/icons'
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
import { getMerchantExaminations, updateMerchantExamination } from '@/api/merchant-medical'
import { useAsync } from '@/migration/compat/composables'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const searchForm = reactive({
  keyword: '',
  examinationType: '',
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
  data: examinationsData,
  loading: tableLoading,
  execute: fetchExaminations
} = useAsync<any>(async () => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    keyword: searchForm.keyword || undefined,
    examinationType: searchForm.examinationType || undefined,
    status: searchForm.status || undefined,
    startDate: searchForm.startDate || undefined,
    endDate: searchForm.endDate || undefined
  }
  const res = await getMerchantExaminations(params)
  pagination.total = res.total || 0
  return res.data || []
})

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待检查', variant: 'outline' },
  in_progress: { text: '检查中', variant: 'secondary' },
  completed: { text: '已完成', variant: 'default' },
  cancelled: { text: '已取消', variant: 'destructive' }
}

const getStatus = (status: string) => {
  return statusMap[status] || { text: status, variant: 'outline' as const }
}

const examinationTypeMap: Record<string, string> = {
  blood: '血液检查',
  xray: 'X 光',
  ultrasound: 'B 超',
  biochemistry: '生化检查',
  other: '其他'
}

const handleView = (row: any) => {
  router.push(`/merchant/his/examination/detail/${row.id}`)
}

const handleEdit = (row: any) => {
  router.push(`/merchant/his/examination/edit/${row.id}`)
}

const handleCreate = () => {
  router.push('/merchant/his/examination/edit')
}

const handleRecord = (row: any) => {
  router.push(`/merchant/his/examination/edit/${row.id}?action=record`)
}

const handleSearch = () => {
  pagination.page = 1
  fetchExaminations()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.examinationType = ''
  searchForm.status = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 1
  fetchExaminations()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchExaminations()
}

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

onMounted(() => {
  fetchExaminations()
})

    return { __jsx: () => (
<div className={"vs-nobn74 p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-800"}>检查检验管理</h2>
<Button onClick={handleCreate}><Plus className={"h-4 w-4 mr-2"} />
 新建检查 </Button></div>
<Card className={"mb-6"}><CardContent className={"p-4"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><Label >关键字</Label>
<Input className={"w-48"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"宠物名称/检查项目"} /></div>
<div className={"space-y-2"}><Label >检查类型</Label>
<Select value={searchForm.examinationType} onValueChange={(v) => { searchForm.examinationType = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"blood"}>血液检查</SelectItem>
<SelectItem value={"xray"}>X 光</SelectItem>
<SelectItem value={"ultrasound"}>B 超</SelectItem>
<SelectItem value={"biochemistry"}>生化检查</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待检查</SelectItem>
<SelectItem value={"in_progress"}>检查中</SelectItem>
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
<span className={"ml-2 text-gray-500"}>加载中...</span></div>) : (<table className={"w-full"}><thead ><tr className={"border-b bg-gray-50"}><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>检查编号</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>宠物名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>主人</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>检查类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>检查项目</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>创建时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>操作</th></tr></thead>
<tbody >{(examinationsData.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-sm"}>{row.id}</td>
<td className={"px-4 py-3 text-sm"}>{row.petName}</td>
<td className={"px-4 py-3 text-sm"}>{row.petType}</td>
<td className={"px-4 py-3 text-sm"}>{row.ownerName}</td>
<td className={"px-4 py-3 text-sm"}>{examinationTypeMap[row.examinationType] || '其他'}</td>
<td className={"px-4 py-3 text-sm"}>{row.examinationName}</td>
<td className={"px-4 py-3 text-sm"}><Badge variant={getStatus(row.status).variant}>{getStatus(row.status).text}</Badge></td>
<td className={"px-4 py-3 text-sm text-gray-500"}>{row.createTime}</td>
<td className={"px-4 py-3 text-sm"}><div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleView(row) }}><Eye className={"h-3 w-3 mr-1"} />
 查看 </Button>
<Button size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3 w-3 mr-1"} />
 编辑 </Button>
{row.status === 'pending' || row.status === 'in_progress' ? (<Button size={"sm"} variant={"secondary"} onClick={(e) => { handleRecord(row) }}><FileInput className={"h-3 w-3 mr-1"} />
 录入结果 </Button>) : null}</div></td></tr>))}
{!examinationsData.value?.length ? (<tr ><td className={"px-4 py-12 text-center text-gray-500"} colSpan={"9"}> 暂无数据 </td></tr>) : null}</tbody></table>)}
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
