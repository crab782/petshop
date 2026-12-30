// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/finance/merchant-loan/my-loans.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Package } from '@/migration/compat/icons'
import {
  getMyLoans,
  getMyApplications,
  getLoanStats,
  repayLoan,
  calculatePrepayment,
  type MerchantLoan,
  type MerchantLoanApplication,
  type LoanStats
} from '@/api/merchant-loan'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Tabs } from '@/components/ui/tabs'
import { TabsList } from '@/components/ui/tabs'
import { TabsTrigger } from '@/components/ui/tabs'
import { TabsContent } from '@/components/ui/tabs'

export const MyLoans = MyLoansPage
export default function MyLoansPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const activeTab = ref('loans')
const loansLoading = ref(false)
const applicationsLoading = ref(false)
const repayLoading = ref(false)
const repayDialogVisible = ref(false)

const loans = ref<MerchantLoan[]>([])
const applications = ref<MerchantLoanApplication[]>([])
const currentLoan = ref<MerchantLoan | null>(null)
const prepaymentAmount = ref(0)

const loansPage = ref(1)
const loansTotal = ref(0)
const applicationsPage = ref(1)
const applicationsTotal = ref(0)

const loanStats = ref<LoanStats>({
  totalLoans: 0,
  activeLoans: 0,
  completedLoans: 0,
  overdueLoans: 0,
  totalLoanAmount: 0,
  remainingAmount: 0
})

const repayForm = ref({
  type: 'current',
  amount: 0,
  repaymentNo: 1
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + '万'
  }
  return amount.toLocaleString() + '元'
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const getStatusVariant = (status: string): 'default' | 'destructive' | 'success' | 'warning' | 'secondary' | 'outline' => {
  const variants: Record<string, 'default' | 'destructive' | 'success' | 'warning' | 'secondary' | 'outline'> = {
    active: 'default',
    completed: 'success',
    overdue: 'destructive'
  }
  return variants[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    active: '进行中',
    completed: '已完成',
    overdue: '逾期'
  }
  return texts[status] || status
}

const getApplicationStatusVariant = (status: string): 'default' | 'destructive' | 'success' | 'warning' | 'secondary' | 'outline' => {
  const variants: Record<string, 'default' | 'destructive' | 'success' | 'warning' | 'secondary' | 'outline'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive',
    disbursed: 'default',
    cancelled: 'secondary'
  }
  return variants[status] || 'secondary'
}

const getApplicationStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    disbursed: '已放款',
    cancelled: '已取消'
  }
  return texts[status] || status
}

const loadLoans = async () => {
  loansLoading.value = true
  try {
    const res = await getMyLoans({ page: loansPage.value - 1, size: 10 })
    loans.value = res.data?.content || []
    loansTotal.value = res.data?.totalElements || 0
  } catch (error) {
    toast.error('加载贷款列表失败')
  } finally {
    loansLoading.value = false
  }
}

const loadApplications = async () => {
  applicationsLoading.value = true
  try {
    const res = await getMyApplications({ page: applicationsPage.value - 1, size: 10 })
    applications.value = res.data?.content || []
    applicationsTotal.value = res.data?.totalElements || 0
  } catch (error) {
    toast.error('加载申请列表失败')
  } finally {
    applicationsLoading.value = false
  }
}

const loadStats = async () => {
  try {
    const res = await getLoanStats()
    loanStats.value = res.data || loanStats.value
  } catch (error) {
    console.error('加载统计失败')
  }
}

const handleTabChange = (tab: string) => {
  if (tab === 'loans') {
    loadLoans()
  } else {
    loadApplications()
  }
}

const handleLoansPageChange = (newPage: number) => {
  loansPage.value = newPage
  loadLoans()
}

const handleApplicationsPageChange = (newPage: number) => {
  applicationsPage.value = newPage
  loadApplications()
}

const goToApply = () => {
  router.push('/finance/merchant-loan/products')
}

const viewDetail = (loan: MerchantLoan) => {
  router.push(`/finance/merchant-loan/detail/${loan.id}`)
}

const viewApplicationDetail = (application: MerchantLoanApplication) => {
  toast.info('申请详情功能开发中')
}

const repay = async (loan: MerchantLoan) => {
  currentLoan.value = loan
  repayForm.value = {
    type: 'current',
    amount: loan.monthlyPayment,
    repaymentNo: 1
  }
  
  try {
    const res = await calculatePrepayment(loan.id)
    prepaymentAmount.value = res.data?.prepaymentAmount || 0
  } catch (error) {
    console.error('计算提前还款金额失败')
  }
  
  repayDialogVisible.value = true
}

const closeRepayDialog = () => {
  repayDialogVisible.value = false
}

const confirmRepay = async () => {
  if (!currentLoan.value) return
  
  repayLoading.value = true
  try {
    const data: { amount: number; repaymentNo?: number } = {
      amount: repayForm.value.type === 'current' ? repayForm.value.amount : prepaymentAmount.value
    }
    if (repayForm.value.type === 'current') {
      data.repaymentNo = repayForm.value.repaymentNo
    }
    
    await repayLoan(currentLoan.value.id, data)
    toast.success('还款成功')
    repayDialogVisible.value = false
    loadLoans()
    loadStats()
  } catch (error: any) {
    toast.error(error.message || '还款失败')
  } finally {
    repayLoading.value = false
  }
}

onMounted(() => {
  loadLoans()
  loadStats()
})

    return { __jsx: () => (
<div className={"vs-h6m7bs my-loans p-6 space-y-6"}><Card ><CardHeader className={"flex flex-row items-center justify-between space-y-0 pb-6"}><CardTitle className={"text-2xl font-bold"}>我的贷款</CardTitle>
<Button onClick={goToApply}>申请贷款</Button></CardHeader></Card>
<div className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-4"}><Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>贷款总数</CardTitle>
<div className={"text-3xl font-bold"}>{loanStats.value?.totalLoans}</div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>进行中</CardTitle>
<div className={"text-3xl font-bold text-green-600"}>{loanStats.value?.activeLoans}</div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>已完成</CardTitle>
<div className={"text-3xl font-bold text-gray-600"}>{loanStats.value?.completedLoans}</div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>逾期</CardTitle>
<div className={"text-3xl font-bold text-red-600"}>{loanStats.value?.overdueLoans}</div></CardHeader></Card></div>
<Card ><CardContent className={"p-0"}><Tabs value={activeTab.value} onValueChange={(v) => { activeTab.value = v }} onValueChange={(v) => { handleTabChange }}><TabsList className={"grid w-full grid-cols-2"}><TabsTrigger value={"loans"}>我的贷款</TabsTrigger>
<TabsTrigger value={"applications"}>申请记录</TabsTrigger></TabsList>
<TabsContent className={"p-4"} value={"loans"}>{loansLoading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"ml-3 text-muted-foreground"}>加载中...</span></div>) : ((loans.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><Package className={"h-12 w-12 mb-3"} />
<p >暂无贷款数据</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>贷款编号</th>
<th className={"px-4 py-3 text-left font-medium"}>贷款金额</th>
<th className={"px-4 py-3 text-left font-medium"}>期限</th>
<th className={"px-4 py-3 text-left font-medium"}>年化利率</th>
<th className={"px-4 py-3 text-left font-medium"}>月供</th>
<th className={"px-4 py-3 text-left font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>放款时间</th>
<th className={"px-4 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(loans.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.loanNo}><td className={"px-4 py-3"}>{row.loanNo}</td>
<td className={"px-4 py-3 font-medium"}>{formatMoney(row.loanAmount)}</td>
<td className={"px-4 py-3"}>{row.period}
个月</td>
<td className={"px-4 py-3"}>{(row.interestRate * 100).toFixed(2)}
%</td>
<td className={"px-4 py-3 font-medium"}>{formatMoney(row.monthlyPayment)}</td>
<td className={"px-4 py-3"}><Badge className={"text-xs"} variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3"}>{formatDate(row.disbursedAt)}</td>
<td className={"px-4 py-3 text-right"}><div className={"flex justify-end gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { viewDetail(row) }}>详情</Button>
{row.status === 'active' ? (<Button variant={"default"} size={"sm"} onClick={(e) => { repay(row) }}>还款</Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{loansTotal.value}
 条 </div>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={loansPage.value <= 1} onClick={(e) => { handleLoansPageChange(loansPage.value - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>第 
{loansPage.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={loansPage.value >= Math.ceil(loansTotal.value / 10)} onClick={(e) => { handleLoansPageChange(loansPage.value + 1) }}> 下一页 </Button></div></div></div>)))}
{loans.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><Package className={"h-12 w-12 mb-3"} />
<p >暂无贷款数据</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>贷款编号</th>
<th className={"px-4 py-3 text-left font-medium"}>贷款金额</th>
<th className={"px-4 py-3 text-left font-medium"}>期限</th>
<th className={"px-4 py-3 text-left font-medium"}>年化利率</th>
<th className={"px-4 py-3 text-left font-medium"}>月供</th>
<th className={"px-4 py-3 text-left font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>放款时间</th>
<th className={"px-4 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(loans.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.loanNo}><td className={"px-4 py-3"}>{row.loanNo}</td>
<td className={"px-4 py-3 font-medium"}>{formatMoney(row.loanAmount)}</td>
<td className={"px-4 py-3"}>{row.period}
个月</td>
<td className={"px-4 py-3"}>{(row.interestRate * 100).toFixed(2)}
%</td>
<td className={"px-4 py-3 font-medium"}>{formatMoney(row.monthlyPayment)}</td>
<td className={"px-4 py-3"}><Badge className={"text-xs"} variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3"}>{formatDate(row.disbursedAt)}</td>
<td className={"px-4 py-3 text-right"}><div className={"flex justify-end gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { viewDetail(row) }}>详情</Button>
{row.status === 'active' ? (<Button variant={"default"} size={"sm"} onClick={(e) => { repay(row) }}>还款</Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{loansTotal.value}
 条 </div>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={loansPage.value <= 1} onClick={(e) => { handleLoansPageChange(loansPage.value - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>第 
{loansPage.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={loansPage.value >= Math.ceil(loansTotal.value / 10)} onClick={(e) => { handleLoansPageChange(loansPage.value + 1) }}> 下一页 </Button></div></div></div>)}
null</TabsContent>
<TabsContent className={"p-4"} value={"applications"}>{applicationsLoading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"ml-3 text-muted-foreground"}>加载中...</span></div>) : ((applications.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><Package className={"h-12 w-12 mb-3"} />
<p >暂无申请记录</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>申请编号</th>
<th className={"px-4 py-3 text-left font-medium"}>申请金额</th>
<th className={"px-4 py-3 text-left font-medium"}>申请期限</th>
<th className={"px-4 py-3 text-left font-medium"}>批准金额</th>
<th className={"px-4 py-3 text-left font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>提交时间</th>
<th className={"px-4 py-3 text-left font-medium"}>审核意见</th>
<th className={"px-4 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(applications.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.applicationNo}><td className={"px-4 py-3"}>{row.applicationNo}</td>
<td className={"px-4 py-3 font-medium"}>{formatMoney(row.applyAmount)}</td>
<td className={"px-4 py-3"}>{row.applyPeriod}
个月</td>
<td className={"px-4 py-3"}>{row.approvedAmount ? formatMoney(row.approvedAmount) : '-'}</td>
<td className={"px-4 py-3"}><Badge className={"text-xs"} variant={getApplicationStatusVariant(row.status)}>{getApplicationStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3"}>{formatDate(row.submittedAt)}</td>
<td className={"px-4 py-3"}>{row.reviewComment || '-'}</td>
<td className={"px-4 py-3 text-right"}><Button variant={"outline"} size={"sm"} onClick={(e) => { viewApplicationDetail(row) }}>详情</Button></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{applicationsTotal.value}
 条 </div>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={applicationsPage.value <= 1} onClick={(e) => { handleApplicationsPageChange(applicationsPage.value - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>第 
{applicationsPage.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={applicationsPage.value >= Math.ceil(applicationsTotal.value / 10)} onClick={(e) => { handleApplicationsPageChange(applicationsPage.value + 1) }}> 下一页 </Button></div></div></div>)))}
{applications.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><Package className={"h-12 w-12 mb-3"} />
<p >暂无申请记录</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>申请编号</th>
<th className={"px-4 py-3 text-left font-medium"}>申请金额</th>
<th className={"px-4 py-3 text-left font-medium"}>申请期限</th>
<th className={"px-4 py-3 text-left font-medium"}>批准金额</th>
<th className={"px-4 py-3 text-left font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>提交时间</th>
<th className={"px-4 py-3 text-left font-medium"}>审核意见</th>
<th className={"px-4 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(applications.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.applicationNo}><td className={"px-4 py-3"}>{row.applicationNo}</td>
<td className={"px-4 py-3 font-medium"}>{formatMoney(row.applyAmount)}</td>
<td className={"px-4 py-3"}>{row.applyPeriod}
个月</td>
<td className={"px-4 py-3"}>{row.approvedAmount ? formatMoney(row.approvedAmount) : '-'}</td>
<td className={"px-4 py-3"}><Badge className={"text-xs"} variant={getApplicationStatusVariant(row.status)}>{getApplicationStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3"}>{formatDate(row.submittedAt)}</td>
<td className={"px-4 py-3"}>{row.reviewComment || '-'}</td>
<td className={"px-4 py-3 text-right"}><Button variant={"outline"} size={"sm"} onClick={(e) => { viewApplicationDetail(row) }}>详情</Button></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{applicationsTotal.value}
 条 </div>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={applicationsPage.value <= 1} onClick={(e) => { handleApplicationsPageChange(applicationsPage.value - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>第 
{applicationsPage.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={applicationsPage.value >= Math.ceil(applicationsTotal.value / 10)} onClick={(e) => { handleApplicationsPageChange(applicationsPage.value + 1) }}> 下一页 </Button></div></div></div>)}
null</TabsContent></Tabs></CardContent></Card>
<Dialog open={repayDialogVisible.value} onOpenChange={(v) => { repayDialogVisible.value = v }} onOpenChange={closeRepayDialog}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >还款</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"grid gap-2"}><label className={"text-sm font-medium"}>贷款编号</label>
<span className={"text-sm"}>{currentLoan.value?.loanNo}</span></div>
<div className={"grid gap-2"}><label className={"text-sm font-medium"}>贷款金额</label>
<span className={"text-sm"}>{formatMoney(currentLoan.value?.loanAmount || 0)}</span></div>
<div className={"grid gap-2"}><label className={"text-sm font-medium"}>月供金额</label>
<span className={"text-sm"}>{formatMoney(currentLoan.value?.monthlyPayment || 0)}</span></div>
<div className={"grid gap-2"}><label className={"text-sm font-medium"}>还款方式</label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={repayForm.value?.type ?? ''} onChange={(e) => { repayForm.value.type = e.target.value }} value={"current"} />
<span className={"text-sm"}>当期还款</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={repayForm.value?.type ?? ''} onChange={(e) => { repayForm.value.type = e.target.value }} value={"prepay"} />
<span className={"text-sm"}>提前还款</span></label></div></div>
<div className={"grid gap-2"}><label className={"text-sm font-medium"}>还款金额</label>
{repayForm.value?.type === 'prepay' ? (<span className={"text-sm font-medium"}>{formatMoney(prepaymentAmount.value)}</span>) : (<input className={"flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"} type={"number"} value={repayForm.value?.amount ?? ''} onChange={(e) => { repayForm.value.amount = e.target.value }} min={0} />)}
null</div></div>
<DialogFooter ><Button variant={"outline"} onClick={closeRepayDialog}>取消</Button>
<Button onClick={confirmRepay} disabled={repayLoading.value}>{repayLoading.value ? '处理中...' : '确认还款'}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
