// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/service/requests/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  getServiceRequests, type ServiceRequest, type ServiceRequestListParams
} from '@/api/crm'
import { createAsync } from '@/migration/compat/useAsync'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const requests = ref<ServiceRequest[]>([])

const queryParams = ref<ServiceRequestListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  type: undefined,
  status: undefined,
  priority: undefined
})

const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0
})

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待处理', variant: 'destructive' },
  processing: { text: '处理中', variant: 'secondary' },
  resolved: { text: '已解决', variant: 'default' },
  closed: { text: '已关闭', variant: 'outline' }
}

const typeMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  consultation: { text: '咨询', variant: 'default' },
  complaint: { text: '投诉', variant: 'destructive' },
  suggestion: { text: '建议', variant: 'secondary' },
  other: { text: '其他', variant: 'outline' }
}

const priorityMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  low: { text: '低', variant: 'outline' },
  medium: { text: '中', variant: 'default' },
  high: { text: '高', variant: 'destructive' },
  urgent: { text: '紧急', variant: 'destructive' }
}

const { loading, error, execute } = createAsync(getServiceRequests)

const fetchRequests = async () => {
  const params: ServiceRequestListParams = {
    page: pagination.value.page - 1,
    pageSize: pagination.value.pageSize,
    keyword: queryParams.value.keyword || undefined,
    type: queryParams.value.type,
    status: queryParams.value.status,
    priority: queryParams.value.priority
  }

  const result = await execute(params)
  if (result) {
    requests.value = result.data || []
    pagination.value.total = result.total || 0
  }

  if (error.value) {
    toast.error('获取服务请求列表失败')
  }
}

const handleSearch = () => {
  pagination.value.page = 1
  fetchRequests()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    type: undefined,
    status: undefined,
    priority: undefined
  }
  pagination.value = { page: 1, pageSize: 10, total: 0 }
  fetchRequests()
}

const handleView = (row: ServiceRequest) => {
  router.push(`/merchant/crm/service/requests/${row.id}`)
}

onMounted(() => {
  fetchRequests()
})

    return { __jsx: () => (
<div className={"vs-doyq09 service-requests-page max-w-7xl mx-auto space-y-4"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><h2 className={"text-xl font-semibold"}>服务请求管理</h2></div></CardHeader></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap items-center gap-4"}><div className={"space-y-1"}><label className={"text-sm font-medium"}>关键字</label>
<input className={"h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-48"} placeholder={"服务请求标题"} /></div>
<div className={"space-y-1"}><label className={"text-sm font-medium"}>类型</label>
<select className={"h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-24"}><option value={true}>全部</option>
<option value={"consultation"}>咨询</option>
<option value={"complaint"}>投诉</option>
<option value={"suggestion"}>建议</option>
<option value={"other"}>其他</option></select></div>
<div className={"space-y-1"}><label className={"text-sm font-medium"}>状态</label>
<select className={"h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-24"}><option value={true}>全部</option>
<option value={"pending"}>待处理</option>
<option value={"processing"}>处理中</option>
<option value={"resolved"}>已解决</option>
<option value={"closed"}>已关闭</option></select></div>
<div className={"space-y-1"}><label className={"text-sm font-medium"}>优先级</label>
<select className={"h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-24"}><option value={true}>全部</option>
<option value={"low"}>低</option>
<option value={"medium"}>中</option>
<option value={"high"}>高</option>
<option value={"urgent"}>紧急</option></select></div>
<div className={"flex gap-2 self-end"}><Button className={"flex items-center gap-2"} onClick={handleSearch}><Search className={"w-4 h-4"} />
 查询 </Button>
<Button className={"flex items-center gap-2"} variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
