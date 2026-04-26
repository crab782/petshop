<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, View, Warning, CircleCheck, CircleClose } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getRiskUsers,
  getRiskStats,
  recordViolation,
  getViolationRecords,
  getUserViolations,
  updateViolationStatus,
  adjustRiskLevel
} from '@/api/admin/crm'
import type { CRMUser, RiskStats, ViolationRecord, UserListParams } from '@/api/admin/crm'

const loading = ref(false)
const riskUsers = ref<CRMUser[]>([])
const riskStats = ref<RiskStats | null>(null)
const selectedUsers = ref<CRMUser[]>([])

const searchForm = reactive({
  keyword: '',
  riskLevel: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const violationDialogVisible = ref(false)
const currentUserId = ref<number | null>(null)
const currentUsername = ref('')
const userViolations = ref<ViolationRecord[]>([])
const violationForm = reactive({
  userId: 0,
  type: 'other' as 'spam' | 'fraud' | 'abuse' | 'cancel' | 'other',
  description: '',
  level: 'warning' as 'warning' | 'minor' | 'serious' | 'critical',
  penalty: ''
})

const riskChartRef = ref<HTMLElement | null>(null)
let riskChart: echarts.ECharts | null = null

const riskLevelOptions = [
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'medium' },
  { label: '低风险', value: 'low' }
]

const violationTypeOptions = [
  { label: '垃圾信息', value: 'spam' },
  { label: '欺诈行为', value: 'fraud' },
  { label: '恶意行为', value: 'abuse' },
  { label: '恶意取消', value: 'cancel' },
  { label: '其他', value: 'other' }
]

const violationLevelOptions = [
  { label: '警告', value: 'warning' },
  { label: '轻微', value: 'minor' },
  { label: '严重', value: 'serious' },
  { label: '危急', value: 'critical' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadRiskUsers()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.riskLevel = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadRiskUsers()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadRiskUsers()
}

const handleSelectionChange = (selection: CRMUser[]) => {
  selectedUsers.value = selection
}

const loadRiskUsers = async () => {
  loading.value = true
  try {
    const params: UserListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      riskLevel: searchForm.riskLevel || undefined
    }
    
    const response = await getRiskUsers(params)
    riskUsers.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    ElMessage.error('加载风险用户列表失败')
    console.error('Error loading risk users:', error)
  } finally {
    loading.value = false
  }
}

const loadRiskStats = async () => {
  try {
    riskStats.value = await getRiskStats()
    await nextTick()
    initRiskChart()
  } catch (error) {
    console.error('Error loading risk stats:', error)
  }
}

const initRiskChart = () => {
  if (!riskChartRef.value || !riskStats.value) return
  
  if (riskChart) {
    riskChart.dispose()
  }
  riskChart = echarts.init(riskChartRef.value)
  
  const option: EChartsOption = {
    title: {
      text: '风险用户趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['高风险', '中风险', '低风险'],
      bottom: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: riskStats.value.riskTrend.map(item => item.date)
    },
    yAxis: {
      type: 'value',
      name: '用户数'
    },
    series: [
      {
        name: '高风险',
        type: 'line',
        stack: 'Total',
        data: riskStats.value.riskTrend.map(item => item.highRisk),
        itemStyle: {
          color: '#F56C6C'
        },
        areaStyle: {
          opacity: 0.3
        }
      },
      {
        name: '中风险',
        type: 'line',
        stack: 'Total',
        data: riskStats.value.riskTrend.map(item => item.mediumRisk),
        itemStyle: {
          color: '#E6A23C'
        },
        areaStyle: {
          opacity: 0.3
        }
      },
      {
        name: '低风险',
        type: 'line',
        stack: 'Total',
        data: riskStats.value.riskTrend.map(item => item.lowRisk),
        itemStyle: {
          color: '#67C23A'
        },
        areaStyle: {
          opacity: 0.3
        }
      }
    ]
  }
  
  riskChart.setOption(option)
  
  window.addEventListener('resize', () => {
    riskChart?.resize()
  })
}

const handleViewDetail = (user: CRMUser) => {
  currentUserId.value = user.id
  currentUsername.value = user.username
  loadUserViolations(user.id)
  violationDialogVisible.value = true
}

const loadUserViolations = async (userId: number) => {
  try {
    userViolations.value = await getUserViolations(userId)
  } catch (error) {
    console.error('Error loading user violations:', error)
  }
}

const handleRecordViolation = () => {
  if (!currentUserId.value) return
  
  violationForm.userId = currentUserId.value
  violationForm.type = 'other'
  violationForm.description = ''
  violationForm.level = 'warning'
  violationForm.penalty = ''
  
  ElMessageBox.prompt('请输入违规描述', '记录违规', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'textarea',
    inputPlaceholder: '请详细描述违规行为'
  }).then(async ({ value }) => {
    if (!value) {
      ElMessage.warning('请输入违规描述')
      return
    }
    
    try {
      await recordViolation({
        userId: violationForm.userId,
        type: violationForm.type,
        description: value,
        level: violationForm.level
      })
      ElMessage.success('违规记录成功')
      loadUserViolations(currentUserId.value!)
      loadRiskStats()
    } catch (error) {
      ElMessage.error('记录违规失败')
      console.error('Error recording violation:', error)
    }
  }).catch(() => {})
}

const handleAdjustRiskLevel = async (user: CRMUser, newLevel: 'low' | 'medium' | 'high') => {
  try {
    await ElMessageBox.confirm(
      `确定要将用户 "${user.username}" 的风险等级调整为${newLevel === 'high' ? '高' : newLevel === 'medium' ? '中' : '低'}风险吗？`,
      '调整风险等级',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await adjustRiskLevel(user.id, newLevel)
    ElMessage.success('调整成功')
    await loadRiskUsers()
    await loadRiskStats()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('调整失败')
      console.error('Error adjusting risk level:', error)
    }
  }
}

const handleProcessViolation = async (violation: ViolationRecord) => {
  const penalty = prompt('请输入处罚措施:', '')
  if (penalty === null) return
  
  try {
    await updateViolationStatus(violation.id, 'processed', penalty || undefined)
    ElMessage.success('处理成功')
    if (currentUserId.value) {
      loadUserViolations(currentUserId.value)
    }
  } catch (error) {
    ElMessage.error('处理失败')
    console.error('Error processing violation:', error)
  }
}

const getRiskLevelType = (level: string) => {
  const typeMap: Record<string, string> = {
    high: 'danger',
    medium: 'warning',
    low: 'success'
  }
  return typeMap[level] || 'info'
}

const getRiskLevelLabel = (level: string) => {
  const levelMap: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return levelMap[level] || level
}

onMounted(() => {
  loadRiskUsers()
  loadRiskStats()
})

onBeforeUnmount(() => {
  riskChart?.dispose()
})
</script>

<template>
  <div class="risk-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 管理</el-breadcrumb-item>
      <el-breadcrumb-item>风险管理</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 风险统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="风险用户总数" :value="riskStats?.totalRiskUsers || 0">
            <template #prefix>
              <el-icon color="#409EFF"><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="高风险用户" :value="riskStats?.highRiskUsers || 0">
            <template #prefix>
              <el-icon color="#F56C6C"><CircleClose /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="中风险用户" :value="riskStats?.mediumRiskUsers || 0">
            <template #prefix>
              <el-icon color="#E6A23C"><Warning /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="低风险用户" :value="riskStats?.lowRiskUsers || 0">
            <template #prefix>
              <el-icon color="#67C23A"><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
    </el-row>

    <!-- 风险趋势图 -->
    <el-card shadow="hover" class="chart-card">
      <div ref="riskChartRef" style="height: 300px;"></div>
    </el-card>

    <!-- 搜索区域 -->
    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="用户名/手机号"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="风险等级">
          <el-select
            v-model="searchForm.riskLevel"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="opt in riskLevelOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 风险用户列表 -->
    <el-card shadow="hover" class="table-card">
      <div class="selected-info">已选择 {{ selectedUsers.length }} 项</div>

      <el-table
        :data="riskUsers"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="用户 ID" width="80" />
        <el-table-column prop="username" label="用户名" min-width="120" />
        <el-table-column prop="phone" label="手机号" width="130">
          <template #default="{ row }">
            {{ row.phone || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="180">
          <template #default="{ row }">
            {{ row.email || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="风险等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getRiskLevelType(row.riskLevel || 'low')" size="small">
              {{ getRiskLevelLabel(row.riskLevel || 'low') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'" size="small">
              {{ row.status === 'active' ? '正常' : '冻结' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="消费统计" width="120">
          <template #default="{ row }">
            <div>订单：{{ row.orderCount || 0 }}</div>
            <div>金额：¥{{ (row.totalConsumption || 0).toFixed(2) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="注册时间" width="180" />
        
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            
            <el-dropdown trigger="click">
              <el-button size="small" type="warning">
                调整等级
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleAdjustRiskLevel(row, 'low')">
                    调至低风险
                  </el-dropdown-item>
                  <el-dropdown-item @click="handleAdjustRiskLevel(row, 'medium')">
                    调至中风险
                  </el-dropdown-item>
                  <el-dropdown-item @click="handleAdjustRiskLevel(row, 'high')">
                    调至高风险
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            
            <el-button
              v-if="row.status === 'active'"
              type="danger"
              size="small"
              @click="$emit('freeze', row)"
            >
              冻结
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <!-- 违规详情弹窗 -->
    <el-dialog
      v-model="violationDialogVisible"
      :title="`${currentUsername} - 违规管理`"
      width="800px"
    >
      <div class="violation-section">
        <div class="section-header">
          <h4>违规记录</h4>
          <el-button type="primary" size="small" @click="handleRecordViolation">
            记录违规
          </el-button>
        </div>
        
        <el-table :data="userViolations" stripe style="margin-top: 16px;">
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="description" label="描述" min-width="200" />
          <el-table-column prop="level" label="等级" width="80">
            <template #default="{ row }">
              <el-tag :type="getRiskLevelType(row.level)" size="small">
                {{ getRiskLevelLabel(row.level) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 'processed' ? 'success' : 'warning'" size="small">
                {{ row.status === 'pending' ? '待处理' : '已处理' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="penalty" label="处罚" min-width="120" />
          <el-table-column prop="createTime" label="时间" width="160" />
          <el-table-column label="操作" width="80" v-if="userViolations.some(v => v.status === 'pending')">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'pending'"
                type="success"
                size="small"
                @click="handleProcessViolation(row)"
              >
                处理
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.risk-management {
  padding: 0;
}

.stats-row {
  margin-top: 20px;
}

.stat-card {
  text-align: center;
}

.chart-card {
  margin-top: 20px;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.selected-info {
  margin-bottom: 16px;
  color: #909399;
  font-size: 14px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.violation-section {
  margin-top: 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h4 {
  margin: 0;
}
</style>
