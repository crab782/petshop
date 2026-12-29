// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/finance/insurance/my-policies.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getMyPolicies, cancelPolicy, type InsurancePolicy } from '@/api/insurance'
const coverageAmount: any = undefined
const premium: any = undefined


export const MyPolicies = MyPoliciesPage
export default function MyPoliciesPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const loading = ref(false)
const policies = ref<InsurancePolicy[]>([])
const detailDialogVisible = ref(false)
const currentPolicy = ref<InsurancePolicy | null>(null)

const searchForm = reactive({
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const userId = ref(1)

const fetchPolicies = async () => {
  loading.value = true
  try {
    const params = {
      userId: userId.value,
      status: searchForm.status || undefined,
      page: pagination.page - 1,
      size: pagination.size
    }
    const data = await getMyPolicies(params)
    policies.value = data.content || []
    pagination.total = data.totalElements || 0
  } catch (error) {
    alert('获取保单列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchPolicies()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handlePrevPage = () => {
  if (pagination.page > 1) {
    pagination.page--
    fetchPolicies()
  }
}

const handleNextPage = () => {
  if (pagination.page * pagination.size < pagination.total) {
    pagination.page++
    fetchPolicies()
  }
}

const handleViewDetail = (policy: InsurancePolicy) => {
  currentPolicy.value = policy
  detailDialogVisible.value = true
}

const handleCancel = async (policy: InsurancePolicy) => {
  if (!confirm('确定要取消该保单吗？')) return
  
  try {
    await cancelPolicy(policy.id, '用户主动取消')
    alert('保单已取消')
    fetchPolicies()
  } catch (error) {
    alert('取消保单失败')
  }
}

const handleClaim = (policy: InsurancePolicy) => {
  router.push({
    path: '/finance/insurance/claim-apply',
    query: { policyId: policy.id }
  })
}

onMounted(() => {
  fetchPolicies()
})

    return { __jsx: () => (
<div className={"vs-a5bhft p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >我的保单</CardTitle>
<Button onClick={handleSearch}>刷新</Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-5"}><div className={"space-y-2"}><Label >保单状态</Label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待生效</SelectItem>
<SelectItem value={"active"}>生效中</SelectItem>
<SelectItem value={"expired"}>已过期</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem>
<SelectItem value={"claimed"}>已理赔</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>查询</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
<div className={"flex justify-center items-center py-10"}><svg className={"animate-spin h-8 w-8 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>
null
<div className={"flex justify-between items-center mt-5"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={handlePrevPage}>上一页</Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={handleNextPage}>下一页</Button></div></div></CardContent></Card>
<Dialog ><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >保单详情</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保单号</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentPolicy.value?.policyNumber}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>状态</div>
<div className={"px-4 py-3 text-sm flex-1"}><Badge className={"bg-yellow-500"}>待生效</Badge>
null
null
null
null</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>产品名称</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentPolicy.value?.productName}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保险类型</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentPolicy.value?.productType}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>宠物名称</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentPolicy.value?.petName}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保险公司</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentPolicy.value?.insuranceCompany}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保额</div>
<div className={"px-4 py-3 text-sm flex-1"}>¥
{currentPolicy.value?.Number(coverageAmount ?? 0).toLocaleString()}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保费</div>
<div className={"px-4 py-3 text-sm flex-1"}>¥
{currentPolicy.value?.Number(premium ?? 0).toLocaleString()}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>生效日期</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentPolicy.value?.startDate}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>到期日期</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentPolicy.value?.endDate}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保障期限</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentPolicy.value?.coveragePeriod}
天</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>等待期</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentPolicy.value?.waitingPeriod}
天</div></div>
<div className={"flex border rounded-md col-span-2"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>创建时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentPolicy.value?.createdAt}</div></div></div></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
