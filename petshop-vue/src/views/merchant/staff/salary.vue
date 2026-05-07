﻿<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Download, Edit, DollarSign, Coins, TrendingUp, FileCheck } from 'lucide-vue-next'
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
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import Tabs from '@/components/ui/tabs/Tabs.vue'
import TabsContent from '@/components/ui/tabs/TabsContent.vue'
import TabsList from '@/components/ui/tabs/TabsList.vue'
import TabsTrigger from '@/components/ui/tabs/TabsTrigger.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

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
</script>

<template>
  <div class="salary-container p-6 space-y-6">
    <Tabs v-model="activeTab" class="w-full">
      <TabsList class="grid w-full grid-cols-3">
        <TabsTrigger value="salary">薪资管理</TabsTrigger>
        <TabsTrigger value="performance">绩效考核</TabsTrigger>
        <TabsTrigger value="stats">薪资统计</TabsTrigger>
      </TabsList>

      <TabsContent value="salary" class="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>搜索筛选</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex flex-wrap gap-4 items-end">
              <div class="space-y-2">
                <label class="text-sm font-medium">员工</label>
                <Select v-model="salaryForm.staffId">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="请选择员工" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="staff in staffList" :key="staff.id" :value="staff.id">
                      {{ staff.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">月份</label>
                <Input
                  v-model="salaryForm.month"
                  type="month"
                  class="w-[180px]"
                />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">状态</label>
                <Select v-model="salaryForm.status">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="请选择状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="opt in salaryStatusOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="flex gap-2">
                <Button @click="handleSalarySearch">
                  <Search class="mr-1 h-4 w-4" /> 搜索
                </Button>
                <Button variant="outline" @click="handleSalaryReset">
                  <RefreshCw class="mr-1 h-4 w-4" /> 重置
                </Button>
                <Button variant="secondary" @click="handleBatchCreateSalary">
                  <Plus class="mr-1 h-4 w-4" /> 批量生成
                </Button>
                <Button variant="outline" @click="handleExportSalary">
                  <Download class="mr-1 h-4 w-4" /> 导出报表
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent class="p-0">
            <div v-if="salaryLoading" class="flex items-center justify-center py-12">
              <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <Table v-else>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-[60px]">ID</TableHead>
                  <TableHead class="w-[100px]">员工姓名</TableHead>
                  <TableHead class="w-[80px]">月份</TableHead>
                  <TableHead class="w-[80px]">基本工资</TableHead>
                  <TableHead class="w-[80px]">绩效</TableHead>
                  <TableHead class="w-[80px]">佣金</TableHead>
                  <TableHead class="w-[80px]">加班费</TableHead>
                  <TableHead class="w-[80px]">扣款</TableHead>
                  <TableHead class="w-[100px]">实发工资</TableHead>
                  <TableHead class="w-[80px]">状态</TableHead>
                  <TableHead class="w-[100px]">发放日期</TableHead>
                  <TableHead class="w-[200px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in salaryList" :key="row.id">
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.staffName }}</TableCell>
                  <TableCell>{{ row.month }}</TableCell>
                  <TableCell>¥{{ row.baseSalary }}</TableCell>
                  <TableCell>¥{{ row.performanceSalary }}</TableCell>
                  <TableCell>¥{{ row.commission }}</TableCell>
                  <TableCell>¥{{ row.overtimePay }}</TableCell>
                  <TableCell>¥{{ row.deduction }}</TableCell>
                  <TableCell class="font-medium">¥{{ row.actualSalary }}</TableCell>
                  <TableCell>
                    <Badge :variant="getSalaryStatusType(row.status)">
                      {{ getSalaryStatusLabel(row.status) }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ row.paymentDate || '-' }}</TableCell>
                  <TableCell>
                    <div class="flex gap-1 flex-wrap">
                      <Button variant="link" size="sm" @click="handleViewSalary(row)">详情</Button>
                      <Button variant="link" size="sm" @click="handleEditSalary(row)">编辑</Button>
                      <Button v-if="row.status === 'pending'" variant="link" size="sm" class="text-green-600" @click="handleApproveSalary(row)">审批</Button>
                      <Button v-if="row.status === 'approved'" variant="link" size="sm" class="text-orange-600" @click="handlePaySalary(row)">发放</Button>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow v-if="salaryList.length === 0">
                  <TableCell colspan="12" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div v-if="salaryPagination.total > 0" class="flex items-center justify-between p-4 border-t">
              <span class="text-sm text-muted-foreground">共 {{ salaryPagination.total }} 条</span>
              <div class="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="salaryPagination.page === 1"
                  @click="salaryPagination.page--; fetchSalary()"
                >
                  上一页
                </Button>
                <span class="flex items-center px-3 text-sm">{{ salaryPagination.page }}</span>
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="salaryPagination.page * salaryPagination.pageSize >= salaryPagination.total"
                  @click="salaryPagination.page++; fetchSalary()"
                >
                  下一页
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="performance" class="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>搜索筛选</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex flex-wrap gap-4 items-end">
              <div class="space-y-2">
                <label class="text-sm font-medium">员工</label>
                <Select v-model="performanceForm.staffId">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="请选择员工" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="staff in staffList" :key="staff.id" :value="staff.id">
                      {{ staff.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">月份</label>
                <Input
                  v-model="performanceForm.month"
                  type="month"
                  class="w-[180px]"
                />
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">评级</label>
                <Select v-model="performanceForm.rating">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="请选择评级" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="opt in ratingOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="flex gap-2">
                <Button @click="handlePerformanceSearch">
                  <Search class="mr-1 h-4 w-4" /> 搜索
                </Button>
                <Button variant="outline" @click="handlePerformanceReset">
                  <RefreshCw class="mr-1 h-4 w-4" /> 重置
                </Button>
                <Button @click="handleEvaluatePerformance">
                  <Edit class="mr-1 h-4 w-4" /> 绩效考核
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent class="p-0">
            <div v-if="performanceLoading" class="flex items-center justify-center py-12">
              <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <Table v-else>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-[60px]">ID</TableHead>
                  <TableHead class="w-[100px]">员工姓名</TableHead>
                  <TableHead class="w-[80px]">月份</TableHead>
                  <TableHead class="w-[80px]">KPI 得分</TableHead>
                  <TableHead class="w-[80px]">工作质量</TableHead>
                  <TableHead class="w-[80px]">工作效率</TableHead>
                  <TableHead class="w-[80px]">工作态度</TableHead>
                  <TableHead class="w-[80px]">团队协作</TableHead>
                  <TableHead class="w-[80px]">客户满意度</TableHead>
                  <TableHead class="w-[60px]">总分</TableHead>
                  <TableHead class="w-[60px]">评级</TableHead>
                  <TableHead class="w-[80px]">状态</TableHead>
                  <TableHead class="w-[120px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in performanceList" :key="row.id">
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.staffName }}</TableCell>
                  <TableCell>{{ row.month }}</TableCell>
                  <TableCell>{{ row.kpiScore }}</TableCell>
                  <TableCell>{{ row.workQuality }}</TableCell>
                  <TableCell>{{ row.workEfficiency }}</TableCell>
                  <TableCell>{{ row.workAttitude }}</TableCell>
                  <TableCell>{{ row.teamwork }}</TableCell>
                  <TableCell>{{ row.customerSatisfaction }}</TableCell>
                  <TableCell class="font-medium">{{ row.totalScore }}</TableCell>
                  <TableCell>
                    <Badge :variant="getRatingType(row.rating)">
                      {{ row.rating }}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge :variant="row.confirmed ? 'success' : 'warning'">
                      {{ row.confirmed ? '已确认' : '待确认' }}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div class="flex gap-1">
                      <Button variant="link" size="sm" @click="handleViewPerformance(row)">详情</Button>
                      <Button v-if="!row.confirmed" variant="link" size="sm" class="text-green-600" @click="handleConfirmPerformance(row)">确认</Button>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow v-if="performanceList.length === 0">
                  <TableCell colspan="13" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div v-if="performancePagination.total > 0" class="flex items-center justify-between p-4 border-t">
              <span class="text-sm text-muted-foreground">共 {{ performancePagination.total }} 条</span>
              <div class="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="performancePagination.page === 1"
                  @click="performancePagination.page--; fetchPerformance()"
                >
                  上一页
                </Button>
                <span class="flex items-center px-3 text-sm">{{ performancePagination.page }}</span>
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="performancePagination.page * performancePagination.pageSize >= performancePagination.total"
                  @click="performancePagination.page++; fetchPerformance()"
                >
                  下一页
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="stats" class="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>薪资统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex gap-4 mb-6">
              <div class="space-y-2">
                <label class="text-sm font-medium">统计月份</label>
                <Input
                  v-model="statsMonth"
                  type="month"
                  class="w-[180px]"
                  @change="fetchSalaryStats"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent class="p-4 flex items-center gap-4">
                  <div class="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                    <DollarSign class="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <div class="text-2xl font-bold">¥{{ statsSummary.totalSalary }}</div>
                    <div class="text-sm text-muted-foreground">应发工资总额</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="p-4 flex items-center gap-4">
                  <div class="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                    <Coins class="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <div class="text-2xl font-bold">¥{{ statsSummary.actualSalary }}</div>
                    <div class="text-sm text-muted-foreground">实发工资总额</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="p-4 flex items-center gap-4">
                  <div class="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                    <TrendingUp class="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <div class="text-2xl font-bold">¥{{ statsSummary.avgSalary }}</div>
                    <div class="text-sm text-muted-foreground">人均工资</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="p-4 flex items-center gap-4">
                  <div class="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                    <FileCheck class="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <div class="text-2xl font-bold">{{ statsSummary.totalStaff }}</div>
                    <div class="text-sm text-muted-foreground">员工总数</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div v-if="statsLoading" class="flex items-center justify-center py-12">
              <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <Table v-else>
              <TableHeader>
                <TableRow>
                  <TableHead>员工姓名</TableHead>
                  <TableHead>基本工资</TableHead>
                  <TableHead>绩效</TableHead>
                  <TableHead>佣金</TableHead>
                  <TableHead>应发合计</TableHead>
                  <TableHead>扣款合计</TableHead>
                  <TableHead>实发工资</TableHead>
                  <TableHead>发放状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in salaryStatsList" :key="row.id">
                  <TableCell>{{ row.staffName }}</TableCell>
                  <TableCell>¥{{ row.baseSalary }}</TableCell>
                  <TableCell>¥{{ row.performanceSalary }}</TableCell>
                  <TableCell>¥{{ row.commission }}</TableCell>
                  <TableCell>¥{{ row.totalEarnings }}</TableCell>
                  <TableCell>¥{{ row.totalDeductions }}</TableCell>
                  <TableCell class="font-medium">¥{{ row.actualSalary }}</TableCell>
                  <TableCell>
                    <Badge :variant="row.paymentStatus === 'paid' ? 'success' : 'warning'">
                      {{ row.paymentStatus === 'paid' ? '已发放' : '未发放' }}
                    </Badge>
                  </TableCell>
                </TableRow>
                <TableRow v-if="salaryStatsList.length === 0">
                  <TableCell colspan="8" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>

    <Dialog v-model:open="performanceDialogVisible">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>绩效考核</DialogTitle>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">员工</label>
            <Select v-model="performanceEvaluateForm.staffId">
              <SelectTrigger class="col-span-3">
                <SelectValue placeholder="请选择员工" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="staff in staffList" :key="staff.id" :value="staff.id">
                  {{ staff.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">考核月份</label>
            <Input
              v-model="performanceEvaluateForm.month"
              type="month"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">KPI 得分</label>
            <Input
              v-model.number="performanceEvaluateForm.kpiScore"
              type="number"
              min="0"
              max="100"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">工作质量</label>
            <Input
              v-model.number="performanceEvaluateForm.workQuality"
              type="number"
              min="0"
              max="100"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">工作效率</label>
            <Input
              v-model.number="performanceEvaluateForm.workEfficiency"
              type="number"
              min="0"
              max="100"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">工作态度</label>
            <Input
              v-model.number="performanceEvaluateForm.workAttitude"
              type="number"
              min="0"
              max="100"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">团队协作</label>
            <Input
              v-model.number="performanceEvaluateForm.teamwork"
              type="number"
              min="0"
              max="100"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">客户满意度</label>
            <Input
              v-model.number="performanceEvaluateForm.customerSatisfaction"
              type="number"
              min="0"
              max="100"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">评语</label>
            <textarea
              v-model="performanceEvaluateForm.comment"
              class="col-span-3 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入评语"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">改进计划</label>
            <textarea
              v-model="performanceEvaluateForm.improvementPlan"
              class="col-span-3 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入改进计划"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="performanceDialogVisible = false">取消</Button>
          <Button @click="confirmEvaluatePerformance">提交</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
