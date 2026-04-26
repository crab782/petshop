<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElTable, ElTableColumn, ElTag, ElButton, ElInput, ElSelect, ElOption, ElPagination, ElDialog, ElForm, ElFormItem, ElSwitch, ElCard, ElRow, ElCol, ElBadge } from 'element-plus'
import { Search, Refresh, Bell, View, Check, Close, Setting } from '@element-plus/icons-vue'
import { getTradeWarningRecords, markWarningRecordAsRead, handleWarningRecord, type TradeWarningRecord } from '@/api/risk/transaction-control'

const loading = ref(false)
const configDialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentRecord = ref<TradeWarningRecord | null>(null)
const handleForm = ref({
  handleResult: ''
})

const searchForm = ref({
  keyword: '',
  warningLevel: '',
  warningType: '',
  status: '',
  startDate: '',
  endDate: ''
})

const pagination = ref({
  page: 0,
  pageSize: 20,
  total: 0
})

const warningList = ref<TradeWarningRecord[]>([])
const warningConfigs = ref<any[]>([])
let refreshTimer: NodeJS.Timeout | null = null
const unreadCount = ref(0)

const warningLevelOptions = [
  { value: 'low', label: '低级别', color: 'success' },
  { value: 'medium', label: '中级别', color: 'warning' },
  { value: 'high', label: '高级别', color: 'danger' }
]

const warningTypeOptions = [
  { value: 'large_amount', label: '大额交易' },
  { value: 'frequent_trade', label: '频繁交易' },
  { value: 'abnormal_time', label: '异常时间' },
  { value: 'abnormal_location', label: '异常地点' },
  { value: 'risk_user', label: '风险用户' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'unread', label: '未读' },
  { value: 'read', label: '已读' },
  { value: 'handled', label: '已处理' }
]

const getWarningLevelColor = (level: string) => {
  const colors: Record<string, string> = {
    low: 'success',
    medium: 'warning',
    high: 'danger'
  }
  return colors[level] || 'info'
}

const getWarningLevelText = (level: string) => {
  const texts: Record<string, string> = {
    low: '低级别',
    medium: '中级别',
    high: '高级别'
  }
  return texts[level] || '未知'
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    unread: 'danger',
    read: 'primary',
    handled: 'success'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    unread: '未读',
    read: '已读',
    handled: '已处理'
  }
  return texts[status] || '未知'
}

const fetchWarningList = async () => {
  try {
    loading.value = true
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.value.keyword,
      warningLevel: searchForm.value.warningLevel,
      warningType: searchForm.value.warningType,
      status: searchForm.value.status,
      startDate: searchForm.value.startDate,
      endDate: searchForm.value.endDate
    }
    
    const response = await getTradeWarningRecords(params as any)
    warningList.value = response.data || []
    pagination.value.total = response.data?.length || 0
    
    unreadCount.value = warningList.value.filter(item => item.status === 'unread').length
  } catch (error) {
    ElMessage.error('获取预警列表失败')
    console.error('Error fetching warning list:', error)
  } finally {
    loading.value = false
  }
}

const fetchWarningConfigs = async () => {
  warningConfigs.value = [
    { id: 1, warningName: '大额交易预警', warningType: 'large_amount', threshold: 10000, enabled: true },
    { id: 2, warningName: '频繁交易预警', warningType: 'frequent_trade', threshold: 10, enabled: true },
    { id: 3, warningName: '异常时间交易预警', warningType: 'abnormal_time', threshold: 1, enabled: false },
    { id: 4, warningName: '风险用户交易预警', warningType: 'risk_user', threshold: 1, enabled: true }
  ]
}

const handleSearch = () => {
  pagination.value.page = 0
  fetchWarningList()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    warningLevel: '',
    warningType: '',
    status: '',
    startDate: '',
    endDate: ''
  }
  pagination.value.page = 0
  fetchWarningList()
}

const handlePageChange = (page: number) => {
  pagination.value.page = page - 1
  fetchWarningList()
}

const handlePageSizeChange = (pageSize: number) => {
  pagination.value.pageSize = pageSize
  pagination.value.page = 0
  fetchWarningList()
}

const handleMarkAsRead = async (record: TradeWarningRecord) => {
  try {
    await markWarningRecordAsRead(record.id)
    ElMessage.success('已标记为已读')
    fetchWarningList()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error marking as read:', error)
  }
}

const handleViewDetail = (record: TradeWarningRecord) => {
  currentRecord.value = record
  handleForm.value = {
    handleResult: ''
  }
  handleDialogVisible.value = true
  
  if (record.status === 'unread') {
    handleMarkAsRead(record)
  }
}

const handleConfirmWarning = async () => {
  if (!currentRecord.value) return
  
  if (!handleForm.value.handleResult.trim()) {
    ElMessage.warning('请填写处理结果')
    return
  }

  try {
    await handleWarningRecord(currentRecord.value.id, handleForm.value)
    ElMessage.success('处理成功')
    handleDialogVisible.value = false
    fetchWarningList()
  } catch (error) {
    ElMessage.error('处理失败')
    console.error('Error handling warning:', error)
  }
}

const handleIgnoreWarning = async (record: TradeWarningRecord) => {
  try {
    await handleWarningRecord(record.id, {
      handleResult: '忽略该预警'
    })
    ElMessage.success('已忽略预警')
    fetchWarningList()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error ignoring warning:', error)
  }
}

const handleToggleConfig = async (config: any) => {
  try {
    ElMessage.success(config.enabled ? '已启用' : '已禁用')
    fetchWarningConfigs()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error toggling config:', error)
  }
}

const handleBatchMarkAsRead = async () => {
  try {
    const unreadRecords = warningList.value.filter(item => item.status === 'unread')
    for (const record of unreadRecords) {
      await markWarningRecordAsRead(record.id)
    }
    ElMessage.success(`已标记 ${unreadRecords.length} 条预警为已读`)
    fetchWarningList()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error batch marking as read:', error)
  }
}

const startAutoRefresh = () => {
  refreshTimer = setInterval(() => {
    fetchWarningList()
  }, 30000)
}

const handleDialogClose = () => {
  currentRecord.value = null
  handleForm.value = {
    handleResult: ''
  }
}

onMounted(() => {
  fetchWarningList()
  fetchWarningConfigs()
  startAutoRefresh()
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
})
</script>

<template>
  <div class="abnormal-warning-page">
    <el-row :gutter="16" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon bg-blue-500/20">
              <i class="fa fa-bell text-blue-500 text-2xl"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ warningList.length }}</div>
              <div class="stat-label">总预警数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <el-badge :value="unreadCount" :hidden="unreadCount === 0" class="stat-badge">
              <div class="stat-icon bg-red-500/20">
                <i class="fa fa-exclamation-triangle text-red-500 text-2xl"></i>
              </div>
            </el-badge>
            <div class="stat-info">
              <div class="stat-value">{{ unreadCount }}</div>
              <div class="stat-label">未读预警</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon bg-orange-500/20">
              <i class="fa fa-exclamation-circle text-orange-500 text-2xl"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ warningList.filter(item => item.warningLevel === 'high').length }}</div>
              <div class="stat-label">高级别预警</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon bg-green-500/20">
              <i class="fa fa-check-circle text-green-500 text-2xl"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ warningList.filter(item => item.status === 'handled').length }}</div>
              <div class="stat-label">已处理预警</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="search-card">
      <div class="search-form">
        <div class="search-row">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索预警内容"
            prefix-icon="Search"
            clearable
            style="width: 300px"
            @keyup.enter="handleSearch"
          />
          <el-select
            v-model="searchForm.warningType"
            placeholder="预警类型"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in warningTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <el-select
            v-model="searchForm.warningLevel"
            placeholder="预警级别"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="option in warningLevelOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <el-select
            v-model="searchForm.status"
            placeholder="处理状态"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </div>
        <div class="search-row">
          <el-input
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            style="width: 180px"
          />
          <span class="date-separator">至</span>
          <el-input
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            style="width: 180px"
          />
          <div class="search-actions">
            <el-button type="primary" :icon="Search" @click="handleSearch">
              搜索
            </el-button>
            <el-button :icon="Refresh" @click="handleReset">
              重置
            </el-button>
            <el-button type="success" :icon="Refresh" @click="fetchWarningList">
              刷新
            </el-button>
            <el-button type="warning" :icon="Bell" @click="handleBatchMarkAsRead" :disabled="unreadCount === 0">
              批量已读
            </el-button>
            <el-button :icon="Setting" @click="configDialogVisible = true">
              预警配置
            </el-button>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="hover" class="table-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <h2 class="card-title">预警列表</h2>
          <div class="header-actions">
            <el-tag type="info">
              共 {{ pagination.total }} 条记录
            </el-tag>
          </div>
        </div>
      </template>

      <el-table
        :data="warningList"
        style="width: 100%"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
        row-class-name="warning-row"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="warningType" label="预警类型" width="140">
          <template #default="{ row }">
            <el-tag size="small">
              {{ warningTypeOptions.find(opt => opt.value === row.warningType)?.label || row.warningType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warningLevel" label="预警级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getWarningLevelColor(row.warningLevel)" size="small">
              {{ getWarningLevelText(row.warningLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="triggerValue" label="触发值" width="100">
          <template #default="{ row }">
            <span class="trigger-value">{{ row.triggerValue }}</span>
            <span class="threshold-text">(阈值：{{ row.threshold }})</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="触发时间" width="160" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status !== 'handled'"
              type="success"
              link
              size="small"
              :icon="Check"
              @click="handleConfirmWarningFromList(row)"
            >
              处理
            </el-button>
            <el-button
              v-if="row.status === 'unread'"
              type="info"
              link
              size="small"
              :icon="Bell"
              @click="handleMarkAsRead(row)"
            >
              已读
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="handleDialogVisible"
      title="预警详情"
      width="800px"
      @close="handleDialogClose"
    >
      <div v-if="currentRecord" class="warning-detail">
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="预警 ID">
            {{ currentRecord.id }}
          </el-descriptions-item>
          <el-descriptions-item label="预警配置 ID">
            {{ currentRecord.warningConfigId }}
          </el-descriptions-item>
          <el-descriptions-item label="预警类型">
            <el-tag size="small">
              {{ warningTypeOptions.find(opt => opt.value === currentRecord.warningType)?.label || currentRecord.warningType }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="预警级别">
            <el-tag :type="getWarningLevelColor(currentRecord.warningLevel)" size="small">
              {{ getWarningLevelText(currentRecord.warningLevel) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="触发值">
            <span class="trigger-value">{{ currentRecord.triggerValue }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="阈值">
            {{ currentRecord.threshold }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentRecord.status)" size="small">
              {{ getStatusText(currentRecord.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="触发时间">
            {{ currentRecord.createTime }}
          </el-descriptions-item>
          <el-descriptions-item label="相关数据" :span="2">
            {{ currentRecord.relatedData || '暂无数据' }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="handle-section" v-if="currentRecord.status !== 'handled'">
          <h3>处理操作</h3>
          <el-form :model="handleForm" label-width="100px">
            <el-form-item label="处理结果" required>
              <el-input
                v-model="handleForm.handleResult"
                type="textarea"
                :rows="3"
                placeholder="请输入处理结果说明"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleConfirmWarning">
                确认处理
              </el-button>
              <el-button type="info" @click="handleIgnoreWarning(currentRecord)">
                忽略预警
              </el-button>
              <el-button @click="handleDialogVisible = false">
                取消
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-dialog>

    <el-dialog
      v-model="configDialogVisible"
      title="预警配置管理"
      width="900px"
    >
      <div class="config-content">
        <el-alert
          title="配置预警规则，当交易数据达到阈值时将触发预警通知"
          type="info"
          :closable="false"
          show-icon
          class="config-alert"
        />
        
        <el-table :data="warningConfigs" style="width: 100%; margin-top: 16px;">
          <el-table-column prop="warningName" label="预警名称" min-width="180" />
          <el-table-column prop="warningType" label="预警类型" width="140">
            <template #default="{ row }">
              <el-tag size="small">
                {{ warningTypeOptions.find(opt => opt.value === row.warningType)?.label || row.warningType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="threshold" label="阈值" width="100" />
          <el-table-column prop="enabled" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.enabled ? 'success' : 'info'" size="small">
                {{ row.enabled ? '已启用' : '已禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-switch
                v-model="row.enabled"
                @change="handleToggleConfig(row)"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.abnormal-warning-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stats-row {
  margin-bottom: 8px;
}

.stat-card {
  border-radius: 8px;
  overflow: hidden;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-badge {
  display: inline-block;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333333;
  line-height: 1;
}

.stat-label {
  font-size: 13px;
  color: #999999;
  margin-top: 4px;
}

.search-card {
  border-radius: 8px;
  overflow: hidden;
}

.search-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-row {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.date-separator {
  color: #999999;
  font-size: 14px;
}

.search-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.table-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.trigger-value {
  font-weight: 600;
  color: #F56C6C;
}

.threshold-text {
  font-size: 12px;
  color: #999999;
  margin-left: 4px;
}

.warning-detail {
  padding: 16px 0;
}

.handle-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e0e0e0;
}

.handle-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 16px 0;
}

.config-content {
  padding: 8px 0;
}

.config-alert {
  margin-bottom: 16px;
}

:deep(.warning-row.unread) {
  background-color: #fef0f0;
}
</style>
