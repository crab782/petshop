<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

interface AuditLog {
  id: number
  operator: string
  operatorId: number
  action: string
  targetType: string
  targetId?: number
  detail: string
  ipAddress: string
  createdAt: string
}

const loading = ref(false)
const statsLoading = ref(false)
const detailDialogVisible = ref(false)
const currentLog = ref<AuditLog | null>(null)

const searchForm = reactive({
  operator: '',
  action: '',
  targetType: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 0,
  pageSize: 10,
  total: 0
})

const tableData = ref<AuditLog[]>([])
const stats = ref({
  total: 0,
  today: 0,
  thisWeek: 0,
  thisMonth: 0
})

const actionTypeOptions = [
  { value: 'create', label: '创建' },
  { value: 'update', label: '更新' },
  { value: 'delete', label: '删除' },
  { value: 'query', label: '查询' },
  { value: 'export', label: '导出' },
  { value: 'import', label: '导入' },
  { value: 'audit', label: '审核' },
  { value: 'approve', label: '批准' },
  { value: 'reject', label: '拒绝' },
  { value: 'other', label: '其他' }
]

const targetTypeOptions = [
  { value: 'sensitive_word', label: '敏感词' },
  { value: 'image', label: '图片' },
  { value: 'brush_order', label: '刷单订单' },
  { value: 'price', label: '价格' },
  { value: 'rule', label: '规则' },
  { value: 'user', label: '用户' },
  { value: 'merchant', label: '商家' },
  { value: 'product', label: '商品' },
  { value: 'service', label: '服务' },
  { value: 'other', label: '其他' }
]

const fetchAuditLogs = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.page.toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.operator && { operator: searchForm.operator }),
      ...(searchForm.action && { action: searchForm.action }),
      ...(searchForm.targetType && { targetType: searchForm.targetType }),
      ...(searchForm.startDate && { startDate: searchForm.startDate }),
      ...(searchForm.endDate && { endDate: searchForm.endDate })
    })
    
    const response = await fetch(`/api/risk-control/audit-logs?${params}`)
    if (!response.ok) throw new Error('获取日志列表失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    ElMessage.error('获取日志列表失败')
    console.error('Error fetching audit logs:', error)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  statsLoading.value = true
  try {
    const response = await fetch('/api/risk-control/audit-logs/stats')
    if (!response.ok) throw new Error('获取统计数据失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      stats.value = data.data
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
  } finally {
    statsLoading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 0
  fetchAuditLogs()
}

const handleReset = () => {
  searchForm.operator = ''
  searchForm.action = ''
  searchForm.targetType = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  pagination.page = 0
  fetchAuditLogs()
}

const handleViewDetail = (row: AuditLog) => {
  currentLog.value = row
  detailDialogVisible.value = true
}

const handleExport = async () => {
  try {
    const response = await fetch('/api/risk-control/audit-logs/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(searchForm.operator && { operator: searchForm.operator }),
        ...(searchForm.action && { action: searchForm.action }),
        ...(searchForm.targetType && { targetType: searchForm.targetType }),
        ...(searchForm.startDate && { startDate: searchForm.startDate }),
        ...(searchForm.endDate && { endDate: searchForm.endDate })
      })
    })
    
    if (!response.ok) throw new Error('导出失败')
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `风控日志_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
    console.error('Error exporting:', error)
  }
}

const handlePageChange = (page: number) => {
  pagination.page = page - 1
  fetchAuditLogs()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 0
  fetchAuditLogs()
}

const getActionLabel = (action: string) => {
  const option = actionTypeOptions.find(opt => opt.value === action)
  return option?.label || action
}

const getTargetTypeLabel = (targetType: string) => {
  const option = targetTypeOptions.find(opt => opt.value === targetType)
  return option?.label || targetType
}

const getActionType = (action: string) => {
  const typeMap: Record<string, string> = {
    'create': 'success',
    'update': 'primary',
    'delete': 'danger',
    'query': 'info',
    'export': 'warning',
    'import': 'warning',
    'audit': 'primary',
    'approve': 'success',
    'reject': 'danger',
    'other': 'info'
  }
  return typeMap[action] || 'info'
}

onMounted(() => {
  fetchAuditLogs()
  fetchStats()
})
</script>

<template>
  <div class="audit-logs-page">
    <div class="stats-section" v-loading="statsLoading">
      <el-row :gutter="16">
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-blue-500/20">
                <i class="fa fa-list text-blue-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.total }}</div>
                <div class="stat-label">总日志数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-green-500/20">
                <i class="fa fa-calendar-day text-green-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.today }}</div>
                <div class="stat-label">今日日志</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-orange-500/20">
                <i class="fa fa-calendar-week text-orange-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.thisWeek }}</div>
                <div class="stat-label">本周日志</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-purple-500/20">
                <i class="fa fa-calendar text-purple-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.thisMonth }}</div>
                <div class="stat-label">本月日志</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <h2 class="page-title">风控日志审计</h2>
          <div class="header-actions">
            <el-button @click="handleExport">
              <i class="fa fa-download"></i> 导出日志
            </el-button>
          </div>
        </div>
      </template>

      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="操作人">
            <el-input 
              v-model="searchForm.operator" 
              placeholder="请输入操作人" 
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="操作类型">
            <el-select v-model="searchForm.action" placeholder="请选择类型" clearable style="width: 120px">
              <el-option
                v-for="option in actionTypeOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="内容类型">
            <el-select v-model="searchForm.targetType" placeholder="请选择类型" clearable style="width: 120px">
              <el-option
                v-for="option in targetTypeOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="searchForm.startDate"
              type="date"
              placeholder="开始日期"
              value-format="YYYY-MM-DD"
              style="width: 140px"
            />
          </el-form-item>
          <el-form-item label="至">
            <el-date-picker
              v-model="searchForm.endDate"
              type="date"
              placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 140px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <i class="fa fa-search"></i> 搜索
            </el-button>
            <el-button @click="handleReset">
              <i class="fa fa-redo"></i> 重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="table-container" v-loading="loading">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="operator" label="操作人" width="120" />
          <el-table-column prop="action" label="操作类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getActionType(row.action)" size="small">
                {{ getActionLabel(row.action) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="targetType" label="内容类型" width="100">
            <template #default="{ row }">
              <span>{{ getTargetTypeLabel(row.targetType) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="targetId" label="目标 ID" width="80" />
          <el-table-column prop="ipAddress" label="IP 地址" width="140" />
          <el-table-column prop="detail" label="详情" min-width="200" show-overflow-tooltip />
          <el-table-column prop="createdAt" label="操作时间" width="160" />
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleViewDetail(row)">
                <i class="fa fa-eye"></i> 详情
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
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </el-card>

    <el-dialog 
      v-model="detailDialogVisible" 
      title="日志详情" 
      width="700px"
    >
      <div v-if="currentLog" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="日志 ID">
            {{ currentLog.id }}
          </el-descriptions-item>
          <el-descriptions-item label="操作人">
            {{ currentLog.operator }} (ID: {{ currentLog.operatorId }})
          </el-descriptions-item>
          <el-descriptions-item label="操作类型">
            <el-tag :type="getActionType(currentLog.action)" size="small">
              {{ getActionLabel(currentLog.action) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="内容类型">
            {{ getTargetTypeLabel(currentLog.targetType) }}
          </el-descriptions-item>
          <el-descriptions-item label="目标 ID">
            {{ currentLog.targetId || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="IP 地址">
            {{ currentLog.ipAddress }}
          </el-descriptions-item>
          <el-descriptions-item label="操作时间">
            {{ currentLog.createdAt }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">操作详情</el-divider>
        <pre class="detail-json">{{ currentLog.detail }}</pre>
      </div>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.audit-logs-page {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.stats-section {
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
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333333;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #999999;
  margin-top: 4px;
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

.page-title {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.search-form {
  margin-bottom: 20px;
}

.table-container {
  margin-top: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.detail-content {
  max-height: 500px;
  overflow-y: auto;
}

.detail-json {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  white-space: pre-wrap;
  word-wrap: break-word;
  max-height: 300px;
  overflow-y: auto;
  margin: 0;
}
</style>
