// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/staff/salary.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Download, Edit, DollarSign, Coins, TrendingUp, FileCheck } from '@/migration/compat/icons'
import {
  getSalaryList,
  getPerformanceList,
  getSalaryStats,
  approveSalary,
  paySalary,
  evaluatePerformance,
  confirmPerformance,
  exportSalaryReport
} from '@/api/merchantSalary'
import { getStaffList } from '@/api/merchantStaff'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { Tabs } from '@/components/ui/tabs'
import { TabsContent } from '@/components/ui/tabs'
import { TabsList } from '@/components/ui/tabs'
import { TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

export const Salary = SalaryPage
export default function SalaryPage() {
  const __vm = useCompatSetup(() => {
const activeTab = ref('salary')
const staffList = ref<any[]>([])

const salaryLoading = ref(false)
const salaryList = ref<any[]>([])
const salaryPagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})
const salaryForm = reactive({
  staffId: null as number | null,
  month: new Date().toISOString().slice(0, 7) as string,
  status: ''
})

const performanceLoading = ref(false)
const performanceList = ref<any[]>([])
const performancePagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})
const performanceForm = reactive({
  staffId: null as number | null,
  month: new Date().toISOString().slice(0, 7) as string,
  rating: ''
})
const performanceDialogVisible = ref(false)
const performanceEvaluateForm = reactive({
  staffId: null as number | null,
  month: '',
  kpiScore: 0,
  workQuality: 0,
  workEfficiency: 0,
  workAttitude: 0,
  teamwork: 0,
  customerSatisfaction: 0,
  comment: '',
  improvementPlan: ''
})

const statsLoading = ref(false)
const salaryStatsList = ref<any[]>([])
const statsMonth = ref(new Date().toISOString().slice(0, 7))
const statsSummary = reactive({
  totalSalary: 0,
  actualSalary: 0,
  avgSalary: 0,
  totalStaff: 0
})

const fetchStaffList = async () => {
  try {
    const res = await getStaffList({ page: 1, pageSize: 100 })
    staffList.value = res.data.records || []
  } catch (error) {
    toast.error('获取员工列表失败')
  }
}

const fetchSalary = async () => {
  salaryLoading.value = true
  try {
    const params: any = {
      page: salaryPagination.page,
      pageSize: salaryPagination.pageSize,
      staffId: salaryForm.staffId,
      month: salaryForm.month,
      status: salaryForm.status
    }
    const res = await getSalaryList(params)
    salaryList.value = res.data.records || []
    salaryPagination.total = res.data.total || 0
  } catch (error) {
    toast.error('获取薪资列表失败')
  } finally {
    salaryLoading.value = false
  }
}

const fetchPerformance = async () => {
  performanceLoading.value = true
  try {
    const params: any = {
      page: performancePagination.page,
      pageSize: performancePagination.pageSize,
      staffId: performanceForm.staffId,
      month: performanceForm.month,
      rating: performanceForm.rating
    }
    const res = await getPerformanceList(params)
    performanceList.value = res.data.records || []
    performancePagination.total = res.data.total || 0
  } catch (error) {
    toast.error('获取绩效列表失败')
  } finally {
    performanceLoading.value = false
  }
}

const fetchSalaryStats = async () => {
  statsLoading.value = true
  try {
    const res = await getSalaryStats(statsMonth.value)
    salaryStatsList.value = res.data || []
    
    const total = res.data.reduce((sum: number, item: any) => sum + (item.totalEarnings || 0), 0)
    const actual = res.data.reduce((sum: number, item: any) => sum + (item.actualSalary || 0), 0)
    statsSummary.totalSalary = total
    statsSummary.actualSalary = actual
    statsSummary.avgSalary = res.data.length > 0 ? (actual / res.data.length).toFixed(2) : 0
    statsSummary.totalStaff = res.data.length
  } catch (error) {
    toast.error('获取薪资统计失败')
  } finally {
    statsLoading.value = false
  }
}

const handleSalarySearch = () => {
  salaryPagination.page = 1
  fetchSalary()
}

const handleSalaryReset = () => {
  salaryForm.staffId = null
  salaryForm.month = new Date().toISOString().slice(0, 7)
  salaryForm.status = ''
  salaryPagination.page = 1
  fetchSalary()
}

const handlePerformanceSearch = () => {
  performancePagination.page = 1
  fetchPerformance()
}

const handlePerformanceReset = () => {
  performanceForm.staffId = null
  performanceForm.month = new Date().toISOString().slice(0, 7)
  performanceForm.rating = ''
  performancePagination.page = 1
  fetchPerformance()
}

const handleBatchCreateSalary = () => {
  toast.info('批量生成薪资功能')
}

const handleExportSalary = async () => {
  try {
    const blob = await exportSalaryReport(salaryForm.month)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `薪资报表_${salaryForm.month}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  }
}

const handleEvaluatePerformance = () => {
  performanceEvaluateForm.month = performanceForm.month
  performanceDialogVisible.value = true
}

const confirmEvaluatePerformance = async () => {
  if (!performanceEvaluateForm.staffId || !performanceEvaluateForm.month) {
    toast.warning('请选择员工和月份')
    return
  }

  try {
    await evaluatePerformance({
      staffId: performanceEvaluateForm.staffId,
      month: performanceEvaluateForm.month,
      kpiScore: performanceEvaluateForm.kpiScore,
      workQuality: performanceEvaluateForm.workQuality,
      workEfficiency: performanceEvaluateForm.workEfficiency,
      workAttitude: performanceEvaluateForm.workAttitude,
      teamwork: performanceEvaluateForm.teamwork,
      customerSatisfaction: performanceEvaluateForm.customerSatisfaction,
      comment: performanceEvaluateForm.comment,
      improvementPlan: performanceEvaluateForm.improvementPlan
    })
    toast.success('考核成功')
    performanceDialogVisible.value = false
    fetchPerformance()
  } catch (error) {
    toast.error('考核失败')
  }
}

const handleViewSalary = (row: any) => {
  alert(`
员工：${row.staffName}
月份：${row.month}
基本工资：¥${row.baseSalary}
绩效工资：¥${row.performanceSalary}
佣金：¥${row.commission}
加班费：¥${row.overtimePay}
奖金：¥${row.bonus}
扣款：¥${row.deduction}
考勤扣款：¥${row.attendanceDeduction}
个税：¥${row.tax}
社保：¥${row.socialSecurity}
公积金：¥${row.housingFund}
实发工资：¥${row.actualSalary}
  `.trim())
}

const handleEditSalary = (row: any) => {
  toast.info('编辑薪资功能')
}

const handleApproveSalary = async (row: any) => {
  if (!confirm('确定要审批通过该薪资吗？')) return
  try {
    await approveSalary(row.id)
    toast.success('审批成功')
    fetchSalary()
  } catch (error) {
    toast.error('审批失败')
  }
}

const handlePaySalary = async (row: any) => {
  if (!confirm('确定要发放该薪资吗？')) return
  try {
    await paySalary(row.id, {
      paymentDate: new Date().toISOString().slice(0, 10),
      paymentMethod: 'bank_transfer'
    })
    toast.success('发放成功')
    fetchSalary()
  } catch (error) {
    toast.error('发放失败')
  }
}

const handleViewPerformance = (row: any) => {
  alert(`
员工：${row.staffName}
月份：${row.month}
KPI 得分：${row.kpiScore}
工作质量：${row.workQuality}
工作效率：${row.workEfficiency}
工作态度：${row.workAttitude}
团队协作：${row.teamwork}
客户满意度：${row.customerSatisfaction}
总分：${row.totalScore}
评级：${row.rating}
评语：${row.comment || '-'}
改进计划：${row.improvementPlan || '-'}
  `.trim())
}

const handleConfirmPerformance = async (row: any) => {
  if (!confirm('确定要确认该绩效吗？')) return
  try {
    await confirmPerformance(row.id)
    toast.success('确认成功')
    fetchPerformance()
  } catch (error) {
    toast.error('确认失败')
  }
}

const getSalaryStatusType = (status: string) => {
  const map: Record<string, string> = {
    draft: 'secondary',
    pending: 'warning',
    approved: 'success',
    paid: 'default',
    cancelled: 'destructive'
  }
  return map[status] || 'default'
}

const getSalaryStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    draft: '草稿',
    pending: '待审批',
    approved: '已审批',
    paid: '已发放',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getRatingType = (rating: string) => {
  const map: Record<string, string> = {
    S: 'destructive',
    A: 'success',
    B: 'default',
    C: 'warning',
    D: 'destructive'
  }
  return map[rating] || 'default'
}

const salaryStatusOptions = [
  { value: '', label: '全部' },
  { value: 'draft', label: '草稿' },
  { value: 'pending', label: '待审批' },
  { value: 'approved', label: '已审批' },
  { value: 'paid', label: '已发放' },
  { value: 'cancelled', label: '已取消' }
]

const ratingOptions = [
  { value: '', label: '全部' },
  { value: 'S', label: 'S' },
  { value: 'A', label: 'A' },
  { value: 'B', label: 'B' },
  { value: 'C', label: 'C' },
  { value: 'D', label: 'D' }
]

onMounted(() => {
  fetchStaffList()
  fetchSalary()
  fetchSalaryStats()
})

    return { __jsx: () => (
<div className={"vs-z0s25s salary-container p-6 space-y-6"}><Tabs className={"w-full"} value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><TabsList className={"grid w-full grid-cols-3"}><TabsTrigger value={"salary"}>薪资管理</TabsTrigger>
<TabsTrigger value={"performance"}>绩效考核</TabsTrigger>
<TabsTrigger value={"stats"}>薪资统计</TabsTrigger></TabsList>
<TabsContent className={"space-y-4"} value={"salary"}><Card ><CardHeader ><CardTitle >搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>员工</label>
<Select value={salaryForm.staffId} onValueChange={(v) => { salaryForm.staffId = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择员工"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>月份</label>
<Input className={"w-[180px]"} value={salaryForm.month ?? ''} onChange={(e) => { salaryForm.month = e.target?.value ?? e }} type={"month"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={salaryForm.status} onValueChange={(v) => { salaryForm.status = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent >{(salaryStatusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSalarySearch}><Search className={"mr-1 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleSalaryReset}><RefreshCw className={"mr-1 h-4 w-4"} />
 重置 </Button>
<Button variant={"secondary"} onClick={handleBatchCreateSalary}><Plus className={"mr-1 h-4 w-4"} />
 批量生成 </Button>
<Button variant={"outline"} onClick={handleExportSalary}><Download className={"mr-1 h-4 w-4"} />
 导出报表 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}>{salaryLoading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead className={"w-[100px]"}>员工姓名</TableHead>
<TableHead className={"w-[80px]"}>月份</TableHead>
<TableHead className={"w-[80px]"}>基本工资</TableHead>
<TableHead className={"w-[80px]"}>绩效</TableHead>
<TableHead className={"w-[80px]"}>佣金</TableHead>
<TableHead className={"w-[80px]"}>加班费</TableHead>
<TableHead className={"w-[80px]"}>扣款</TableHead>
<TableHead className={"w-[100px]"}>实发工资</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[100px]"}>发放日期</TableHead>
<TableHead className={"w-[200px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(salaryList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.staffName}</TableCell>
<TableCell >{row.month}</TableCell>
<TableCell >¥
{row.baseSalary}</TableCell>
<TableCell >¥
{row.performanceSalary}</TableCell>
<TableCell >¥
{row.commission}</TableCell>
<TableCell >¥
{row.overtimePay}</TableCell>
<TableCell >¥
{row.deduction}</TableCell>
<TableCell className={"font-medium"}>¥
{row.actualSalary}</TableCell>
<TableCell ><Badge variant={getSalaryStatusType(row.status)}>{getSalaryStatusLabel(row.status)}</Badge></TableCell>
<TableCell >{row.paymentDate || '-'}</TableCell>
<TableCell ><div className={"flex gap-1 flex-wrap"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewSalary(row) }}>详情</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { handleEditSalary(row) }}>编辑</Button>
{row.status === 'pending' ? (<Button className={"text-green-600"} variant={"link"} size={"sm"} onClick={(e) => { handleApproveSalary(row) }}>审批</Button>) : null}
{row.status === 'approved' ? (<Button className={"text-orange-600"} variant={"link"} size={"sm"} onClick={(e) => { handlePaySalary(row) }}>发放</Button>) : null}</div></TableCell></TableRow>))}
{salaryList.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"12"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table>)}
null
{salaryPagination.total > 0 ? (<div className={"flex items-center justify-between p-4 border-t"}><span className={"text-sm text-muted-foreground"}>共 
{salaryPagination.total}
 条</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={salaryPagination.page === 1} onClick={(e) => { salaryPagination.page--; fetchSalary() }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>{salaryPagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={salaryPagination.page * salaryPagination.pageSize >= salaryPagination.total} onClick={(e) => { salaryPagination.page++; fetchSalary() }}> 下一页 </Button></div></div>) : null}</CardContent></Card></TabsContent>
<TabsContent className={"space-y-4"} value={"performance"}><Card ><CardHeader ><CardTitle >搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>员工</label>
<Select value={performanceForm.staffId} onValueChange={(v) => { performanceForm.staffId = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择员工"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>月份</label>
<Input className={"w-[180px]"} value={performanceForm.month ?? ''} onChange={(e) => { performanceForm.month = e.target?.value ?? e }} type={"month"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>评级</label>
<Select value={performanceForm.rating} onValueChange={(v) => { performanceForm.rating = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择评级"} /></SelectTrigger>
<SelectContent >{(ratingOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handlePerformanceSearch}><Search className={"mr-1 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handlePerformanceReset}><RefreshCw className={"mr-1 h-4 w-4"} />
 重置 </Button>
<Button onClick={handleEvaluatePerformance}><Edit className={"mr-1 h-4 w-4"} />
 绩效考核 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}>{performanceLoading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead className={"w-[100px]"}>员工姓名</TableHead>
<TableHead className={"w-[80px]"}>月份</TableHead>
<TableHead className={"w-[80px]"}>KPI 得分</TableHead>
<TableHead className={"w-[80px]"}>工作质量</TableHead>
<TableHead className={"w-[80px]"}>工作效率</TableHead>
<TableHead className={"w-[80px]"}>工作态度</TableHead>
<TableHead className={"w-[80px]"}>团队协作</TableHead>
<TableHead className={"w-[80px]"}>客户满意度</TableHead>
<TableHead className={"w-[60px]"}>总分</TableHead>
<TableHead className={"w-[60px]"}>评级</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[120px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(performanceList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.staffName}</TableCell>
<TableCell >{row.month}</TableCell>
<TableCell >{row.kpiScore}</TableCell>
<TableCell >{row.workQuality}</TableCell>
<TableCell >{row.workEfficiency}</TableCell>
<TableCell >{row.workAttitude}</TableCell>
<TableCell >{row.teamwork}</TableCell>
<TableCell >{row.customerSatisfaction}</TableCell>
<TableCell className={"font-medium"}>{row.totalScore}</TableCell>
<TableCell ><Badge variant={getRatingType(row.rating)}>{row.rating}</Badge></TableCell>
<TableCell ><Badge variant={row.confirmed ? 'success' : 'warning'}>{row.confirmed ? '已确认' : '待确认'}</Badge></TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewPerformance(row) }}>详情</Button>
{!row.confirmed ? (<Button className={"text-green-600"} variant={"link"} size={"sm"} onClick={(e) => { handleConfirmPerformance(row) }}>确认</Button>) : null}</div></TableCell></TableRow>))}
{performanceList.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"13"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table>)}
null
{performancePagination.total > 0 ? (<div className={"flex items-center justify-between p-4 border-t"}><span className={"text-sm text-muted-foreground"}>共 
{performancePagination.total}
 条</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={performancePagination.page === 1} onClick={(e) => { performancePagination.page--; fetchPerformance() }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>{performancePagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={performancePagination.page * performancePagination.pageSize >= performancePagination.total} onClick={(e) => { performancePagination.page++; fetchPerformance() }}> 下一页 </Button></div></div>) : null}</CardContent></Card></TabsContent>
<TabsContent className={"space-y-4"} value={"stats"}><Card ><CardHeader ><CardTitle >薪资统计</CardTitle></CardHeader>
<CardContent ><div className={"flex gap-4 mb-6"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>统计月份</label>
<Input className={"w-[180px]"} value={statsMonth.value ?? ''} onChange={(e) => { statsMonth.value = e.target?.value ?? e }} type={"month"} onChange={fetchSalaryStats} /></div></div>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"}><Card ><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center"}><DollarSign className={"h-6 w-6 text-blue-600"} /></div>
<div ><div className={"text-2xl font-bold"}>¥
{statsSummary.totalSalary}</div>
<div className={"text-sm text-muted-foreground"}>应发工资总额</div></div></CardContent></Card>
<Card ><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center"}><Coins className={"h-6 w-6 text-green-600"} /></div>
<div ><div className={"text-2xl font-bold"}>¥
{statsSummary.actualSalary}</div>
<div className={"text-sm text-muted-foreground"}>实发工资总额</div></div></CardContent></Card>
<Card ><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center"}><TrendingUp className={"h-6 w-6 text-orange-600"} /></div>
<div ><div className={"text-2xl font-bold"}>¥
{statsSummary.avgSalary}</div>
<div className={"text-sm text-muted-foreground"}>人均工资</div></div></CardContent></Card>
<Card ><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center"}><FileCheck className={"h-6 w-6 text-red-600"} /></div>
<div ><div className={"text-2xl font-bold"}>{statsSummary.totalStaff}</div>
<div className={"text-sm text-muted-foreground"}>员工总数</div></div></CardContent></Card></div>
{statsLoading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<Table ><TableHeader ><TableRow ><TableHead >员工姓名</TableHead>
<TableHead >基本工资</TableHead>
<TableHead >绩效</TableHead>
<TableHead >佣金</TableHead>
<TableHead >应发合计</TableHead>
<TableHead >扣款合计</TableHead>
<TableHead >实发工资</TableHead>
<TableHead >发放状态</TableHead></TableRow></TableHeader>
<TableBody >{(salaryStatsList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.staffName}</TableCell>
<TableCell >¥
{row.baseSalary}</TableCell>
<TableCell >¥
{row.performanceSalary}</TableCell>
<TableCell >¥
{row.commission}</TableCell>
<TableCell >¥
{row.totalEarnings}</TableCell>
<TableCell >¥
{row.totalDeductions}</TableCell>
<TableCell className={"font-medium"}>¥
{row.actualSalary}</TableCell>
<TableCell ><Badge variant={row.paymentStatus === 'paid' ? 'success' : 'warning'}>{row.paymentStatus === 'paid' ? '已发放' : '未发放'}</Badge></TableCell></TableRow>))}
{salaryStatsList.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"8"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table>)}
null</CardContent></Card></TabsContent></Tabs>
<Dialog open={performanceDialogVisible.value} onOpenChange={(v) => { performanceDialogVisible.value = v }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >绩效考核</DialogTitle></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>员工</label>
<Select value={performanceEvaluateForm.staffId} onValueChange={(v) => { performanceEvaluateForm.staffId = v }}><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择员工"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>考核月份</label>
<Input className={"col-span-3"} value={performanceEvaluateForm.month ?? ''} onChange={(e) => { performanceEvaluateForm.month = e.target?.value ?? e }} type={"month"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>KPI 得分</label>
<Input className={"col-span-3"} value={performanceEvaluateForm.kpiScore ?? ''} onChange={(e) => { performanceEvaluateForm.kpiScore = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>工作质量</label>
<Input className={"col-span-3"} value={performanceEvaluateForm.workQuality ?? ''} onChange={(e) => { performanceEvaluateForm.workQuality = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>工作效率</label>
<Input className={"col-span-3"} value={performanceEvaluateForm.workEfficiency ?? ''} onChange={(e) => { performanceEvaluateForm.workEfficiency = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>工作态度</label>
<Input className={"col-span-3"} value={performanceEvaluateForm.workAttitude ?? ''} onChange={(e) => { performanceEvaluateForm.workAttitude = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>团队协作</label>
<Input className={"col-span-3"} value={performanceEvaluateForm.teamwork ?? ''} onChange={(e) => { performanceEvaluateForm.teamwork = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>客户满意度</label>
<Input className={"col-span-3"} value={performanceEvaluateForm.customerSatisfaction ?? ''} onChange={(e) => { performanceEvaluateForm.customerSatisfaction = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>评语</label>
<textarea className={"col-span-3 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={performanceEvaluateForm.comment ?? ''} onChange={(e) => { performanceEvaluateForm.comment = e.target.value }} placeholder={"请输入评语"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>改进计划</label>
<textarea className={"col-span-3 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={performanceEvaluateForm.improvementPlan ?? ''} onChange={(e) => { performanceEvaluateForm.improvementPlan = e.target.value }} placeholder={"请输入改进计划"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { performanceDialogVisible.value = false }}>取消</Button>
<Button onClick={confirmEvaluatePerformance}>提交</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
