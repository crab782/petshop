// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/finance/insurance/my-claims.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getMyClaims, type InsuranceClaim } from '@/api/insurance'

export const MyClaims = MyClaimsPage
export default function MyClaimsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const claims = ref<InsuranceClaim[]>([])
const detailDialogVisible = ref(false)
const currentClaim = ref<InsuranceClaim | null>(null)

const searchForm = reactive({
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const userId = ref(1)

const fetchClaims = async () => {
  loading.value = true
  try {
    const params = {
      userId: userId.value,
      status: searchForm.status || undefined,
      page: pagination.page - 1,
      size: pagination.size
    }
    const data = await getMyClaims(params)
    claims.value = data.content || []
    pagination.total = data.totalElements || 0
  } catch (error) {
    alert('获取理赔列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchClaims()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handlePrevPage = () => {
  if (pagination.page > 1) {
    pagination.page--
    fetchClaims()
  }
}

const handleNextPage = () => {
  if (pagination.page * pagination.size < pagination.total) {
    pagination.page++
    fetchClaims()
  }
}

const handleViewDetail = (claim: InsuranceClaim) => {
  currentClaim.value = claim
  detailDialogVisible.value = true
}

onMounted(() => {
  fetchClaims()
})

    return { __jsx: () => (
<div className={"vs-8hyhzy p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >我的理赔</CardTitle>
<Button onClick={handleSearch}>刷新</Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-5"}><div className={"space-y-2"}><Label >理赔状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"submitted"}>已提交</SelectItem>
<SelectItem value={"under_review"}>审核中</SelectItem>
<SelectItem value={"approved"}>已批准</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem>
<SelectItem value={"paid"}>已赔付</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}>查询</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
{loading.value ? (<div className={"flex justify-center items-center py-10"}><svg className={"animate-spin h-8 w-8 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left text-sm font-medium w-44"}>理赔号</th>
<th className={"p-3 text-left text-sm font-medium w-44"}>保单号</th>
<th className={"p-3 text-left text-sm font-medium w-28"}>理赔金额</th>
<th className={"p-3 text-left text-sm font-medium w-28"}>批准金额</th>
<th className={"p-3 text-left text-sm font-medium min-w-[150px]"}>理赔原因</th>
<th className={"p-3 text-left text-sm font-medium w-44"}>提交时间</th>
<th className={"p-3 text-center text-sm font-medium w-24"}>状态</th>
<th className={"p-3 text-left text-sm font-medium w-24"}>操作</th></tr></thead>
<tbody >{(claims.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"p-3 text-sm"}>{row.claimNumber}</td>
<td className={"p-3 text-sm"}>{row.policyNumber}</td>
<td className={"p-3 text-sm"}>¥
{row.claimAmount.toLocaleString()}</td>
<td className={"p-3 text-sm"}>{row.approvedAmount ? (<span >¥
{row.approvedAmount.toLocaleString()}</span>) : (<span >-</span>)}
null</td>
<td className={"p-3 text-sm truncate max-w-[150px]"}>{row.reason}</td>
<td className={"p-3 text-sm"}>{row.submittedAt}</td>
<td className={"p-3 text-center"}>{row.status === 'submitted' ? (<Badge variant={"secondary"}>已提交</Badge>) : ((row.status === 'under_review' ? (<Badge className={"bg-yellow-500"}>审核中</Badge>) : ((row.status === 'approved' ? (<Badge className={"bg-green-500"}>已批准</Badge>) : ((row.status === 'rejected' ? (<Badge variant={"destructive"}>已拒绝</Badge>) : ((row.status === 'paid' ? (<Badge className={"bg-blue-500"}>已赔付</Badge>) : null))))))))}
{row.status === 'under_review' ? (<Badge className={"bg-yellow-500"}>审核中</Badge>) : ((row.status === 'approved' ? (<Badge className={"bg-green-500"}>已批准</Badge>) : ((row.status === 'rejected' ? (<Badge variant={"destructive"}>已拒绝</Badge>) : ((row.status === 'paid' ? (<Badge className={"bg-blue-500"}>已赔付</Badge>) : null))))))}
{row.status === 'approved' ? (<Badge className={"bg-green-500"}>已批准</Badge>) : ((row.status === 'rejected' ? (<Badge variant={"destructive"}>已拒绝</Badge>) : ((row.status === 'paid' ? (<Badge className={"bg-blue-500"}>已赔付</Badge>) : null))))}
{row.status === 'rejected' ? (<Badge variant={"destructive"}>已拒绝</Badge>) : ((row.status === 'paid' ? (<Badge className={"bg-blue-500"}>已赔付</Badge>) : null))}
{row.status === 'paid' ? (<Badge className={"bg-blue-500"}>已赔付</Badge>) : null}</td>
<td className={"p-3"}><Button className={"p-0 h-auto text-primary"} variant={"link"} onClick={(e) => { handleViewDetail(row) }}>详情</Button></td></tr>))}</tbody></table></div>)}
null
<div className={"flex justify-between items-center mt-5"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={handlePrevPage}>上一页</Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={handleNextPage}>下一页</Button></div></div></CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >理赔详情</DialogTitle></DialogHeader>
{currentClaim.value ? (<div className={"py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>理赔号</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.claimNumber}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>保单号</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.policyNumber}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>状态</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.status === 'submitted' ? (<Badge variant={"secondary"}>已提交</Badge>) : ((currentClaim.value?.status === 'under_review' ? (<Badge className={"bg-yellow-500"}>审核中</Badge>) : ((currentClaim.value?.status === 'approved' ? (<Badge className={"bg-green-500"}>已批准</Badge>) : ((currentClaim.value?.status === 'rejected' ? (<Badge variant={"destructive"}>已拒绝</Badge>) : ((currentClaim.value?.status === 'paid' ? (<Badge className={"bg-blue-500"}>已赔付</Badge>) : null))))))))}
{currentClaim.value?.status === 'under_review' ? (<Badge className={"bg-yellow-500"}>审核中</Badge>) : ((currentClaim.value?.status === 'approved' ? (<Badge className={"bg-green-500"}>已批准</Badge>) : ((currentClaim.value?.status === 'rejected' ? (<Badge variant={"destructive"}>已拒绝</Badge>) : ((currentClaim.value?.status === 'paid' ? (<Badge className={"bg-blue-500"}>已赔付</Badge>) : null))))))}
{currentClaim.value?.status === 'approved' ? (<Badge className={"bg-green-500"}>已批准</Badge>) : ((currentClaim.value?.status === 'rejected' ? (<Badge variant={"destructive"}>已拒绝</Badge>) : ((currentClaim.value?.status === 'paid' ? (<Badge className={"bg-blue-500"}>已赔付</Badge>) : null))))}
{currentClaim.value?.status === 'rejected' ? (<Badge variant={"destructive"}>已拒绝</Badge>) : ((currentClaim.value?.status === 'paid' ? (<Badge className={"bg-blue-500"}>已赔付</Badge>) : null))}
{currentClaim.value?.status === 'paid' ? (<Badge className={"bg-blue-500"}>已赔付</Badge>) : null}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>理赔金额</div>
<div className={"px-4 py-3 text-sm flex-1"}>¥
{currentClaim.value?.claimAmount.toLocaleString()}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>批准金额</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.approvedAmount ? (<span >¥
{currentClaim.value?.approvedAmount.toLocaleString()}</span>) : (<span >-</span>)}
null</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>提交时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.submittedAt}</div></div>
<div className={"flex border rounded-md col-span-2"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>理赔原因</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.reason}</div></div>
<div className={"flex border rounded-md col-span-2"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>理赔描述</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.description || '暂无'}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>审核时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.reviewedAt || '暂无'}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>审核人</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.reviewerName || '暂无'}</div></div>
<div className={"flex border rounded-md col-span-2"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>审核意见</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.reviewComment || '暂无'}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>赔付时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.paidAt || '暂无'}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>创建时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentClaim.value?.createdAt}</div></div></div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
