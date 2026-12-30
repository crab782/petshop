// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/finance/loan-audit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, reactive } from '@/migration/compat'
import {
  getLoanApplications,
  approveLoanApplication,
  rejectLoanApplication,
  type MerchantLoanApplication
} from '@/api/finance'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/migration/compat/composables'

export const LoanAudit = LoanAuditPage
export default function LoanAuditPage() {
  const __vm = useCompatSetup(() => {
const toast = useToast()

const loading = ref(false)
const tableData = ref<MerchantLoanApplication[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const searchForm = reactive({
  status: ''
})

const auditDialogVisible = ref(false)
const auditForm = reactive({
  id: 0,
  type: 'approve' as 'approve' | 'reject',
  approvedAmount: 0,
  approvedPeriod: 12,
  interestRate: 0.08,
  reviewComment: ''
})
const auditLoading = ref(false)

const statusOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已批准', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
  { label: '已放款', value: 'disbursed' },
  { label: '已取消', value: 'cancelled' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getLoanApplications({
      status: searchForm.status || undefined,
      page: currentPage.value - 1,
      size: pageSize.value
    })
    tableData.value = res.content
    total.value = res.totalElements
  } catch (error) {
    toast.error('获取贷款申请列表失败')
    console.error('Error fetching loan applications:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handleApprove = (row: MerchantLoanApplication) => {
  auditForm.id = row.id
  auditForm.type = 'approve'
  auditForm.approvedAmount = row.applyAmount
  auditForm.approvedPeriod = row.applyPeriod
  auditForm.interestRate = 0.08
  auditForm.reviewComment = ''
  auditDialogVisible.value = true
}

const handleReject = (row: MerchantLoanApplication) => {
  auditForm.id = row.id
  auditForm.type = 'reject'
  auditForm.reviewComment = ''
  auditDialogVisible.value = true
}

const handleAuditSubmit = async () => {
  if (auditForm.type === 'reject' && !auditForm.reviewComment) {
    toast.warning('请填写拒绝原因')
    return
  }
  
  auditLoading.value = true
  try {
    const reviewerId = 1
    
    if (auditForm.type === 'approve') {
      await approveLoanApplication(
        auditForm.id,
        reviewerId,
        auditForm.approvedAmount,
        auditForm.approvedPeriod,
        auditForm.interestRate,
        auditForm.reviewComment
      )
      toast.success('贷款申请已批准')
    } else {
      await rejectLoanApplication(
        auditForm.id,
        reviewerId,
        auditForm.reviewComment
      )
      toast.success('贷款申请已拒绝')
    }
    
    auditDialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error auditing application:', error)
  } finally {
    auditLoading.value = false
  }
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    approved: 'default',
    rejected: 'destructive',
    disbursed: 'outline',
    cancelled: 'outline'
  }
  return map[status] || 'secondary'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(o => o.value === status)
  return option ? option.label : status
}

const getCreditScoreBadgeVariant = (score: number): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (score >= 700) return 'default'
  if (score >= 600) return 'secondary'
  return 'destructive'
}

const formatAmount = (amount: number) => {
  return `¥${amount.toLocaleString()}`
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-ve3qr7 p-5"}><div className={"mb-5"}><h1 className={"text-2xl font-bold text-gray-800"}>贷款审核</h1></div>
<Card className={"mb-5"}><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"flex items-center gap-2"}><Label >申请状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<Button onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></CardContent></Card>
<Card ><CardHeader ><CardTitle >申请列表</CardTitle></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>申请编号</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>商户ID</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>申请金额</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>申请期限</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>信用评分</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>状态</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>申请时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>审核意见</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{loading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"9"}>加载中...</td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"9"}>暂无数据</td></tr>) : null))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"9"}>暂无数据</td></tr>) : null}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.applicationNo}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.merchantId}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{formatAmount(row.applyAmount)}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.applyPeriod}
个月</td>
<td className={"px-6 py-4 whitespace-nowrap"}>{row.creditScore ? (<Badge variant={getCreditScoreBadgeVariant(row.creditScore)}>{row.creditScore}</Badge>) : (<span className={"text-gray-400"}>-</span>)}
null</td>
<td className={"px-6 py-4 whitespace-nowrap"}><Badge variant={getStatusBadgeVariant(row.status)}>{getStatusLabel(row.status)}</Badge></td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{formatDate(row.submittedAt || row.createdAt)}</td>
<td className={"px-6 py-4 text-sm text-gray-500 max-w-xs truncate"}>{row.reviewComment || '-'}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm"}><><Button className={"text-green-600"} variant={"link"} size={"sm"} onClick={(e) => { handleApprove(row) }}>批准</Button>
<Button className={"text-red-600"} variant={"link"} size={"sm"} onClick={(e) => { handleReject(row) }}>拒绝</Button></>
null</td></tr>))}</tbody></table></div>
<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-gray-500"}> 共 
{total.value}
 条记录 </div>
<div className={"flex items-center space-x-2"}><select className={"border border-gray-300 rounded-md px-2 py-1 text-sm"} value={pageSize.value ?? ''} onChange={(e) => { pageSize.value = e.target.value }} onChange={fetchData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value === 1} onClick={(e) => { currentPage.value--; fetchData() }}> 上一页 </Button>
<span className={"text-sm text-gray-500"}>第 
{currentPage.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value * pageSize.value >= total.value} onClick={(e) => { currentPage.value++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={auditDialogVisible.value} onOpenChange={(e) => { auditDialogVisible.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >{auditForm.type === 'approve' ? '批准贷款申请' : '拒绝贷款申请'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><><div ><Label >批准金额</Label>
<Input className={"mt-1"} value={auditForm.approvedAmount ?? ''} onChange={(e) => { auditForm.approvedAmount = e.target?.value ?? e }} type={"number"} min={"0"} step={"10000"} /></div>
<div ><Label >批准期限</Label>
<div className={"flex items-center gap-2 mt-1"}><Input className={"flex-1"} value={auditForm.approvedPeriod ?? ''} onChange={(e) => { auditForm.approvedPeriod = e.target?.value ?? e }} type={"number"} min={"1"} max={"60"} />
<span className={"text-sm text-gray-500"}>月</span></div></div>
<div ><Label >利率</Label>
<Input className={"mt-1"} value={auditForm.interestRate ?? ''} onChange={(e) => { auditForm.interestRate = e.target?.value ?? e }} type={"number"} min={"0"} max={"1"} step={"0.01"} /></div></>
<div ><Label >审核意见</Label>
<textarea className={"w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"} value={auditForm.reviewComment ?? ''} onChange={(e) => { auditForm.reviewComment = e.target.value }} rows={"3"} placeholder={"请输入审核意见"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { auditDialogVisible.value = false }}>取消</Button>
<Button variant={auditForm.type === 'approve' ? 'default' : 'destructive'} disabled={auditLoading.value} onClick={handleAuditSubmit}>{auditLoading.value ? '处理中...' : (auditForm.type === 'approve' ? '批准' : '拒绝')}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
