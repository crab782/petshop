<template>
  <div class="salary-container">
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="薪资管理" name="salary">
        <el-card class="search-card">
          <el-form :model="salaryForm" :inline="true">
            <el-form-item label="员工">
              <el-select v-model="salaryForm.staffId" placeholder="请选择员工" clearable>
                <el-option
                  v-for="staff in staffList"
                  :key="staff.id"
                  :label="staff.name"
                  :value="staff.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="月份">
              <el-date-picker
                v-model="salaryForm.month"
                type="month"
                placeholder="选择月份"
                value-format="YYYY-MM"
              />
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="salaryForm.status" placeholder="请选择状态" clearable>
                <el-option label="草稿" value="draft" />
                <el-option label="待审批" value="pending" />
                <el-option label="已审批" value="approved" />
                <el-option label="已发放" value="paid" />
                <el-option label="已取消" value="cancelled" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSalarySearch">
                <el-icon><Search /></el-icon>
                搜索
              </el-button>
              <el-button @click="handleSalaryReset">
                <el-icon><Refresh /></el-icon>
                重置
              </el-button>
              <el-button type="success" @click="handleBatchCreateSalary">
                <el-icon><Plus /></el-icon>
                批量生成
              </el-button>
              <el-button type="warning" @click="handleExportSalary">
                <el-icon><Download /></el-icon>
                导出报表
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="table-card">
          <el-table v-loading="salaryLoading" :data="salaryList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="staffName" label="员工姓名" width="120" />
            <el-table-column prop="month" label="月份" width="100" />
            <el-table-column prop="baseSalary" label="基本工资" width="100" />
            <el-table-column prop="performanceSalary" label="绩效" width="100" />
            <el-table-column prop="commission" label="佣金" width="100" />
            <el-table-column prop="overtimePay" label="加班费" width="100" />
            <el-table-column prop="deduction" label="扣款" width="100" />
            <el-table-column prop="actualSalary" label="实发工资" width="120" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getSalaryStatusType(row.status)">
                  {{ getSalaryStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="paymentDate" label="发放日期" width="120" />
            <el-table-column label="操作" width="250" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleViewSalary(row)">详情</el-button>
                <el-button link type="primary" @click="handleEditSalary(row)">编辑</el-button>
                <el-button
                  v-if="row.status === 'pending'"
                  link
                  type="success"
                  @click="handleApproveSalary(row)"
                >
                  审批
                </el-button>
                <el-button
                  v-if="row.status === 'approved'"
                  link
                  type="warning"
                  @click="handlePaySalary(row)"
                >
                  发放
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination">
            <el-pagination
              v-model:current-page="salaryPagination.page"
              v-model:page-size="salaryPagination.pageSize"
              :total="salaryPagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchSalary"
              @current-change="fetchSalary"
            />
          </div>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="绩效考核" name="performance">
        <el-card class="search-card">
          <el-form :model="performanceForm" :inline="true">
            <el-form-item label="员工">
              <el-select v-model="performanceForm.staffId" placeholder="请选择员工" clearable>
                <el-option
                  v-for="staff in staffList"
                  :key="staff.id"
                  :label="staff.name"
                  :value="staff.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="月份">
              <el-date-picker
                v-model="performanceForm.month"
                type="month"
                placeholder="选择月份"
                value-format="YYYY-MM"
              />
            </el-form-item>
            <el-form-item label="评级">
              <el-select v-model="performanceForm.rating" placeholder="请选择评级" clearable>
                <el-option label="S" value="S" />
                <el-option label="A" value="A" />
                <el-option label="B" value="B" />
                <el-option label="C" value="C" />
                <el-option label="D" value="D" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handlePerformanceSearch">
                <el-icon><Search /></el-icon>
                搜索
              </el-button>
              <el-button @click="handlePerformanceReset">
                <el-icon><Refresh /></el-icon>
                重置
              </el-button>
              <el-button type="primary" @click="handleEvaluatePerformance">
                <el-icon><Edit /></el-icon>
                绩效考核
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="table-card">
          <el-table v-loading="performanceLoading" :data="performanceList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="staffName" label="员工姓名" width="120" />
            <el-table-column prop="month" label="月份" width="100" />
            <el-table-column prop="kpiScore" label="KPI 得分" width="100" />
            <el-table-column prop="workQuality" label="工作质量" width="100" />
            <el-table-column prop="workEfficiency" label="工作效率" width="100" />
            <el-table-column prop="workAttitude" label="工作态度" width="100" />
            <el-table-column prop="teamwork" label="团队协作" width="100" />
            <el-table-column prop="customerSatisfaction" label="客户满意度" width="100" />
            <el-table-column prop="totalScore" label="总分" width="80" />
            <el-table-column label="评级" width="80">
              <template #default="{ row }">
                <el-tag :type="getRatingType(row.rating)" size="large">
                  {{ row.rating }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.confirmed ? 'success' : 'warning'">
                  {{ row.confirmed ? '已确认' : '待确认' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleViewPerformance(row)">详情</el-button>
                <el-button
                  v-if="!row.confirmed"
                  link
                  type="success"
                  @click="handleConfirmPerformance(row)"
                >
                  确认
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination">
            <el-pagination
              v-model:current-page="performancePagination.page"
              v-model:page-size="performancePagination.pageSize"
              :total="performancePagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchPerformance"
              @current-change="fetchPerformance"
            />
          </div>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="薪资统计" name="stats">
        <el-card>
          <el-form :inline="true">
            <el-form-item label="统计月份">
              <el-date-picker
                v-model="statsMonth"
                type="month"
                placeholder="选择月份"
                value-format="YYYY-MM"
                @change="fetchSalaryStats"
              />
            </el-form-item>
          </el-form>

          <el-row :gutter="20" class="stats-cards">
            <el-col :span="6">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-icon" style="background-color: #409EFF">
                    <el-icon><Money /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">¥{{ statsSummary.totalSalary }}</div>
                    <div class="stat-label">应发工资总额</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-icon" style="background-color: #67C23A">
                    <el-icon><Coin /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">¥{{ statsSummary.actualSalary }}</div>
                    <div class="stat-label">实发工资总额</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-icon" style="background-color: #E6A23C">
                    <el-icon><TrendCharts /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">¥{{ statsSummary.avgSalary }}</div>
                    <div class="stat-label">人均工资</div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover">
                <div class="stat-card">
                  <div class="stat-icon" style="background-color: #F56C6C">
                    <el-icon><DocumentChecked /></el-icon>
                  </div>
                  <div class="stat-info">
                    <div class="stat-value">{{ statsSummary.totalStaff }}</div>
                    <div class="stat-label">员工总数</div>
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>

          <el-table v-loading="statsLoading" :data="salaryStatsList" border stripe style="margin-top: 20px">
            <el-table-column prop="staffName" label="员工姓名" width="120" />
            <el-table-column prop="baseSalary" label="基本工资" width="100" />
            <el-table-column prop="performanceSalary" label="绩效" width="100" />
            <el-table-column prop="commission" label="佣金" width="100" />
            <el-table-column prop="totalEarnings" label="应发合计" width="100" />
            <el-table-column prop="totalDeductions" label="扣款合计" width="100" />
            <el-table-column prop="actualSalary" label="实发工资" width="120" />
            <el-table-column label="发放状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.paymentStatus === 'paid' ? 'success' : 'warning'">
                  {{ row.paymentStatus === 'paid' ? '已发放' : '未发放' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="performanceDialogVisible" title="绩效考核" width="700px">
      <el-form :model="performanceEvaluateForm" label-width="120px">
        <el-form-item label="员工">
          <el-select v-model="performanceEvaluateForm.staffId" placeholder="请选择员工" style="width: 100%">
            <el-option
              v-for="staff in staffList"
              :key="staff.id"
              :label="staff.name"
              :value="staff.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="考核月份">
          <el-date-picker
            v-model="performanceEvaluateForm.month"
            type="month"
            placeholder="选择月份"
            value-format="YYYY-MM"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="KPI 得分">
          <el-input-number v-model="performanceEvaluateForm.kpiScore" :min="0" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="工作质量">
          <el-input-number v-model="performanceEvaluateForm.workQuality" :min="0" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="工作效率">
          <el-input-number v-model="performanceEvaluateForm.workEfficiency" :min="0" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="工作态度">
          <el-input-number v-model="performanceEvaluateForm.workAttitude" :min="0" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="团队协作">
          <el-input-number v-model="performanceEvaluateForm.teamwork" :min="0" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="客户满意度">
          <el-input-number v-model="performanceEvaluateForm.customerSatisfaction" :min="0" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="评语">
          <el-input v-model="performanceEvaluateForm.comment" type="textarea" :rows="3" placeholder="请输入评语" />
        </el-form-item>
        <el-form-item label="改进计划">
          <el-input v-model="performanceEvaluateForm.improvementPlan" type="textarea" :rows="3" placeholder="请输入改进计划" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="performanceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmEvaluatePerformance">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Download, Edit, Money, Coin, TrendCharts, DocumentChecked } from '@element-plus/icons-vue'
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
    ElMessage.error('获取员工列表失败')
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
    ElMessage.error('获取薪资列表失败')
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
    ElMessage.error('获取绩效列表失败')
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
    ElMessage.error('获取薪资统计失败')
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
  ElMessage.info('批量生成薪资功能')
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
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const handleEvaluatePerformance = () => {
  performanceEvaluateForm.month = performanceForm.month
  performanceDialogVisible.value = true
}

const confirmEvaluatePerformance = async () => {
  if (!performanceEvaluateForm.staffId || !performanceEvaluateForm.month) {
    ElMessage.warning('请选择员工和月份')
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
    ElMessage.success('考核成功')
    performanceDialogVisible.value = false
    fetchPerformance()
  } catch (error) {
    ElMessage.error('考核失败')
  }
}

const handleViewSalary = (row: any) => {
  ElMessageBox.alert(`
    <div>员工：${row.staffName}</div>
    <div>月份：${row.month}</div>
    <div>基本工资：¥${row.baseSalary}</div>
    <div>绩效工资：¥${row.performanceSalary}</div>
    <div>佣金：¥${row.commission}</div>
    <div>加班费：¥${row.overtimePay}</div>
    <div>奖金：¥${row.bonus}</div>
    <div>扣款：¥${row.deduction}</div>
    <div>考勤扣款：¥${row.attendanceDeduction}</div>
    <div>个税：¥${row.tax}</div>
    <div>社保：¥${row.socialSecurity}</div>
    <div>公积金：¥${row.housingFund}</div>
    <div><strong>实发工资：¥${row.actualSalary}</strong></div>
  `, '薪资详情', {
    dangerouslyUseHTMLString: true
  })
}

const handleEditSalary = (row: any) => {
  ElMessage.info('编辑薪资功能')
}

const handleApproveSalary = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要审批通过该薪资吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await approveSalary(row.id)
    ElMessage.success('审批成功')
    fetchSalary()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('审批失败')
    }
  }
}

const handlePaySalary = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要发放该薪资吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await paySalary(row.id, {
      paymentDate: new Date().toISOString().slice(0, 10),
      paymentMethod: 'bank_transfer'
    })
    ElMessage.success('发放成功')
    fetchSalary()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('发放失败')
    }
  }
}

const handleViewPerformance = (row: any) => {
  ElMessageBox.alert(`
    <div>员工：${row.staffName}</div>
    <div>月份：${row.month}</div>
    <div>KPI 得分：${row.kpiScore}</div>
    <div>工作质量：${row.workQuality}</div>
    <div>工作效率：${row.workEfficiency}</div>
    <div>工作态度：${row.workAttitude}</div>
    <div>团队协作：${row.teamwork}</div>
    <div>客户满意度：${row.customerSatisfaction}</div>
    <div><strong>总分：${row.totalScore}</strong></div>
    <div><strong>评级：${row.rating}</strong></div>
    <div>评语：${row.comment || '-'}</div>
    <div>改进计划：${row.improvementPlan || '-'}</div>
  `, '绩效详情', {
    dangerouslyUseHTMLString: true
  })
}

const handleConfirmPerformance = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要确认该绩效吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await confirmPerformance(row.id)
    ElMessage.success('确认成功')
    fetchPerformance()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('确认失败')
    }
  }
}

const getSalaryStatusType = (status: string) => {
  const map: Record<string, string> = {
    draft: 'info',
    pending: 'warning',
    approved: 'success',
    paid: '',
    cancelled: 'danger'
  }
  return map[status] || ''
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
    S: 'danger',
    A: 'success',
    B: '',
    C: 'warning',
    D: 'danger'
  }
  return map[rating] || ''
}

onMounted(() => {
  fetchStaffList()
  fetchSalary()
  fetchSalaryStats()
})
</script>

<style scoped lang="scss">
.salary-container {
  padding: 20px;

  .search-card {
    margin-bottom: 20px;

    .el-form {
      .el-form-item {
        margin-bottom: 0;
        margin-right: 20px;
      }
    }
  }

  .table-card {
    .table-header {
      margin-bottom: 20px;
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .stats-cards {
    margin-bottom: 20px;

    .stat-card {
      display: flex;
      align-items: center;
      gap: 15px;

      .stat-icon {
        width: 60px;
        height: 60px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 28px;
      }

      .stat-info {
        flex: 1;

        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #303133;
          margin-bottom: 5px;
        }

        .stat-label {
          font-size: 14px;
          color: #909399;
        }
      }
    }
  }
}
</style>
