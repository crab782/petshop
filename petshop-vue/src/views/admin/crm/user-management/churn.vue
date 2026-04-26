<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, View, Bell, Message, Discount } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getChurnWarnings,
  getChurnStats,
  sendRecall,
  getRecallRecords,
  getUserRecalls,
  updateWarningStatus
} from '@/api/admin/crm'
import type { ChurnWarning, ChurnStats, RecallRecord, ChurnWarningListParams } from '@/api/admin/crm'

const loading = ref(false)
const churnWarnings = ref<ChurnWarning[]>([])
const churnStats = ref<ChurnStats | null>(null)
const selectedWarnings = ref<ChurnWarning[]>([])

const searchForm = reactive({
  keyword: '',
  level: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const recallDialogVisible = ref(false)
const currentWarningId = ref<number | null>(null)
const currentUsername = ref('')
const userRecalls = ref<RecallRecord[]>([])
const recallForm = reactive({
  warningId: 0,
  channel: 'sms' as 'sms' | 'email' | 'wechat' | 'phone',
  content: '',
  couponId: undefined as number | undefined
})

const recallChartRef = ref<HTMLElement | null>(null)
let recallChart: echarts.ECharts | null = null

const levelOptions = [
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'medium' },
  { label: '低风险', value: 'low' }
]

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '已联系', value: 'contacted' },
  { label: '已召回', value: 'recalled' },
  { label: '已忽略', value: 'ignored' }
]

const channelOptions = [
  { label: '短信', value: 'sms' },
  { label: '邮件', value: 'email' },
  { label: '微信', value: 'wechat' },
  { label: '电话', value: 'phone' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadChurnWarnings()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.level = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadChurnWarnings()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadChurnWarnings()
}

const handleSelectionChange = (selection: ChurnWarning[]) => {
  selectedWarnings.value = selection
}

const loadChurnWarnings = async () => {
  loading.value = true
  try {
    const params: ChurnWarningListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      level: searchForm.level || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getChurnWarnings(params)
    churnWarnings.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    ElMessage.error('加载流失预警列表失败')
    console.error('Error loading churn warnings:', error)
  } finally {
    loading.value = false
  }
}

const loadChurnStats = async () => {
  try {
    churnStats.value = await getChurnStats()
    await nextTick()
    initRecallChart()
  } catch (error) {
    console.error('Error loading churn stats:', error)
  }
}

const initRecallChart = () => {
  if (!recallChartRef.value || !churnStats.value) return
  
  if (recallChart) {
    recallChart.dispose()
  }
  recallChart = echarts.init(recallChartRef.value)
  
  const option: EChartsOption = {
    title: {
      text: '流失率趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['流失用户数', '流失率 (%)'],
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
      data: churnStats.value.churnTrend.map(item => item.date)
    },
    yAxis: [
      {
        type: 'value',
        name: '用户数',
        position: 'left'
      },
      {
        type: 'value',
        name: '流失率 (%)',
        position: 'right',
        axisLabel: {
          formatter: '{value}%'
        }
      }
    ],
    series: [
      {
        name: '流失用户数',
        type: 'bar',
        data: churnStats.value.churnTrend.map(item => item.churnCount),
        itemStyle: {
          color: '#F56C6C'
        }
      },
      {
        name: '流失率 (%)',
        type: 'line',
        yAxisIndex: 1,
        data: churnStats.value.churnTrend.map(item => item.churnRate),
        itemStyle: {
          color: '#E6A23C'
        }
      }
    ]
  }
  
  recallChart.setOption(option)
  
  window.addEventListener('resize', () => {
    recallChart?.resize()
  })
}

const handleSendRecall = (warning: ChurnWarning) => {
  currentWarningId.value = warning.id
  currentUsername.value = warning.username
  recallForm.warningId = warning.id
  recallForm.channel = 'sms'
  recallForm.content = ''
  recallForm.couponId = undefined
  recallDialogVisible.value = true
  
  // 加载用户的召回记录
  loadUserRecalls(warning.userId)
}

const loadUserRecalls = async (userId: number) => {
  try {
    userRecalls.value = await getUserRecalls(userId)
  } catch (error) {
    console.error('Error loading user recalls:', error)
  }
}

const handleSubmitRecall = async () => {
  if (!currentWarningId.value) return
  
  try {
    await sendRecall({
      warningId: recallForm.warningId,
      channel: recallForm.channel,
      content: recallForm.content || undefined,
      couponId: recallForm.couponId
    })
    
    ElMessage.success('召回消息发送成功')
    recallDialogVisible.value = false
    await loadChurnWarnings()
    await loadChurnStats()
  } catch (error) {
    ElMessage.error('发送召回消息失败')
    console.error('Error sending recall:', error)
  }
}

const handleUpdateStatus = async (warning: ChurnWarning, status: 'contacted' | 'recalled' | 'ignored') => {
  const statusMap: Record<string, string> = {
    contacted: '已联系',
    recalled: '已召回',
    ignored: '已忽略'
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要将 "${warning.username}" 的状态标记为${statusMap[status]}吗？`,
      '更新状态',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await updateWarningStatus(warning.id, status)
    ElMessage.success('状态更新成功')
    await loadChurnWarnings()
    await loadChurnStats()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('状态更新失败')
      console.error('Error updating status:', error)
    }
  }
}

const handleViewRecallRecords = (warning: ChurnWarning) => {
  currentWarningId.value = warning.id
  currentUsername.value = warning.username
  loadUserRecalls(warning.userId)
  recallDialogVisible.value = true
}

const getLevelType = (level: string) => {
  const typeMap: Record<string, string> = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return typeMap[level] || 'info'
}

const getLevelLabel = (level: string) => {
  const levelMap: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return levelMap[level] || level
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'warning',
    contacted: 'primary',
    recalled: 'success',
    ignored: 'info'
  }
  return typeMap[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待处理',
    contacted: '已联系',
    recalled: '已召回',
    ignored: '已忽略'
  }
  return statusMap[status] || status
}

const getChannelLabel = (channel: string) => {
  const channelMap: Record<string, string> = {
    sms: '短信',
    email: '邮件',
    wechat: '微信',
    phone: '电话'
  }
  return channelMap[channel] || channel
}

const getRecallStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    sent: 'info',
    delivered: 'primary',
    opened: 'success',
    clicked: 'success',
    converted: 'success',
    failed: 'danger'
  }
  return typeMap[status] || 'info'
}

const getRecallStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    sent: '已发送',
    delivered: '已送达',
    opened: '已打开',
    clicked: '已点击',
    converted: '已转化',
    failed: '失败'
  }
  return statusMap[status] || status
}

onMounted(() => {
  loadChurnWarnings()
  loadChurnStats()
})

onBeforeUnmount(() => {
  recallChart?.dispose()
})
</script>

<template>
  <div class="churn-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 管理</el-breadcrumb-item>
      <el-breadcrumb-item>流失预警</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 流失统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="流失用户总数" :value="churnStats?.totalChurnUsers || 0">
            <template #suffix>人</template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="当前流失率" :value="churnStats?.churnRate || 0" precision="2">
            <template #suffix>%</template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="本月流失率" :value="churnStats?.monthChurnRate || 0" precision="2">
            <template #suffix>%</template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <el-statistic title="召回成功率" :value="churnStats?.recallStats?.recallRate || 0" precision="2">
            <template #suffix>%</template>
          </el-statistic>
        </el-card>
      </el-col>
    </el-row>

    <!-- 流失趋势图 -->
    <el-card shadow="hover" class="chart-card">
      <div ref="recallChartRef" style="height: 300px;"></div>
    </el-card>

    <!-- 搜索区域 -->
    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="用户名/手机号/邮箱"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="预警等级">
          <el-select
            v-model="searchForm.level"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="opt in levelOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="opt in statusOptions"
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

    <!-- 流失预警列表 -->
    <el-card shadow="hover" class="table-card">
      <div class="selected-info">已选择 {{ selectedWarnings.length }} 项</div>

      <el-table
        :data="churnWarnings"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="预警 ID" width="80" />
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
        <el-table-column label="预警等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.level)" size="small">
              {{ getLevelLabel(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="流失指标" width="180">
          <template #default="{ row }">
            <div>未登录：{{ row.lastLoginDays }}天</div>
            <div>未下单：{{ row.lastOrderDays }}天</div>
            <div>消费下降：{{ row.consumptionDecline }}%</div>
          </template>
        </el-table-column>
        <el-table-column label="召回情况" width="120">
          <template #default="{ row }">
            <div>召回次数：{{ row.recallCount }}</div>
            <div v-if="row.lastRecallTime">最近：{{ row.lastRecallTime }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="预警时间" width="180" />
        
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="Bell"
              @click="handleSendRecall(row)"
            >
              召回
            </el-button>
            
            <el-dropdown trigger="click">
              <el-button size="small" type="success">
                标记状态
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleUpdateStatus(row, 'contacted')">
                    已联系
                  </el-dropdown-item>
                  <el-dropdown-item @click="handleUpdateStatus(row, 'recalled')">
                    已召回
                  </el-dropdown-item>
                  <el-dropdown-item @click="handleUpdateStatus(row, 'ignored')">
                    已忽略
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            
            <el-button
              size="small"
              :icon="View"
              @click="handleViewRecallRecords(row)"
            >
              记录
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

    <!-- 召回管理弹窗 -->
    <el-dialog
      v-model="recallDialogVisible"
      :title="`${currentUsername} - 召回管理`"
      width="900px"
    >
      <el-tabs>
        <el-tab-pane label="发送召回">
          <el-form :model="recallForm" label-width="100px">
            <el-form-item label="召回渠道">
              <el-radio-group v-model="recallForm.channel">
                <el-radio
                  v-for="channel in channelOptions"
                  :key="channel.value"
                  :label="channel.value"
                >
                  {{ channel.label }}
                </el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="召回内容">
              <el-input
                v-model="recallForm.content"
                type="textarea"
                :rows="4"
                placeholder="请输入召回消息内容，留空则使用默认模板"
              />
            </el-form-item>
            
            <el-form-item label="优惠券">
              <el-select
                v-model="recallForm.couponId"
                placeholder="选择优惠券（可选）"
                clearable
                style="width: 300px"
              >
                <el-option label="无优惠券" :value="undefined" />
                <el-option label="满 100 减 20" :value="1" />
                <el-option label="满 200 减 50" :value="2" />
                <el-option label="8 折优惠券" :value="3" />
              </el-select>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="handleSubmitRecall">
                <el-icon><Message /></el-icon> 发送召回消息
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="召回记录">
          <el-table :data="userRecalls" stripe>
            <el-table-column prop="channel" label="渠道" width="80">
              <template #default="{ row }">
                {{ getChannelLabel(row.channel) }}
              </template>
            </el-table-column>
            <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
            <el-table-column prop="couponName" label="优惠券" width="120">
              <template #default="{ row }">
                <el-tag v-if="row.couponName" size="small" type="success">
                  <el-icon><Discount /></el-icon> {{ row.couponName }}
                </el-tag>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getRecallStatusType(row.status)" size="small">
                  {{ getRecallStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="sendTime" label="发送时间" width="180" />
            <el-table-column prop="convertTime" label="转化时间" width="180">
              <template #default="{ row }">
                {{ row.convertTime || '-' }}
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<style scoped>
.churn-management {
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
</style>
